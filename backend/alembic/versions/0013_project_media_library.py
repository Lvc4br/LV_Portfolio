"""Add unified project media library.

Revision ID: 0013_project_media_library
Revises: 0012_admin_passkeys_and_devices
"""
from alembic import op
import sqlalchemy as sa

revision = "0013_project_media_library"
down_revision = "0012_admin_passkeys_and_devices"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "project_media",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("project_id", sa.Integer(), sa.ForeignKey("projects.id", ondelete="CASCADE"), nullable=False),
        sa.Column("parent_media_id", sa.Integer(), sa.ForeignKey("project_media.id", ondelete="SET NULL"), nullable=True),
        sa.Column("media_type", sa.String(20), nullable=False),
        sa.Column("role", sa.String(20), nullable=False),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("alt", sa.String(500), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("storage_key", sa.String(500), nullable=False, unique=True),
        sa.Column("public_url", sa.String(1000), nullable=True),
        sa.Column("thumbnail_url", sa.String(1000), nullable=True),
        sa.Column("content_type", sa.String(120), nullable=False),
        sa.Column("extension", sa.String(12), nullable=False),
        sa.Column("size_bytes", sa.BigInteger(), nullable=False),
        sa.Column("checksum_sha256", sa.String(64), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("media_type IN ('image', 'video', 'model3d', 'document', 'archive')", name="ck_project_media_type"),
        sa.CheckConstraint("role IN ('cover', 'gallery', 'primary', 'thumbnail', 'attachment')", name="ck_project_media_role"),
        sa.CheckConstraint("status IN ('ready', 'published', 'failed')", name="ck_project_media_status"),
        sa.CheckConstraint("size_bytes > 0", name="ck_project_media_size_positive"),
    )
    op.create_index("ix_project_media_project_status", "project_media", ["project_id", "status"])
    op.create_index("ix_project_media_parent", "project_media", ["parent_media_id"])
    is_postgresql = op.get_bind().dialect.name == "postgresql"
    view_name = "public.public_project_media" if is_postgresql else "public_project_media"
    source_tables = "public.project_media pm JOIN public.projects p" if is_postgresql else "project_media pm JOIN projects p"
    op.execute(f"""
        CREATE VIEW {view_name} AS
        SELECT pm.id, p.slug AS project_slug, pm.media_type, pm.role, pm.title,
               pm.alt, pm.description, pm.public_url, pm.thumbnail_url,
               pm.content_type, pm.size_bytes, pm.checksum_sha256, pm.created_at
        FROM {source_tables} ON p.id = pm.project_id
        WHERE p.published = TRUE AND pm.status = 'published' AND pm.public_url IS NOT NULL
    """)
    if is_postgresql:
        op.execute("REVOKE ALL ON public.project_media FROM PUBLIC")
        op.execute("REVOKE ALL ON public.public_project_media FROM PUBLIC")
        roles = op.get_bind().execute(sa.text("SELECT rolname FROM pg_roles WHERE rolname IN ('portfolio_admin', 'portfolio_public')")).scalars().all()
        if "portfolio_public" in roles:
            op.execute("REVOKE ALL ON public.project_media FROM portfolio_public")
        if "portfolio_admin" in roles:
            op.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_media TO portfolio_admin")
            op.execute("GRANT USAGE, SELECT ON SEQUENCE public.project_media_id_seq TO portfolio_admin")
        if "portfolio_public" in roles:
            op.execute("GRANT SELECT ON public.public_project_media TO portfolio_public")


def downgrade() -> None:
    is_postgresql = op.get_bind().dialect.name == "postgresql"
    op.execute("DROP VIEW IF EXISTS public.public_project_media" if is_postgresql else "DROP VIEW IF EXISTS public_project_media")
    if is_postgresql:
        roles = op.get_bind().execute(sa.text("SELECT rolname FROM pg_roles WHERE rolname IN ('portfolio_admin', 'portfolio_public')")).scalars().all()
        if "portfolio_admin" in roles:
            op.execute("REVOKE ALL ON public.project_media FROM portfolio_admin")
        if "portfolio_public" in roles:
            op.execute("REVOKE ALL ON public.project_media FROM portfolio_public")
    op.drop_index("ix_project_media_parent", table_name="project_media")
    op.drop_index("ix_project_media_project_status", table_name="project_media")
    op.drop_table("project_media")
