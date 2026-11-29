"""Grant private runtime access to model version records.

Revision ID: 0006_model_asset_version_grants
Revises: 0005_model_asset_versions
Create Date: 2026-11-29
"""
from alembic import op

revision = "0006_model_asset_version_grants"
down_revision = "0005_model_asset_versions"
branch_labels = None
depends_on = None


def upgrade() -> None:
    if op.get_bind().dialect.name != "postgresql":
        return

    op.execute(
        """
        DO $$
        DECLARE
            sequence_name text;
        BEGIN
            IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'portfolio_admin') THEN
                EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE '
                     || 'ON TABLE public.model_asset_versions TO portfolio_admin';
                sequence_name := pg_get_serial_sequence(
                    'public.model_asset_versions', 'id'
                );
                IF sequence_name IS NOT NULL THEN
                    EXECUTE format(
                        'GRANT USAGE, SELECT ON SEQUENCE %s TO portfolio_admin',
                        sequence_name
                    );
                END IF;
            END IF;
        END
        $$;
        """
    )


def downgrade() -> None:
    if op.get_bind().dialect.name != "postgresql":
        return

    op.execute(
        """
        DO $$
        DECLARE
            sequence_name text;
        BEGIN
            IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'portfolio_admin') THEN
                EXECUTE 'REVOKE SELECT, INSERT, UPDATE, DELETE '
                     || 'ON TABLE public.model_asset_versions FROM portfolio_admin';
                sequence_name := pg_get_serial_sequence(
                    'public.model_asset_versions', 'id'
                );
                IF sequence_name IS NOT NULL THEN
                    EXECUTE format(
                        'REVOKE USAGE, SELECT ON SEQUENCE %s FROM portfolio_admin',
                        sequence_name
                    );
                END IF;
            END IF;
        END
        $$;
        """
    )
