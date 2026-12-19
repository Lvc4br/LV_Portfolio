"""Add PostgreSQL-backed rate-limit buckets.

Revision ID: 0011_postgres_rate_limits
Revises: 0010_project_catalog_content
"""
from alembic import op
import sqlalchemy as sa

revision = "0011_postgres_rate_limits"
down_revision = "0010_project_catalog_content"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "rate_limit_buckets",
        sa.Column("scope", sa.String(length=80), nullable=False),
        sa.Column("client_key", sa.String(length=64), nullable=False),
        sa.Column("window_start", sa.BigInteger(), nullable=False),
        sa.Column("hits", sa.Integer(), nullable=False),
        sa.Column("expires_at", sa.BigInteger(), nullable=False),
        sa.PrimaryKeyConstraint("scope", "client_key", "window_start", name="pk_rate_limit_buckets"),
        sa.CheckConstraint("hits > 0", name="ck_rate_limit_buckets_hits_positive"),
    )
    op.create_index("ix_rate_limit_buckets_expires_at", "rate_limit_buckets", ["expires_at"])

    if op.get_bind().dialect.name == "postgresql":
        connection = op.get_bind()
        op.execute("REVOKE ALL ON public.rate_limit_buckets FROM PUBLIC")
        for role in ("portfolio_public", "portfolio_admin"):
            exists = connection.execute(
                sa.text("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :role)"),
                {"role": role},
            ).scalar()
            if exists:
                op.execute(
                    f"GRANT SELECT, INSERT, UPDATE, DELETE ON public.rate_limit_buckets TO {role}"
                )


def downgrade():
    if op.get_bind().dialect.name == "postgresql":
        connection = op.get_bind()
        for role in ("portfolio_public", "portfolio_admin"):
            exists = connection.execute(
                sa.text("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :role)"),
                {"role": role},
            ).scalar()
            if exists:
                op.execute(
                    f"REVOKE SELECT, INSERT, UPDATE, DELETE ON public.rate_limit_buckets FROM {role}"
                )
    op.drop_index("ix_rate_limit_buckets_expires_at", table_name="rate_limit_buckets")
    op.drop_table("rate_limit_buckets")
