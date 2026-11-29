"""Add encrypted administrative MFA credentials and recovery codes.

Revision ID: 0009_admin_mfa_credentials
Revises: 0008_admin_audit_entity
"""
from alembic import op
import sqlalchemy as sa

revision = "0009_admin_mfa_credentials"
down_revision = "0008_admin_audit_entity"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "admin_mfa_credentials",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("admin_subject", sa.String(160), nullable=False, unique=True),
        sa.Column("encrypted_secret", sa.Text(), nullable=False),
        sa.Column("enabled", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("last_totp_step", sa.BigInteger(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("enabled_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "admin_mfa_recovery_codes",
        sa.Column("id", sa.Integer(), primary_key=True, autoincrement=True),
        sa.Column("credential_id", sa.Integer(), sa.ForeignKey("admin_mfa_credentials.id", ondelete="CASCADE"), nullable=False),
        sa.Column("code_digest", sa.String(64), nullable=False, unique=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("consumed_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_admin_mfa_recovery_credential", "admin_mfa_recovery_codes", ["credential_id"])
    if op.get_bind().dialect.name == "postgresql":
        op.execute("REVOKE ALL ON public.admin_mfa_credentials, public.admin_mfa_recovery_codes FROM PUBLIC")
        op.execute("""
        DO $ DECLARE seq text; BEGIN
          IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='portfolio_admin') THEN
            GRANT SELECT, INSERT, UPDATE ON public.admin_mfa_credentials TO portfolio_admin;
            seq := pg_get_serial_sequence('public.admin_mfa_credentials','id');
            IF seq IS NOT NULL THEN EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %s TO portfolio_admin',seq); END IF;
            GRANT SELECT, INSERT, UPDATE ON public.admin_mfa_recovery_codes TO portfolio_admin;
            seq := pg_get_serial_sequence('public.admin_mfa_recovery_codes','id');
            IF seq IS NOT NULL THEN EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %s TO portfolio_admin',seq); END IF;
          END IF;
        END $$;
        """)


def downgrade():
    if op.get_bind().dialect.name == "postgresql":
        op.execute("""
        DO $$ DECLARE seq text; BEGIN
          IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='portfolio_admin') THEN
            REVOKE SELECT, INSERT, UPDATE ON public.admin_mfa_recovery_codes FROM portfolio_admin;
            seq := pg_get_serial_sequence('public.admin_mfa_recovery_codes','id');
            IF seq IS NOT NULL THEN EXECUTE format('REVOKE USAGE, SELECT ON SEQUENCE %s FROM portfolio_admin',seq); END IF;
            REVOKE SELECT, INSERT, UPDATE ON public.admin_mfa_credentials FROM portfolio_admin;
            seq := pg_get_serial_sequence('public.admin_mfa_credentials','id');
            IF seq IS NOT NULL THEN EXECUTE format('REVOKE USAGE, SELECT ON SEQUENCE %s FROM portfolio_admin',seq); END IF;
          END IF;
        END $$;
        """)
    op.drop_index("ix_admin_mfa_recovery_credential", table_name="admin_mfa_recovery_codes")
    op.drop_table("admin_mfa_recovery_codes")
    op.drop_table("admin_mfa_credentials")
