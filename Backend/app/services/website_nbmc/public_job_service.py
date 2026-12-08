
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models import Company, Job


def get_company_by_slug(
    db: Session,
    company_slug: str,
) -> Company:
    slug = company_slug.strip().lower()

    company = db.scalar(
        select(Company).where(Company.slug == slug)
    )

    if company is None:
        raise LookupError(
            f"Company with slug '{slug}' was not found."
        )

    return company


def serialize_job(job: Job, company_name: str) -> dict:
    return {
        "id": job.id,
        "company_id": job.company_id,
        "company_name": company_name,
        "title": job.title,
        "department": job.department,
        "employment_type": job.employment_type,
        "location": job.location,
        "work_mode": job.work_mode,
        "description": job.description,
        "requirements": job.requirements,
        "status": job.status,
        "created_at": job.created_at,
    }


def get_public_jobs(
    db: Session,
    company_slug: str,
    page: int = 1,
    page_size: int = 10,
    search: str | None = None,
    department: str | None = None,
    employment_type: str | None = None,
    work_mode: str | None = None,
) -> dict:

    company = get_company_by_slug(db, company_slug)

    filters = [
        Job.company_id == company.id,
        Job.status == "published",
    ]

    if search and search.strip():
        term = f"%{search.strip()}%"

        filters.append(
            or_(
                Job.title.ilike(term),
                Job.department.ilike(term),
                Job.location.ilike(term),
            )
        )

    if department and department.strip():
        filters.append(
            Job.department.ilike(f"%{department.strip()}%")
        )

    if employment_type:
        filters.append(
            Job.employment_type == employment_type
        )

    if work_mode:
        filters.append(
            Job.work_mode == work_mode
        )

    total = db.scalar(
        select(func.count())
        .select_from(Job)
        .where(*filters)
    ) or 0

    jobs = db.scalars(
        select(Job)
        .where(*filters)
        .order_by(Job.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    return {
        "items": [
            serialize_job(job, company.name)
            for job in jobs
        ],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (
            (total + page_size - 1) // page_size
            if total else 0
        ),
    }


def get_public_job_details(
    db: Session,
    company_slug: str,
    job_id: int,
) -> dict | None:

    company = get_company_by_slug(db, company_slug)

    job = db.scalar(
        select(Job).where(
            Job.id == job_id,
            Job.company_id == company.id,
            Job.status == "published",
        )
    )

    if job is None:
        return None

    return serialize_job(job, company.name)
