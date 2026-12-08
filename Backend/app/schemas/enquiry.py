
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# Existing NBMC categories
EnquiryCategory = Literal[
    "Research",
    "Analytics",
    "Public systems",
    "Partnership",
    "Other",
]


# Sofsure categories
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


# Existing NBMC request schema - unchanged
class EnquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    organisation: str | None = Field(default=None, max_length=200)
    category: EnquiryCategory
    message: str = Field(min_length=10)


# New Sofsure request schema
class SofsureEnquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    organisation: str | None = Field(default=None, max_length=200)
    category: SofsureEnquiryCategory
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
    category: str
    message: str
    status: str
    created_at: datetime
