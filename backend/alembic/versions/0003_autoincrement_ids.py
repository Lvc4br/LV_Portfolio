"""Ensure generated primary keys on existing PostgreSQL portfolio tables.

Revision ID: 0003_autoincrement_ids
Revises: 0002_contact_consent
Create Date: 2026-11-28
"""
from alembic import op

revision = "0003_autoincrement_ids"
down_revision = "0002_contact_consent"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # SQLite already autoincrements INTEGER PRIMARY KEY. The repair is only
    # needed for the existing PostgreSQL Neon schema.
    if op.get_bind().dialect.name != "postgresql":
        return

    # Some existing Neon tables were created without serial/identity defaults.
    # Preserve existing IDs and add a sequence only when the column has none.
    for table in ("projects", "model_assets", "contact_messages"):
        sequence = f"{table}_id_seq"
        op.execute(
            f"""
            DO $$
            BEGIN
                IF pg_get_serial_sequence('public.{table}', 'id') IS NULL THEN
                    CREATE SEQUENCE IF NOT EXISTS public.{sequence};
                    ALTER SEQUENCE public.{sequence} OWNED BY public.{table}.id;
                    PERFORM setval(
                        'public.{sequence}',
                        COALESCE((SELECT MAX(id) FROM public.{table}), 0) + 1,
                        false
                    );
                    ALTER TABLE public.{table}
                        ALTER COLUMN id SET DEFAULT nextval('public.{sequence}');
                END IF;
            END
            $$;
            """
        )


def downgrade() -> None:
    # Do not remove generated defaults: existing rows may have been inserted
    # after this migration and reverting would break future inserts.
    pass
