
from sqlalchemy.orm import Session

from app.models import Applicant


def create_website_application(
    db: Session,
    job_id: int,
    full_name: str,
    email: str,
    phone: str,
    resume_path: str,
    portfolio_url: str | None = None,
    introduction: str | None = None,
) -> Applicant:

    applicant = Applicant(
        job_id=job_id,
        full_name=full_name,
        email=email,
        phone=phone,
        resume_path=resume_path,
        portfolio_url=portfolio_url,
        introduction=introduction,
        status="applied",
    )

    try:
        db.add(applicant)
        db.commit()
        db.refresh(applicant)

    except Exception:
        db.rollback()
        raise

    return applicant
