from datetime import datetime, timezone
from sqlalchemy import BigInteger, Boolean, CheckConstraint, DateTime, ForeignKey, Index, Integer, JSON, String, Text, UniqueConstraint, PrimaryKeyConstraint, text
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.dialects import postgresql
from .db import Base


class Project(Base):
    __tablename__ = "projects"
    __table_args__ = (Index("ix_projects_featured_order", "featured", "featured_order"),)
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(240))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(100), default="")
    image_url: Mapped[str] = mapped_column(String(500), default="")
    published: Mapped[bool] = mapped_column(Boolean, default=False)
    featured: Mapped[bool] = mapped_column(Boolean, default=False)
    featured_order: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    number: Mapped[str] = mapped_column(String(10), default="")
    area: Mapped[str] = mapped_column(String(10), default="code", index=True)
    status: Mapped[str] = mapped_column(String(20), default="Unspecified", index=True)
    image_alt: Mapped[str] = mapped_column(String(500), default="")
    disciplines: Mapped[list] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), default=list)
    specialties: Mapped[list] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), default=list)
    tools: Mapped[list] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), default=list)
    gallery: Mapped[list] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), default=list)
    case_study: Mapped[list] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), default=list)
    video: Mapped[dict | None] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), nullable=True)
    code_sample: Mapped[dict | None] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), nullable=True)
    visual: Mapped[str] = mapped_column(String(100), default="")
    visual_label: Mapped[str] = mapped_column(String(100), default="")
    gallery_label: Mapped[str] = mapped_column(String(100), default="")
    gallery_notice: Mapped[str] = mapped_column(Text, default="")
    source_notice: Mapped[str] = mapped_column(Text, default="")
    repository_url: Mapped[str] = mapped_column(String(1000), default="")
    repository_label: Mapped[str] = mapped_column(String(200), default="")
    prototype_file: Mapped[str] = mapped_column(String(1000), default="")
    model_url: Mapped[str] = mapped_column(String(1000), default="")


class ModelAsset(Base):
    __tablename__ = "model_assets"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(180), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(240))
    description: Mapped[str] = mapped_column(Text, default="")
    category: Mapped[str] = mapped_column(String(100), default="")
    file_url: Mapped[str] = mapped_column(String(1000))
    thumbnail_url: Mapped[str] = mapped_column(String(1000), default="")
    format: Mapped[str] = mapped_column(String(20), default="glb")
    tags: Mapped[list] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), default=list)
    viewer_config: Mapped[dict] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), default=dict)
    size_bytes: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    checksum_sha256: Mapped[str | None] = mapped_column(String(64), nullable=True)
    processing_status: Mapped[str] = mapped_column(String(20), default="ready", index=True)
    published: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class ContactMessage(Base):
    __tablename__ = "contact_messages"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(254))
    subject: Mapped[str] = mapped_column(String(200), default="")
    message: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20), default="new")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    privacy_consent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    privacy_notice_version: Mapped[str | None] = mapped_column(String(20), nullable=True)



class ModelAssetVersion(Base):
    __tablename__ = "model_asset_versions"
    __table_args__ = (
        UniqueConstraint(
            "model_asset_id", "version_number", name="uq_model_asset_version_number"
        ),
        UniqueConstraint("storage_key", name="uq_model_asset_version_storage_key"),
        Index("ix_model_asset_versions_asset_id", "model_asset_id"),
        Index(
            "uq_model_asset_versions_one_active",
            "model_asset_id",
            unique=True,
            postgresql_where=text("is_active = true"),
            sqlite_where=text("is_active = 1"),
        ),
        CheckConstraint(
            "version_number > 0", name="ck_model_asset_versions_number_positive"
        ),
        CheckConstraint(
            "size_bytes IS NULL OR size_bytes >= 0",
            name="ck_model_asset_versions_size_nonnegative",
        ),
        __import__("sqlalchemy").CheckConstraint(
            "format IN ('glb', 'gltf')", name="ck_model_asset_versions_format"
        ),
        __import__("sqlalchemy").CheckConstraint(
            "processing_status IN ('pending', 'ready', 'failed', 'archived')",
            name="ck_model_asset_versions_status",
        ),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    model_asset_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("model_assets.id", ondelete="CASCADE")
    )
    version_number: Mapped[int] = mapped_column(Integer)
    storage_key: Mapped[str] = mapped_column(String(500))
    file_url: Mapped[str] = mapped_column(String(1000))
    thumbnail_url: Mapped[str] = mapped_column(String(1000), default="")
    format: Mapped[str] = mapped_column(String(20))
    size_bytes: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    checksum_sha256: Mapped[str | None] = mapped_column(String(64), nullable=True)
    processing_status: Mapped[str] = mapped_column(String(20), default="pending")
    is_active: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class ProjectMedia(Base):
    __tablename__ = "project_media"
    __table_args__ = (
        CheckConstraint("media_type IN ('image', 'video', 'model3d', 'document', 'archive')", name="ck_project_media_type"),
        CheckConstraint("role IN ('cover', 'gallery', 'primary', 'thumbnail', 'attachment')", name="ck_project_media_role"),
        CheckConstraint("status IN ('ready', 'published', 'failed')", name="ck_project_media_status"),
        CheckConstraint("size_bytes > 0", name="ck_project_media_size_positive"),
        Index("ix_project_media_project_status", "project_id", "status"),
        Index("ix_project_media_parent", "parent_media_id"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    project_id: Mapped[int] = mapped_column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    parent_media_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("project_media.id", ondelete="SET NULL"), nullable=True)
    media_type: Mapped[str] = mapped_column(String(20), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False, default="attachment")
    title: Mapped[str] = mapped_column(String(200), nullable=False, default="")
    alt: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    storage_key: Mapped[str] = mapped_column(String(500), unique=True, nullable=False)
    public_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    thumbnail_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    content_type: Mapped[str] = mapped_column(String(120), nullable=False)
    extension: Mapped[str] = mapped_column(String(12), nullable=False)
    size_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False)
    checksum_sha256: Mapped[str] = mapped_column(String(64), nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="ready")
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)


class AdminSession(Base):
    __tablename__ = "admin_sessions"
    __table_args__ = (Index("ix_admin_sessions_subject", "admin_subject"), Index("ix_admin_sessions_expires_at", "expires_at"), CheckConstraint("auth_method IN ('password_totp', 'passkey')", name="ck_admin_sessions_auth_method"))
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    jti_digest: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    admin_subject: Mapped[str] = mapped_column(String(160), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    auth_method: Mapped[str] = mapped_column(String(30), nullable=False, default="password_totp")
    user_agent: Mapped[str] = mapped_column(String(500), nullable=False, default="")
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class AdminAuditEvent(Base):
    __tablename__ = "admin_audit_events"
    __table_args__ = (Index("ix_admin_audit_events_created_at", "created_at"), Index("ix_admin_audit_events_entity", "entity_type", "entity_id"))
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    event_type: Mapped[str] = mapped_column(String(80), nullable=False)
    entity_type: Mapped[str | None] = mapped_column(String(40), nullable=True)
    entity_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    admin_subject: Mapped[str | None] = mapped_column(String(160), nullable=True)
    session_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("admin_sessions.id", ondelete="SET NULL"), nullable=True)
    outcome: Mapped[str] = mapped_column(String(20), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class AdminMfaCredential(Base):
    __tablename__ = "admin_mfa_credentials"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    admin_subject: Mapped[str] = mapped_column(String(160), unique=True, nullable=False)
    encrypted_secret: Mapped[str] = mapped_column(Text, nullable=False)
    enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, server_default=text("false"))
    last_totp_step: Mapped[int | None] = mapped_column(BigInteger, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    enabled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    webauthn_user_handle: Mapped[str | None] = mapped_column(String(64), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)


class AdminMfaRecoveryCode(Base):
    __tablename__ = "admin_mfa_recovery_codes"
    __table_args__ = (
        Index("ix_admin_mfa_recovery_credential", "credential_id"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    credential_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("admin_mfa_credentials.id", ondelete="CASCADE"), nullable=False
    )
    code_digest: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    consumed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)



class AdminWebAuthnCredential(Base):
    __tablename__ = "admin_webauthn_credentials"
    __table_args__ = (
        Index("ix_admin_webauthn_credentials_subject", "admin_subject"),
        Index("ix_admin_webauthn_credentials_revoked_at", "revoked_at"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    admin_subject: Mapped[str] = mapped_column(String(160), nullable=False)
    credential_id: Mapped[str] = mapped_column(String(1024), unique=True, nullable=False)
    public_key: Mapped[str] = mapped_column(Text, nullable=False)
    sign_count: Mapped[int] = mapped_column(BigInteger, nullable=False, default=0)
    transports: Mapped[list] = mapped_column(JSON().with_variant(postgresql.JSONB(), "postgresql"), default=list)
    device_type: Mapped[str] = mapped_column(String(40), default="unknown")
    backed_up: Mapped[bool] = mapped_column(Boolean, default=False)
    label: Mapped[str] = mapped_column(String(100), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    last_used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class AdminWebAuthnChallenge(Base):
    __tablename__ = "admin_webauthn_challenges"
    __table_args__ = (
        Index("ix_admin_webauthn_challenges_expires_at", "expires_at"),
        CheckConstraint("purpose IN ('registration', 'authentication')", name="ck_admin_webauthn_challenge_purpose"),
    )
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    challenge_digest: Mapped[str] = mapped_column(String(64), unique=True, nullable=False)
    purpose: Mapped[str] = mapped_column(String(20), nullable=False)
    admin_subject: Mapped[str | None] = mapped_column(String(160), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    consumed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class RateLimitBucket(Base):
    __tablename__ = "rate_limit_buckets"
    __table_args__ = (
        PrimaryKeyConstraint("scope", "client_key", "window_start", name="pk_rate_limit_buckets"),
        Index("ix_rate_limit_buckets_expires_at", "expires_at"),
        CheckConstraint("hits > 0", name="ck_rate_limit_buckets_hits_positive"),
    )
    scope: Mapped[str] = mapped_column(String(80), primary_key=True)
    client_key: Mapped[str] = mapped_column(String(64), primary_key=True)
    window_start: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    hits: Mapped[int] = mapped_column(Integer, nullable=False)
    expires_at: Mapped[int] = mapped_column(BigInteger, nullable=False)
