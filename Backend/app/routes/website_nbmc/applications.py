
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
    prefix="/public/jobs",
    tags=["NBMC Website - Applications"],
)


@router.post(
    "/{job_id}/apply",
    status_code=status.HTTP_201_CREATED,
)
async def apply_for_job(
    job_id: int,
    full_name: str = Form(..., min_length=2, max_length=150),
    email: str = Form(..., min_length=5, max_length=255),
    phone: str = Form(..., min_length=5, max_length=20),
    portfolio_url: str | None = Form(default=None),
    introduction: str | None = Form(default=None),
    resume: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    # Verify that this is a published NBMC job.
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
            detail="Job not found or applications are closed.",
        )

    # Basic email validation.
    email = email.strip().lower()

    if "@" not in email or "." not in email.rsplit("@", 1)[-1]:
        raise HTTPException(
            status_code=400,
            detail="Please provide a valid email address.",
        )

    if not full_name.strip() or not phone.strip():
        raise HTTPException(
            status_code=400,
            detail="Name and phone number are required.",
        )

    # Upload resume using the existing HR Supabase service.
    resume_path = await upload_resume(
        db=db,
        job_id=job_id,
        file=resume,
    )

    # Create applicant in the existing HR database.
    try:
        applicant = application_service.create_website_application(
            db=db,
            job_id=job_id,
            full_name=full_name.strip(),
            email=email,
            phone=phone.strip(),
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
        # The database transaction is rolled back by the service.
        # The uploaded Storage object may need cleanup if this fails.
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
