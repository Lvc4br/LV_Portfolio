from datetime import datetime
import re
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class ProjectIn(BaseModel):
    slug: str = Field(min_length=2, max_length=160)

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, slug: str) -> str:
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            raise ValueError("Slug deve conter apenas letras minúsculas, números e hífens entre segmentos")
        return slug
    title: str = Field(min_length=1, max_length=240)
    description: str = Field(default="", max_length=10000)
    category: str = Field(default="", max_length=100)
    image_url: str = Field(default="", max_length=500)
    published: bool = False


class ProjectOut(ProjectIn):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ModelAssetIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    slug: str = Field(default="", max_length=180)
    name: str = Field(min_length=1, max_length=240)
    description: str = Field(default="", max_length=10000)
    category: str = Field(default="", max_length=100)
    thumbnail_url: str = Field(default="", max_length=1000)
    format: Literal["glb"] = "glb"
    tags: list[str] = Field(default_factory=list, max_length=30)
    viewer_config: dict[str, Any] = Field(default_factory=dict)
    published: bool = False

    @field_validator("tags")
    @classmethod
    def validate_tags(cls, tags: list[str]) -> list[str]:
        cleaned = [tag.strip() for tag in tags]
        if any(not tag or len(tag) > 40 for tag in cleaned):
            raise ValueError("Tags devem ter entre 1 e 40 caracteres")
        if len(set(cleaned)) != len(cleaned):
            raise ValueError("Tags duplicadas não são permitidas")
        return cleaned


class ModelAssetOut(BaseModel):
    id: int
    slug: str
    name: str
    description: str
    category: str
    file_url: str
    thumbnail_url: str
    format: str
    tags: list[str]
    viewer_config: dict[str, Any]
    size_bytes: int | None
    checksum_sha256: str | None
    processing_status: str
    published: bool
    created_at: datetime | None = None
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


class ModelAssetVersionCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    format: Literal["glb"] = "glb"


class ModelAssetVersionOut(BaseModel):
    id: int
    model_asset_id: int
    version_number: int
    storage_key: str
    file_url: str
    thumbnail_url: str
    format: str
    size_bytes: int | None
    checksum_sha256: str | None
    processing_status: str
    is_active: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
