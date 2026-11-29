"""Persist contact privacy acknowledgement evidence.

Revision ID: 0002_contact_consent
Revises: 0001_initial
Create Date: 2026-11-28
"""
from alembic import op
import sqlalchemy as sa

revision = "0002_contact_consent"
down_revision = "0001_initial"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "contact_messages",
        sa.Column("privacy_consent_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.add_column(
        "contact_messages",
        sa.Column("privacy_notice_version", sa.String(length=20), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("contact_messages", "privacy_notice_version")
    op.drop_column("contact_messages", "privacy_consent_at")
