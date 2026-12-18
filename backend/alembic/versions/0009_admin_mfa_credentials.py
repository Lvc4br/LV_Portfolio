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
        connection = op.get_bind()
        op.execute("REVOKE ALL ON public.admin_mfa_credentials, public.admin_mfa_recovery_codes FROM PUBLIC")
        op.execute("REVOKE ALL ON SEQUENCE public.admin_mfa_credentials_id_seq, public.admin_mfa_recovery_codes_id_seq FROM PUBLIC")
        admin_role_exists = connection.execute(
            sa.text("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'portfolio_admin')")
        ).scalar()
        public_role_exists = connection.execute(
            sa.text("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'portfolio_public')")
        ).scalar()
        if public_role_exists:
            op.execute("REVOKE ALL ON public.admin_mfa_credentials, public.admin_mfa_recovery_codes FROM portfolio_public")
            op.execute("REVOKE ALL ON SEQUENCE public.admin_mfa_credentials_id_seq, public.admin_mfa_recovery_codes_id_seq FROM portfolio_public")
        if admin_role_exists:
            op.execute("GRANT SELECT, INSERT, UPDATE ON public.admin_mfa_credentials TO portfolio_admin")
            op.execute("GRANT USAGE, SELECT ON SEQUENCE public.admin_mfa_credentials_id_seq TO portfolio_admin")
            op.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_mfa_recovery_codes TO portfolio_admin")
            op.execute("GRANT USAGE, SELECT ON SEQUENCE public.admin_mfa_recovery_codes_id_seq TO portfolio_admin")


def downgrade():
    if op.get_bind().dialect.name == "postgresql":
        connection = op.get_bind()
        admin_role_exists = connection.execute(
            sa.text("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'portfolio_admin')")
        ).scalar()
        if admin_role_exists:
            op.execute("REVOKE SELECT, INSERT, UPDATE, DELETE ON public.admin_mfa_recovery_codes FROM portfolio_admin")
            op.execute("REVOKE USAGE, SELECT ON SEQUENCE public.admin_mfa_recovery_codes_id_seq FROM portfolio_admin")
            op.execute("REVOKE SELECT, INSERT, UPDATE ON public.admin_mfa_credentials FROM portfolio_admin")
            op.execute("REVOKE USAGE, SELECT ON SEQUENCE public.admin_mfa_credentials_id_seq FROM portfolio_admin")
    op.drop_index("ix_admin_mfa_recovery_credential", table_name="admin_mfa_recovery_codes")
    op.drop_table("admin_mfa_recovery_codes")
    op.drop_table("admin_mfa_credentials")
