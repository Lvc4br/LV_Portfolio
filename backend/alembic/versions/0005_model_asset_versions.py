"""Create immutable version records for 3D model assets.

Revision ID: 0005_model_asset_versions
Revises: 0004_model_asset_metadata
Create Date: 2026-11-29
"""
from alembic import op
import sqlalchemy as sa

revision = "0005_model_asset_versions"
down_revision = "0004_model_asset_metadata"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "model_asset_versions",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column(
            "model_asset_id",
            sa.Integer(),
            sa.ForeignKey("model_assets.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("version_number", sa.Integer(), nullable=False),
        sa.Column("storage_key", sa.String(length=500), nullable=False),
        sa.Column("file_url", sa.String(length=1000), nullable=False),
        sa.Column("thumbnail_url", sa.String(length=1000), nullable=False, server_default=""),
        sa.Column("format", sa.String(length=20), nullable=False),
        sa.Column("size_bytes", sa.BigInteger(), nullable=True),
        sa.Column("checksum_sha256", sa.String(length=64), nullable=True),
        sa.Column("processing_status", sa.String(length=20), nullable=False, server_default="pending"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint("version_number > 0", name="ck_model_asset_versions_number_positive"),
        sa.CheckConstraint("size_bytes IS NULL OR size_bytes >= 0", name="ck_model_asset_versions_size_nonnegative"),
        sa.CheckConstraint("format IN ('glb', 'gltf')", name="ck_model_asset_versions_format"),
        sa.CheckConstraint(
            "processing_status IN ('pending', 'ready', 'failed', 'archived')",
            name="ck_model_asset_versions_status",
        ),
        sa.UniqueConstraint("model_asset_id", "version_number", name="uq_model_asset_version_number"),
        sa.UniqueConstraint("storage_key", name="uq_model_asset_version_storage_key"),
    )
    op.create_index("ix_model_asset_versions_asset_id", "model_asset_versions", ["model_asset_id"])
    op.create_index(
        "uq_model_asset_versions_one_active",
        "model_asset_versions",
        ["model_asset_id"],
        unique=True,
        postgresql_where=sa.text("is_active = true"),
        sqlite_where=sa.text("is_active = 1"),
    )


def downgrade() -> None:
    op.drop_index("uq_model_asset_versions_one_active", table_name="model_asset_versions")
    op.drop_index("ix_model_asset_versions_asset_id", table_name="model_asset_versions")
    op.drop_table("model_asset_versions")
