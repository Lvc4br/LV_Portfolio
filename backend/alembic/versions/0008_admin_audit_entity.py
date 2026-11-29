"""Add entity references to administrative audit events.
Revision ID: 0008_admin_audit_entity
Revises: 0007_admin_sessions_and_audit
"""
from alembic import op
import sqlalchemy as sa

revision = "0008_admin_audit_entity"
down_revision = "0007_admin_sessions_and_audit"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("admin_audit_events", sa.Column("entity_type", sa.String(40), nullable=True))
    op.add_column("admin_audit_events", sa.Column("entity_id", sa.Integer(), nullable=True))
    op.create_index(
        "ix_admin_audit_events_entity",
        "admin_audit_events",
        ["entity_type", "entity_id"],
    )


def downgrade():
    op.drop_index("ix_admin_audit_events_entity", table_name="admin_audit_events")
    op.drop_column("admin_audit_events", "entity_id")
    op.drop_column("admin_audit_events", "entity_type")
