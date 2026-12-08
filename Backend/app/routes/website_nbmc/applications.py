
from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.resume_service import upload_resume
from app.services.website_nbmc import (
    application_service,
    public_job_service,
)


router = APIRouter(
    prefix="/public",
    tags=["Public Website - Applications"],
)


async def _submit_application(
    company_slug: str,
    job_id: int,
    full_name: str,
    email: str,
    phone: str,
    portfolio_url: str | None,
    introduction: str | None,
    resume: UploadFile,
    db: Session,
):
    # Verify that the job is published and belongs to this company.
    try:
        job = public_job_service.get_public_job_details(
            db=db,
            company_slug=company_slug,
            job_id=job_id,
        )
    except LookupError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        ) from exc

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found or applications are closed.",
        )

    # Validate and normalize applicant details.
    full_name = full_name.strip()
    email = email.strip().lower()
    phone = phone.strip()

    if not full_name or not phone:
        raise HTTPException(
            status_code=400,
            detail="Name and phone number are required.",
        )

    if "@" not in email or "." not in email.rsplit("@", 1)[-1]:
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid email address.",
        )

    # Upload resume to the correct company's storage folder.
    resume_path = await upload_resume(
        db=db,
        job_id=job_id,
        file=resume,
        expected_company_id=job["company_id"],
    )

    # Save application in the shared HR database.
    try:
        applicant = application_service.create_website_application(
            db=db,
            job_id=job_id,
            full_name=full_name,
            email=email,
            phone=phone,
            resume_path=resume_path,
            portfolio_url=(
                portfolio_url.strip()
                if portfolio_url and portfolio_url.strip()
                else None
            ),
            introduction=(
                introduction.strip()
                if introduction and introduction.strip()
                else None
            ),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Resume uploaded, but application could not be saved.",
        ) from exc

    return {
        "message": "Application submitted successfully.",
        "applicant_id": applicant.id,
        "job_id": applicant.job_id,
        "status": applicant.status,
    }


@router.post(
    "/{company_slug}/jobs/{job_id}/apply",
    status_code=status.HTTP_201_CREATED,
)
async def apply_for_company_job(
    company_slug: str,
    job_id: int,
    full_name: str = Form(..., min_length=2, max_length=150),
    email: str = Form(..., min_length=5, max_length=255),
    phone: str = Form(..., min_length=5, max_length=10),
    portfolio_url: str | None = Form(default=None),
    introduction: str | None = Form(default=None),
    resume: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    return await _submit_application(
        company_slug=company_slug,
        job_id=job_id,
        full_name=full_name,
        email=email,
        phone=phone,
        portfolio_url=portfolio_url,
        introduction=introduction,
        resume=resume,
        db=db,
    )


# Legacy NBMC endpoint. Keep this until the NBMC website is migrated.
@router.post(
    "/jobs/{job_id}/apply",
    status_code=status.HTTP_201_CREATED,
    include_in_schema=False,
)
async def apply_for_nbmc_job(
    job_id: int,
    full_name: str = Form(..., min_length=2, max_length=150),
    email: str = Form(..., min_length=5, max_length=255),
    phone: str = Form(..., min_length=5, max_length=10),
    portfolio_url: str | None = Form(default=None),
    introduction: str | None = Form(default=None),
    resume: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    return await _submit_application(
        company_slug="nbmc",
        job_id=job_id,
        full_name=full_name,
        email=email,
        phone=phone,
        portfolio_url=portfolio_url,
        introduction=introduction,
        resume=resume,
        db=db,
    )
