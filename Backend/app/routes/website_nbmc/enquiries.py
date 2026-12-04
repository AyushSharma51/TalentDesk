from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Enquiry
from app.schemas.enquiry import EnquiryCreate, EnquiryResponse


router = APIRouter(
    prefix="/public/enquiries",
    tags=["NBMC Website - Enquiries"],
)


@router.post(
    "/",
    response_model=EnquiryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_enquiry(
    payload: EnquiryCreate,
    db: Session = Depends(get_db),
):
    enquiry = Enquiry(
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
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Your enquiry could not be saved. Please try again.",
        ) from exc

    return enquiry