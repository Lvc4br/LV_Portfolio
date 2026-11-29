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
    op.execute("UPDATE model_assets SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL")
    with op.batch_alter_table("model_assets") as batch_op:
        batch_op.alter_column("slug", nullable=False)
        batch_op.alter_column("created_at", nullable=False)
    op.create_index("ix_model_assets_slug", "model_assets", ["slug"], unique=True)
    op.create_index("ix_model_assets_processing_status", "model_assets", ["processing_status"])


def downgrade() -> None:
    op.drop_index("ix_model_assets_processing_status", table_name="model_assets")
    op.drop_index("ix_model_assets_slug", table_name="model_assets")
    for column in ("created_at", "processing_status", "checksum_sha256", "size_bytes",
                   "viewer_config", "tags", "category", "description", "slug"):
        op.drop_column("model_assets", column)
