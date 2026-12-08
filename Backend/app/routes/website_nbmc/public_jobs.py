
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.website_nbmc import public_job_service


router = APIRouter(
    prefix="/public",
    tags=["Public Website - Jobs"],
)


def fetch_public_jobs(
    company_slug: str,
    page: int,
    page_size: int,
    search: str | None,
    department: str | None,
    employment_type: str | None,
    work_mode: str | None,
    db: Session,
):
    try:
        return public_job_service.get_public_jobs(
            db=db,
            company_slug=company_slug,
            page=page,
            page_size=page_size,
            search=search,
            department=department,
            employment_type=employment_type,
            work_mode=work_mode,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        ) from exc


def fetch_public_job_details(
    company_slug: str,
    job_id: int,
    db: Session,
):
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
            detail="Job not found or no longer accepting applications.",
        )

    return job


# --------------------------------------------------
# NEW COMPANY-SLUG ROUTES
# Used by both NBMC and SofSure websites.
# --------------------------------------------------

@router.get("/{company_slug}/jobs/")
def list_company_public_jobs(
    company_slug: str,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    search: str | None = None,
    department: str | None = None,
    employment_type: str | None = None,
    work_mode: str | None = None,
    db: Session = Depends(get_db),
):
    return fetch_public_jobs(
        company_slug=company_slug,
        page=page,
        page_size=page_size,
        search=search,
        department=department,
        employment_type=employment_type,
        work_mode=work_mode,
        db=db,
    )


@router.get("/{company_slug}/jobs/{job_id}")
def get_company_public_job(
    company_slug: str,
    job_id: int,
    db: Session = Depends(get_db),
):
    return fetch_public_job_details(
        company_slug=company_slug,
        job_id=job_id,
        db=db,
    )


# --------------------------------------------------
# LEGACY NBMC COMPATIBILITY ROUTES
# Keep these until the NBMC frontend is migrated.
# --------------------------------------------------

@router.get("/jobs/")
def list_nbmc_public_jobs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    search: str | None = None,
    department: str | None = None,
    employment_type: str | None = None,
    work_mode: str | None = None,
    db: Session = Depends(get_db),
):
    return fetch_public_jobs(
        company_slug="nbmc",
        page=page,
        page_size=page_size,
        search=search,
        department=department,
        employment_type=employment_type,
        work_mode=work_mode,
        db=db,
    )


@router.get("/jobs/{job_id}")
def get_nbmc_public_job(
    job_id: int,
    db: Session = Depends(get_db),
):
    return fetch_public_job_details(
        company_slug="nbmc",
        job_id=job_id,
        db=db,
    )
