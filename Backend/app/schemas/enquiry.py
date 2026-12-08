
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


SofsureEnquiryCategory = Literal[
    "EdTech",
    "Governance",
    "AI Model",
    "Logistics",
    "Financial Solutions",
    "Supply Chain",
    "Health Solutions",
    "Media Tech",
]

class EnquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    organisation: str | None = Field(default=None, max_length=200)
    category: EnquiryCategory
    message: str = Field(min_length=10)


class EnquiryCompanyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str


class EnquiryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    company: EnquiryCompanyResponse
    name: str
    email: EmailStr
    organisation: str | None
    category: EnquiryCategory
    message: str
    status: str
    created_at: datetime
