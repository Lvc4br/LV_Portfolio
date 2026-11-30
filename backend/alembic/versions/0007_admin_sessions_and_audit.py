"""Persist revocable admin sessions and security audit events.
Revision ID: 0007_admin_sessions_and_audit
Revises: 0006_model_asset_version_grants
"""
from alembic import op
import sqlalchemy as sa
revision = "0007_admin_sessions_and_audit"
down_revision = "0006_model_asset_version_grants"
branch_labels = None
depends_on = None

def upgrade():
    op.create_table("admin_sessions",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("jti_digest", sa.String(64), nullable=False, unique=True),
        sa.Column("admin_subject", sa.String(160), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("last_seen_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True))
    op.create_index("ix_admin_sessions_subject", "admin_sessions", ["admin_subject"])
    op.create_index("ix_admin_sessions_expires_at", "admin_sessions", ["expires_at"])
    op.create_table("admin_audit_events",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("event_type", sa.String(80), nullable=False),
        sa.Column("admin_subject", sa.String(160), nullable=True),
        sa.Column("session_id", sa.Integer(), sa.ForeignKey("admin_sessions.id", ondelete="SET NULL"), nullable=True),
        sa.Column("outcome", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False))
    op.create_index("ix_admin_audit_events_created_at", "admin_audit_events", ["created_at"])
    if op.get_bind().dialect.name == "postgresql":
        op.execute("""
        DO $$ DECLARE seq text; BEGIN
          IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='portfolio_admin') THEN
            GRANT SELECT, INSERT, UPDATE ON public.admin_sessions TO portfolio_admin;
            seq := pg_get_serial_sequence('public.admin_sessions','id');
            IF seq IS NOT NULL THEN EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %s TO portfolio_admin',seq); END IF;
            GRANT SELECT, INSERT ON public.admin_audit_events TO portfolio_admin;
            seq := pg_get_serial_sequence('public.admin_audit_events','id');
            IF seq IS NOT NULL THEN EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %s TO portfolio_admin',seq); END IF;
          END IF;
        END $$;
        """)

def downgrade():
    if op.get_bind().dialect.name == "postgresql":
        # Optional runtime roles may not exist in local development databases.
        op.execute("""
        DO $$ DECLARE seq text; BEGIN
          IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='portfolio_admin') THEN
            REVOKE SELECT, INSERT ON public.admin_audit_events FROM portfolio_admin;
            seq := pg_get_serial_sequence('public.admin_audit_events','id');
            IF seq IS NOT NULL THEN EXECUTE format('REVOKE USAGE, SELECT ON SEQUENCE %s FROM portfolio_admin',seq); END IF;
            REVOKE SELECT, INSERT, UPDATE ON public.admin_sessions FROM portfolio_admin;
            seq := pg_get_serial_sequence('public.admin_sessions','id');
            IF seq IS NOT NULL THEN EXECUTE format('REVOKE USAGE, SELECT ON SEQUENCE %s FROM portfolio_admin',seq); END IF;
          END IF;
        END $$;
        """)
    op.drop_index("ix_admin_audit_events_created_at", table_name="admin_audit_events")
    op.drop_table("admin_audit_events")
    op.drop_index("ix_admin_sessions_expires_at", table_name="admin_sessions")
    op.drop_index("ix_admin_sessions_subject", table_name="admin_sessions")
    op.drop_table("admin_sessions")
