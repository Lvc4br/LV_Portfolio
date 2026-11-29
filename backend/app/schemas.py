from datetime import datetime
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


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
    slug: str = Field(default="", max_length=180)
    name: str = Field(min_length=1, max_length=240)
    description: str = Field(default="", max_length=10000)
    category: str = Field(default="", max_length=100)
    file_url: str = Field(min_length=1, max_length=1000)
    thumbnail_url: str = Field(default="", max_length=1000)
    format: Literal["glb", "gltf"] = "glb"
    tags: list[str] = Field(default_factory=list, max_length=30)
    viewer_config: dict[str, Any] = Field(default_factory=dict)
    size_bytes: int | None = Field(default=None, ge=0)
    checksum_sha256: str | None = Field(default=None, pattern=r"^[a-fA-F0-9]{64}$")
    processing_status: Literal["pending", "ready", "failed", "archived"] = "ready"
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


class ModelAssetOut(ModelAssetIn):
    id: int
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



class ModelAssetVersionIn(BaseModel):
    storage_key: str = Field(min_length=1, max_length=500)
    file_url: str = Field(min_length=1, max_length=1000)
    thumbnail_url: str = Field(default="", max_length=1000)
    format: Literal["glb", "gltf"] = "glb"
    size_bytes: int | None = Field(default=None, ge=0)
    checksum_sha256: str | None = Field(default=None, pattern=r"^[a-fA-F0-9]{64}$")
    processing_status: Literal["pending", "ready", "failed", "archived"] = "pending"


class ModelAssetVersionOut(ModelAssetVersionIn):
    id: int
    model_asset_id: int
    version_number: int
    is_active: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
