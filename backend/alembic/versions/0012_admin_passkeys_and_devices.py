"""Add WebAuthn passkeys and device metadata to administrator sessions.

Revision ID: 0012_admin_passkeys_and_devices
Revises: 0011_postgres_rate_limits
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0012_admin_passkeys_and_devices"
down_revision = "0011_postgres_rate_limits"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("admin_mfa_credentials", sa.Column("webauthn_user_handle", sa.String(length=64), nullable=True))
    op.add_column("admin_sessions", sa.Column("auth_method", sa.String(length=30), nullable=False, server_default="password_totp"))
    op.add_column("admin_sessions", sa.Column("user_agent", sa.String(length=500), nullable=False, server_default=""))
    with op.batch_alter_table("admin_sessions") as batch_op:
        batch_op.create_check_constraint(
            "ck_admin_sessions_auth_method",
            "auth_method IN ('password_totp', 'passkey')",
        )

    json_type = sa.JSON().with_variant(postgresql.JSONB(), "postgresql")
    op.create_table(
        "admin_webauthn_credentials",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("admin_subject", sa.String(length=160), nullable=False),
        sa.Column("credential_id", sa.String(length=1024), nullable=False, unique=True),
        sa.Column("public_key", sa.Text(), nullable=False),
        sa.Column("sign_count", sa.BigInteger(), nullable=False, server_default="0"),
        sa.Column("transports", json_type, nullable=False),
        sa.Column("device_type", sa.String(length=40), nullable=False, server_default="unknown"),
        sa.Column("backed_up", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("label", sa.String(length=100), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("last_used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_admin_webauthn_credentials_subject", "admin_webauthn_credentials", ["admin_subject"])
    op.create_index("ix_admin_webauthn_credentials_revoked_at", "admin_webauthn_credentials", ["revoked_at"])

    op.create_table(
        "admin_webauthn_challenges",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("challenge_digest", sa.String(length=64), nullable=False, unique=True),
        sa.Column("purpose", sa.String(length=20), nullable=False),
        sa.Column("admin_subject", sa.String(length=160), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("consumed_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("purpose IN ('registration', 'authentication')", name="ck_admin_webauthn_challenge_purpose"),
    )
    op.create_index("ix_admin_webauthn_challenges_expires_at", "admin_webauthn_challenges", ["expires_at"])

    if op.get_bind().dialect.name == "postgresql":
        op.execute("REVOKE ALL ON public.admin_webauthn_credentials FROM PUBLIC")
        op.execute("REVOKE ALL ON public.admin_webauthn_challenges FROM PUBLIC")
        connection = op.get_bind()
        exists = connection.execute(
            sa.text("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :role)"),
            {"role": "portfolio_admin"},
        ).scalar()
        if exists:
            op.execute("GRANT SELECT, INSERT, UPDATE ON public.admin_webauthn_credentials TO portfolio_admin")
            op.execute("GRANT USAGE, SELECT ON SEQUENCE public.admin_webauthn_credentials_id_seq TO portfolio_admin")
            op.execute("GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_webauthn_challenges TO portfolio_admin")
            op.execute("GRANT USAGE, SELECT ON SEQUENCE public.admin_webauthn_challenges_id_seq TO portfolio_admin")
            op.execute("GRANT SELECT, UPDATE ON public.admin_sessions TO portfolio_admin")
            op.execute("GRANT SELECT, INSERT ON public.admin_audit_events TO portfolio_admin")
            op.execute("GRANT USAGE, SELECT ON SEQUENCE public.admin_audit_events_id_seq TO portfolio_admin")


def downgrade() -> None:
    if op.get_bind().dialect.name == "postgresql":
        connection = op.get_bind()
        exists = connection.execute(
            sa.text("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :role)"),
            {"role": "portfolio_admin"},
        ).scalar()
        if exists:
            op.execute("REVOKE ALL ON public.admin_webauthn_credentials FROM portfolio_admin")
            op.execute("REVOKE ALL ON public.admin_webauthn_challenges FROM portfolio_admin")
    op.drop_index("ix_admin_webauthn_challenges_expires_at", table_name="admin_webauthn_challenges")
    op.drop_table("admin_webauthn_challenges")
    op.drop_index("ix_admin_webauthn_credentials_revoked_at", table_name="admin_webauthn_credentials")
    op.drop_index("ix_admin_webauthn_credentials_subject", table_name="admin_webauthn_credentials")
    op.drop_table("admin_webauthn_credentials")
    with op.batch_alter_table("admin_sessions") as batch_op:
        batch_op.drop_constraint("ck_admin_sessions_auth_method", type_="check")
        batch_op.drop_column("user_agent")
        batch_op.drop_column("auth_method")
    op.drop_column("admin_mfa_credentials", "webauthn_user_handle")
