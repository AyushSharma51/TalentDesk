
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


EnquiryCategory = Literal[
    "Research",
    "Analytics",
    "Public systems",
    "Partnership",
    "Other",
]


class EnquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    organisation: str | None = Field(default=None, max_length=200)
    category: EnquiryCategory
    message: str = Field(min_length=10)


class EnquiryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    name: str
    email: EmailStr
    organisation: str | None
    category: EnquiryCategory
    message: str
    status: str
    created_at: datetime
