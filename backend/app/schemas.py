import re
from datetime import datetime
from typing import Any, Literal
from urllib.parse import urlsplit
from pathlib import Path

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


def validate_asset_reference(value: str) -> str:
    if not value:
        return value
    if value.startswith("https://"):
        parsed = urlsplit(value)
        if not parsed.hostname or parsed.username or parsed.password:
            raise ValueError("URL de asset HTTPS inválida")
        return value
    if value.startswith("//") or ".." in value.split("/") or "\\" in value:
        raise ValueError("Referência de asset inválida")
    if not re.fullmatch(r"[A-Za-z0-9_./-]+", value):
        raise ValueError("Referência de asset inválida")
    return value


class ProjectGalleryItem(BaseModel):
    model_config = ConfigDict(extra="forbid")
    src: str = Field(min_length=1, max_length=1000)
    alt: str = Field(min_length=1, max_length=500)
    kind: Literal["render", "reference", "concept", "material", "wireframe", "screenshot", "interface"] = "render"

    @field_validator("src")
    @classmethod
    def validate_src(cls, value: str) -> str:
        return validate_asset_reference(value)


class ProjectCaseStudyItem(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=10000)


class ProjectVideo(BaseModel):
    model_config = ConfigDict(extra="forbid")
    src: str = Field(min_length=1, max_length=1000)
    title: str = Field(min_length=1, max_length=200)
    poster: str = Field(default="", max_length=1000)

    @field_validator("src", "poster")
    @classmethod
    def validate_video_assets(cls, value: str) -> str:
        return validate_asset_reference(value)


class ProjectCodeSample(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str = Field(min_length=1, max_length=200)
    language: str = Field(min_length=1, max_length=40)
    note: str = Field(default="", max_length=2000)
    code: str = Field(min_length=1, max_length=30000)


class ProjectIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    slug: str = Field(min_length=1, max_length=160)
    title: str = Field(min_length=1, max_length=240)
    description: str = Field(default="", max_length=10000)
    category: str = Field(default="", max_length=100)
    image_url: str = Field(default="", max_length=500)
    published: bool = False
    featured: bool = False
    featured_order: int = Field(default=0, ge=0, le=99)
    number: str = Field(default="", max_length=10)
    area: Literal["3d", "code"] = "code"
    status: Literal["Complete", "In progress", "Planned", "Archive", "Unspecified"] = "Unspecified"
    image_alt: str = Field(default="", max_length=500)
    disciplines: list[str] = Field(default_factory=list, max_length=20)
    specialties: list[str] = Field(default_factory=list, max_length=30)
    tools: list[str] = Field(default_factory=list, max_length=30)
    gallery: list[ProjectGalleryItem] = Field(default_factory=list, max_length=40)
    case_study: list[ProjectCaseStudyItem] = Field(default_factory=list, max_length=20)
    video: ProjectVideo | None = None
    code_sample: ProjectCodeSample | None = None
    visual: str = Field(default="", max_length=100)
    visual_label: str = Field(default="", max_length=100)
    gallery_label: str = Field(default="", max_length=100)
    gallery_notice: str = Field(default="", max_length=3000)
    source_notice: str = Field(default="", max_length=3000)
    repository_url: str = Field(default="", max_length=1000)
    repository_label: str = Field(default="", max_length=200)
    prototype_file: str = Field(default="", max_length=1000)
    model_url: str = Field(default="", max_length=1000)

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, slug: str) -> str:
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            raise ValueError("Slug deve conter apenas letras minúsculas, números e hífens entre segmentos")
        return slug

    @field_validator("disciplines", "specialties", "tools")
    @classmethod
    def validate_project_labels(cls, values: list[str]) -> list[str]:
        cleaned = [value.strip() for value in values]
        if any(not value or len(value) > 80 for value in cleaned):
            raise ValueError("Itens de catálogo devem ter entre 1 e 80 caracteres")
        if len(set(cleaned)) != len(cleaned):
            raise ValueError("Itens duplicados não são permitidos")
        return cleaned

    @field_validator("image_url", "repository_url")
    @classmethod
    def validate_public_https_urls(cls, value: str) -> str:
        if value:
            parsed = urlsplit(value)
            if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
                raise ValueError("URLs públicas devem usar HTTPS sem credenciais")
        return value

    @field_validator("prototype_file", "model_url")
    @classmethod
    def validate_asset_references(cls, value: str) -> str:
        if not value:
            return value
        return validate_asset_reference(value)


class ProjectOut(ProjectIn):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ProjectMediaUploadIntentIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    media_type: Literal["image", "video", "model3d", "document", "archive"]
    role: Literal["cover", "gallery", "primary", "thumbnail", "attachment"]
    title: str = Field(default="", max_length=200)
    alt: str = Field(default="", max_length=500)
    description: str = Field(default="", max_length=3000)
    filename: str = Field(min_length=1, max_length=255)
    size_bytes: int = Field(gt=0, le=150 * 1024 * 1024)
    parent_media_id: int | None = None

    @field_validator("filename")
    @classmethod
    def validate_filename(cls, value: str) -> str:
        if Path(value).name != value or "/" in value or "\\" in value or "\x00" in value:
            raise ValueError("Nome de arquivo inválido")
        return value.strip()


class ProjectMediaUploadCompleteIn(ProjectMediaUploadIntentIn):
    storage_key: str = Field(min_length=1, max_length=512)


class ProjectMediaPublishCompleteIn(BaseModel):
    model_config = ConfigDict(extra="forbid")
    size_bytes: int = Field(gt=0, le=150 * 1024 * 1024)
    etag: str = Field(min_length=1, max_length=200)


class ProjectMediaOut(BaseModel):
    id: int
    project_id: int
    parent_media_id: int | None
    media_type: Literal["image", "video", "model3d", "document", "archive"]
    role: Literal["cover", "gallery", "primary", "thumbnail", "attachment"]
    title: str
    alt: str
    description: str
    public_url: str | None
    thumbnail_url: str | None
    content_type: str
    extension: str
    size_bytes: int
    checksum_sha256: str
    status: Literal["ready", "published", "failed"]
    published_at: datetime | None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class ProjectMediaPublicOut(BaseModel):
    id: int
    media_type: Literal["image", "video", "model3d", "document", "archive"]
    role: Literal["cover", "gallery", "primary", "thumbnail", "attachment"]
    title: str
    alt: str
    description: str
    public_url: str
    thumbnail_url: str | None
    content_type: str
    size_bytes: int
    checksum_sha256: str
    created_at: datetime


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


class AdminAuditEventOut(BaseModel):
    id: int
    event_type: str
    entity_type: str | None
    entity_id: int | None
    admin_subject: str | None
    session_id: int | None
    outcome: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class ContactEraseRequest(BaseModel):
    """Explicit confirmation for irreversible removal of a contact message."""

    model_config = ConfigDict(extra="forbid")
    confirm: Literal[True]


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
