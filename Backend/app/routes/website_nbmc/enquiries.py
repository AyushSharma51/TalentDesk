
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Company, Enquiry, User
from app.schemas.enquiry import (
    EnquiryCreate,
    SofsureEnquiryCreate,
    EnquiryResponse,
)
from app.core.dependencies import (
    get_current_user,
    ensure_can_access_company_enquiries,
)


router = APIRouter(
    prefix="/public",
    tags=["Public Website - Enquiries"],
)


# Sofsure enquiry categories.
SOFSURE_ENQUIRY_CATEGORIES = {
    "EdTech",
    "Governance",
    "AI Model",
    "Logistics",
    "Financial Solutions",
    "Supply Chain",
    "Health Solutions",
    "Media Tech",
}


def get_company(db: Session, company_slug: str) -> Company:
    company = db.scalar(
        select(Company).where(
            Company.slug == company_slug.strip().lower()
        )
    )

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found.",
        )

    return company


# Existing NBMC/company-specific enquiry saving logic.
def save_enquiry(
    db: Session,
    company_slug: str,
    payload: EnquiryCreate,
):
    company = get_company(db, company_slug)

    enquiry = Enquiry(
        company_id=company.id,
        name=payload.name.strip(),
        email=str(payload.email).strip().lower(),
        organisation=(
            payload.organisation.strip()
            if payload.organisation and payload.organisation.strip()
            else None
        ),
        category=payload.category,
        message=payload.message.strip(),
        status="new",
    )

    try:
        db.add(enquiry)
        db.commit()
        db.refresh(enquiry)

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Your enquiry could not be saved. Please try again.",
        ) from exc

    return enquiry


# Sofsure-specific enquiry saving logic.
def save_sofsure_enquiry(
    db: Session,
    payload: SofsureEnquiryCreate,
):
    company = get_company(db, "sofsure")

    if payload.category not in SOFSURE_ENQUIRY_CATEGORIES:
        raise HTTPException(
            status_code=422,
            detail="Invalid enquiry category for Sofsure.",
        )

    enquiry = Enquiry(
        company_id=company.id,
        name=payload.name.strip(),
        email=str(payload.email).strip().lower(),
        organisation=(
            payload.organisation.strip()
            if payload.organisation and payload.organisation.strip()
            else None
        ),
        category=payload.category,
        message=payload.message.strip(),
        status="new",
    )

    try:
        db.add(enquiry)
        db.commit()
        db.refresh(enquiry)

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Your enquiry could not be saved. Please try again.",
        ) from exc

    return enquiry


# Public: get Sofsure enquiry categories.
@router.get("/sofsure/enquiry-categories/")
def get_sofsure_enquiry_categories():
    return sorted(SOFSURE_ENQUIRY_CATEGORIES)


# Public: submit a Sofsure enquiry.
# Keep this route before the dynamic company_slug route.
@router.post(
    "/sofsure/enquiries/",
    response_model=EnquiryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_sofsure_enquiry(
    payload: SofsureEnquiryCreate,
    db: Session = Depends(get_db),
):
    return save_sofsure_enquiry(db, payload)


# Existing: submit an enquiry for a specific company.
@router.post(
    "/{company_slug}/enquiries/",
    response_model=EnquiryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_company_enquiry(
    company_slug: str,
    payload: EnquiryCreate,
    db: Session = Depends(get_db),
):
    return save_enquiry(db, company_slug, payload)


# Protected: retrieve enquiries belonging to a specific company.
@router.get(
    "/{company_slug}/enquiries/",
    response_model=list[EnquiryResponse],
)
def get_company_enquiries(
    company_slug: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return fetch_enquiries(db, company_slug, current_user)


# Existing function to retrieve company enquiries.
def fetch_enquiries(
    db: Session,
    company_slug: str,
    current_user: User,
):
    company = get_company(db, company_slug)

    ensure_can_access_company_enquiries(
        db=db,
        current_user=current_user,
        company_id=company.id,
    )

    return db.scalars(
        select(Enquiry)
        .where(Enquiry.company_id == company.id)
        .order_by(Enquiry.created_at.desc())
    ).all()


# Legacy NBMC submission endpoint.
@router.post(
    "/enquiries/",
    response_model=EnquiryResponse,
    status_code=status.HTTP_201_CREATED,
    include_in_schema=False,
)
def create_nbmc_enquiry(
    payload: EnquiryCreate,
    db: Session = Depends(get_db),
):
    return save_enquiry(db, "nbmc", payload)


# Legacy NBMC retrieval endpoint.
@router.get(
    "/enquiries/",
    response_model=list[EnquiryResponse],
    include_in_schema=False,
)
def get_nbmc_enquiries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return fetch_enquiries(db, "nbmc", current_user)
