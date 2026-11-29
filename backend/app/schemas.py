from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ProjectIn(BaseModel):
    slug: str = Field(min_length=2, max_length=160)
    title: str = Field(min_length=1, max_length=240)
    description: str = Field(default="", max_length=10000)
    category: str = Field(default="", max_length=100)
    image_url: str = Field(default="", max_length=500)
    published: bool = False


class ProjectOut(ProjectIn):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ModelAssetIn(BaseModel):
    name: str = Field(min_length=1, max_length=240)
    file_url: str = Field(min_length=1, max_length=1000)
    thumbnail_url: str = Field(default="", max_length=1000)
    format: str = Field(default="glb", max_length=20)
    published: bool = False


class ModelAssetOut(ModelAssetIn):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ContactIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    subject: str = Field(default="", max_length=200)
    message: str = Field(min_length=10, max_length=5000)
    honeypot: str = Field(default="", max_length=100)
    privacy_consent: Literal[True]
    privacy_notice_version: Literal["2026-11-28"]


class ContactOut(BaseModel):
    id: int
    name: str
    email: str
    subject: str
    message: str
    status: str
    created_at: datetime
    privacy_consent_at: datetime | None
    privacy_notice_version: str | None
    model_config = ConfigDict(from_attributes=True)
