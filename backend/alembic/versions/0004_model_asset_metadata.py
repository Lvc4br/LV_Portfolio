"""Add richer metadata to 3D model catalog.

Revision ID: 0004_model_asset_metadata
Revises: 0003_autoincrement_ids
Create Date: 2026-11-29
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0004_model_asset_metadata"
down_revision = "0003_autoincrement_ids"
branch_labels = None
depends_on = None


def upgrade() -> None:
    json_type = sa.JSON().with_variant(postgresql.JSONB(), "postgresql")
    op.add_column("model_assets", sa.Column("slug", sa.String(length=180), nullable=True))
    op.add_column("model_assets", sa.Column("description", sa.Text(), nullable=False, server_default=""))
    op.add_column("model_assets", sa.Column("category", sa.String(length=100), nullable=False, server_default=""))
    op.add_column("model_assets", sa.Column("tags", json_type, nullable=False, server_default=sa.text("'[]'")))
    op.add_column("model_assets", sa.Column("viewer_config", json_type, nullable=False, server_default=sa.text("'{}'")))
    op.add_column("model_assets", sa.Column("size_bytes", sa.BigInteger(), nullable=True))
    op.add_column("model_assets", sa.Column("checksum_sha256", sa.String(length=64), nullable=True))
    op.add_column("model_assets", sa.Column("processing_status", sa.String(length=20), nullable=False, server_default="ready"))
    op.add_column("model_assets", sa.Column("created_at", sa.DateTime(timezone=True), nullable=True))
    op.execute("UPDATE model_assets SET slug = 'model-' || id WHERE slug IS NULL")
    op.alter_column("model_assets", "slug", nullable=False)
    op.create_unique_constraint("uq_model_assets_slug", "model_assets", ["slug"])
    op.create_index("ix_model_assets_processing_status", "model_assets", ["processing_status"])
    op.alter_column("model_assets", "description", server_default=None)
    op.alter_column("model_assets", "category", server_default=None)
    op.alter_column("model_assets", "tags", server_default=None)
    op.alter_column("model_assets", "viewer_config", server_default=None)
    op.alter_column("model_assets", "processing_status", server_default=None)


def downgrade() -> None:
    op.drop_index("ix_model_assets_processing_status", table_name="model_assets")
    op.drop_constraint("uq_model_assets_slug", "model_assets", type_="unique")
    for column in ("created_at", "processing_status", "checksum_sha256", "size_bytes",
                   "viewer_config", "tags", "category", "description", "slug"):
        op.drop_column("model_assets", column)
