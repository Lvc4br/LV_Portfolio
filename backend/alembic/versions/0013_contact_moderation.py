"""Add hybrid moderation metadata to contact messages.

Revision ID: 0013_contact_moderation
Revises: 0012_admin_passkeys_and_devices
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0013_contact_moderation"
down_revision = "0012_admin_passkeys_and_devices"
branch_labels = None
depends_on = None


def upgrade() -> None:
    json_type = sa.JSON().with_variant(postgresql.JSONB(), "postgresql")
    op.add_column("contact_messages", sa.Column("moderation_status", sa.String(24), nullable=False, server_default="not_analyzed"))
    op.add_column("contact_messages", sa.Column("moderation_scores", json_type, nullable=False, server_default=sa.text("'{}'")))
    op.add_column("contact_messages", sa.Column("moderation_categories", json_type, nullable=False, server_default=sa.text("'[]'")))
    op.add_column("contact_messages", sa.Column("moderation_reasons", json_type, nullable=False, server_default=sa.text("'[]'")))
    op.add_column("contact_messages", sa.Column("moderation_decision", sa.String(24), nullable=False, server_default="pending"))
    op.add_column("contact_messages", sa.Column("moderation_reviewed_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("contact_messages", sa.Column("moderation_reviewed_by", sa.String(160), nullable=True))
    op.create_index("ix_contact_messages_moderation_status", "contact_messages", ["moderation_status"])
    op.create_index("ix_contact_messages_moderation_decision", "contact_messages", ["moderation_decision"])


def downgrade() -> None:
    op.drop_index("ix_contact_messages_moderation_decision", table_name="contact_messages")
    op.drop_index("ix_contact_messages_moderation_status", table_name="contact_messages")
    op.drop_column("contact_messages", "moderation_reviewed_by")
    op.drop_column("contact_messages", "moderation_reviewed_at")
    op.drop_column("contact_messages", "moderation_decision")
    op.drop_column("contact_messages", "moderation_reasons")
    op.drop_column("contact_messages", "moderation_categories")
    op.drop_column("contact_messages", "moderation_scores")
    op.drop_column("contact_messages", "moderation_status")
