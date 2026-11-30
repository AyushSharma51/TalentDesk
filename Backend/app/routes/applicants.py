from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from urllib.parse import unquote, urlparse
import os
import httpx
import logging
from urllib.parse import quote
from fastapi import HTTPException
from app.core.dependencies import get_current_user
from app.database import get_db
from app.models import Applicant, Job, User, UserCompany
from app.schemas.applicant import (
    ApplicantDetailResponse,
    ApplicantResponse,
    ApplicantStatusUpdate,
    ApplicationStatus,
)
from app.services import applicant_service


router = APIRouter(prefix="/applicants", tags=["Applicants"])



logger = logging.getLogger(__name__)


def normalize_object_path(raw: str, bucket: str) -> str:
    """Turn whatever is stored in the DB into a clean object path."""
    path = (raw or "").strip()

    # If a full Supabase URL was stored, keep only the part after the bucket
    if path.startswith("http"):
        path = unquote(urlparse(path).path)
        for marker in (
            f"/object/sign/{bucket}/",
            f"/object/public/{bucket}/",
            f"/object/authenticated/{bucket}/",
        ):
            if marker in path:
                path = path.split(marker, 1)[1]
                break

    path = path.lstrip("/")

    # If the bucket name was saved at the start of the path, remove it
    if path.startswith(f"{bucket}/"):
        path = path[len(bucket) + 1:]

    return path


def create_resume_signed_url(resume_path: str) -> str:
    supabase_url = os.getenv("SUPABASE_URL")
    service_role_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    resume_bucket = os.getenv("RESUME_BUCKET", "talentdesk-resumes")

    if not supabase_url or not service_role_key:
        logger.error(
            "Supabase configuration missing. URL configured: %s, "
            "Service role key configured: %s",
            bool(supabase_url),
            bool(service_role_key),
        )
        raise HTTPException(
            status_code=500,
            detail="Supabase Storage configuration is missing.",
        )

    base_url = supabase_url.strip().rstrip("/")
    object_path = normalize_object_path(resume_path, resume_bucket)

    if not object_path:
        raise HTTPException(status_code=404, detail="Resume path is empty.")

    url = (
        f"{base_url}/storage/v1/object/sign/"
        f"{quote(resume_bucket, safe='')}/"
        f"{quote(object_path, safe='/')}"
    )

    headers = {
        "Authorization": f"Bearer {service_role_key}",
        "apikey": service_role_key,
        "Content-Type": "application/json",
    }

    logger.info(
        "Generating resume URL. Bucket: %s, Object path: %s",
        resume_bucket,
        object_path,
    )

    try:
        with httpx.Client(timeout=20.0) as client:
            response = client.post(url, headers=headers, json={"expiresIn": 300})

        if response.status_code >= 400:
            logger.error(
                "Supabase signed URL failed. Status: %s, Response: %s",
                response.status_code,
                response.text[:1000],
            )
            status = 404 if response.status_code == 404 else 502
            raise HTTPException(
                status_code=status,
                detail=f"Supabase Storage rejected the request (HTTP {response.status_code}).",
            )

        data = response.json()
        signed_url = data.get("signedURL") or data.get("signedUrl")

        if not signed_url:
            logger.error("Unexpected Supabase response: %s", data)
            raise HTTPException(
                status_code=502,
                detail="Supabase did not return a signed URL.",
            )

        # Supabase returns "/object/sign/..." without the /storage/v1 prefix
        if signed_url.startswith("/storage/v1"):
            signed_url = f"{base_url}{signed_url}"
        elif signed_url.startswith("/"):
            signed_url = f"{base_url}/storage/v1{signed_url}"

        return signed_url

    except httpx.HTTPError as error:
        logger.exception("Supabase connection error")
        raise HTTPException(
            status_code=502,
            detail="Could not connect to Supabase Storage.",
        ) from error



@router.get("/{applicant_id}/resume")
def get_applicant_resume(
    applicant_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    applicant = db.scalar(
        select(Applicant)
        .options(joinedload(Applicant.job))
        .where(Applicant.id == applicant_id)
    )

    if not applicant:
        raise HTTPException(
            status_code=404,
            detail="Applicant not found.",
        )

    if not applicant.job:
        raise HTTPException(
            status_code=404,
            detail="Associated job not found.",
        )

    # Verify access using your existing permission function.
    ensure_applicant_company_access(
        db,
        current_user,
        applicant.job.company_id,
    )

    if not applicant.resume_path:
        raise HTTPException(
            status_code=404,
            detail="Resume not found.",
        )

    # Fetch the resume linked to this specific applicant.
    signed_url = create_resume_signed_url(
        applicant.resume_path
    )

    return {
        "signed_url": signed_url,
        "expires_in": 300,
    }



def ensure_applicant_company_access(
    db: Session,
    current_user: User,
    company_id: int,
) -> None:
    if current_user.global_role == "super_admin":
        return

    assignment = db.scalar(
        select(UserCompany).where(
            UserCompany.user_id == current_user.id,
            UserCompany.company_id == company_id,
            UserCompany.is_active.is_(True),
            UserCompany.role.in_(["admin", "hr"]),
        )
    )

    if assignment is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access applicants for this company",
        )


def ensure_job_belongs_to_company(
    db: Session,
    job_id: int,
    company_id: int,
) -> None:
    job_exists = db.scalar(
        select(Job.id).where(
            Job.id == job_id,
            Job.company_id == company_id,
        )
    )

    if job_exists is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found in this company",
        )


def build_applicant_response(applicant: object) -> ApplicantResponse:
    return ApplicantResponse(
        id=applicant.id,
        job_id=applicant.job_id,
        job_title=applicant.job.title,
        company_id=applicant.job.company_id,
        company_name=applicant.job.company.name,
        full_name=applicant.full_name,
        email=applicant.email,
        phone=applicant.phone,
        portfolio_url=applicant.portfolio_url,
        introduction=applicant.introduction,
        resume_path=applicant.resume_path,
        status=applicant.status,
        applied_at=applicant.applied_at,
    )


@router.get("/", response_model=list[ApplicantResponse])
def list_applicants(
    company_id: int | None = Query(default=None, gt=0),
    job_id: int | None = Query(default=None, gt=0),
    applicant_status: ApplicationStatus | None = Query(
        default=None,
        alias="status",
    ),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.global_role != "super_admin":
        if company_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="company_id is required",
            )

        ensure_applicant_company_access(
            db=db,
            current_user=current_user,
            company_id=company_id,
        )

    if company_id is not None and job_id is not None:
        ensure_job_belongs_to_company(
            db=db,
            job_id=job_id,
            company_id=company_id,
        )

    applicants = applicant_service.get_applicants(
        db=db,
        company_id=company_id,
        job_id=job_id,
        status=applicant_status,
        skip=skip,
        limit=limit,
    )

    return [
        build_applicant_response(applicant)
        for applicant in applicants
    ]


@router.get("/{applicant_id}", response_model=ApplicantDetailResponse)
def get_applicant(
    applicant_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    applicant = applicant_service.get_applicant_by_id(
        db=db,
        applicant_id=applicant_id,
    )

    if applicant is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Applicant not found",
        )

    ensure_applicant_company_access(
        db=db,
        current_user=current_user,
        company_id=applicant.job.company_id,
    )

    return build_applicant_response(applicant)


@router.patch("/{applicant_id}/status", response_model=ApplicantResponse)
def update_applicant_status(
    applicant_id: int,
    status_data: ApplicantStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    applicant = applicant_service.get_applicant_by_id(
        db=db,
        applicant_id=applicant_id,
    )

    if applicant is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Applicant not found",
        )

    ensure_applicant_company_access(
        db=db,
        current_user=current_user,
        company_id=applicant.job.company_id,
    )

    updated_applicant = applicant_service.update_applicant_status(
        db=db,
        applicant=applicant,
        new_status=status_data.status,
    )

    return build_applicant_response(updated_applicant)