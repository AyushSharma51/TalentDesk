
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.website_nbmc import public_job_service


router = APIRouter(
    prefix="/public/jobs",
    tags=["NBMC Website - Public Jobs"],
)


@router.get("/")
def list_public_jobs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    search: str | None = None,
    department: str | None = None,
    employment_type: str | None = None,
    work_mode: str | None = None,
    db: Session = Depends(get_db),
):
    try:
        return public_job_service.get_public_jobs(
            db=db,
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


@router.get("/{job_id}")
def get_public_job(
    job_id: int,
    db: Session = Depends(get_db),
):
    try:
        job = public_job_service.get_public_job_details(
            db=db,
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
