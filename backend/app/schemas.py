from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.models import ComplaintPriority, ComplaintStatus, UserRole


class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)

    @field_validator("full_name")
    @classmethod
    def strip_name(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Full name must be at least 2 characters")
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    role: UserRole
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=6, max_length=72)


class MessageResponse(BaseModel):
    message: str


class CategoryBase(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=255)


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, max_length=255)


class CategoryOut(CategoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class ComplaintCreate(BaseModel):
    title: str = Field(min_length=5, max_length=150)
    description: str = Field(min_length=10, max_length=2000)
    location: str = Field(min_length=3, max_length=255)
    category_id: int
    priority: ComplaintPriority = ComplaintPriority.medium
    image_url: Optional[str] = Field(default=None, max_length=500)


class ComplaintUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=5, max_length=150)
    description: Optional[str] = Field(default=None, min_length=10, max_length=2000)
    location: Optional[str] = Field(default=None, min_length=3, max_length=255)
    category_id: Optional[int] = None
    priority: Optional[ComplaintPriority] = None
    image_url: Optional[str] = Field(default=None, max_length=500)


class AdminComplaintUpdate(BaseModel):
    status: Optional[ComplaintStatus] = None
    priority: Optional[ComplaintPriority] = None
    admin_remark: Optional[str] = Field(default=None, max_length=1000)


class ComplaintOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    location: str
    image_url: Optional[str] = None
    status: ComplaintStatus
    priority: ComplaintPriority
    admin_remark: Optional[str] = None
    category_id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    category: CategoryOut
    owner: UserOut


class PaginatedComplaints(BaseModel):
    items: List[ComplaintOut]
    total: int
    page: int
    page_size: int
    total_pages: int


class DashboardStats(BaseModel):
    total_complaints: int
    pending: int
    in_progress: int
    resolved: int
    rejected: int
    total_users: int