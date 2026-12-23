"""Add dashboard-controlled homepage highlights to projects.

Revision ID: 0014_project_featured
Revises: 0013_project_media_library
"""
from alembic import op
import sqlalchemy as sa

revision = "0014_project_featured"
down_revision = "0013_project_media_library"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("projects", sa.Column("featured", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.add_column("projects", sa.Column("featured_order", sa.Integer(), nullable=False, server_default="0"))
    op.execute("""
        UPDATE projects SET featured = TRUE,
            featured_order = CASE slug
                WHEN 'planetary-scene' THEN 1
                WHEN 'engineering-platform' THEN 2
                WHEN 'laser-study' THEN 3
                WHEN 'atem-mini-pro' THEN 4
                ELSE 0
            END
        WHERE slug IN ('planetary-scene', 'engineering-platform', 'laser-study', 'atem-mini-pro')
    """)
    bind = op.get_bind()
    if bind.dialect.name == "sqlite":
        # SQLite cannot ALTER COLUMN DROP DEFAULT directly; batch mode recreates the table.
        with op.batch_alter_table("projects") as batch_op:
            batch_op.alter_column("featured", server_default=None)
            batch_op.alter_column("featured_order", server_default=None)
    else:
        op.alter_column("projects", "featured", server_default=None)
        op.alter_column("projects", "featured_order", server_default=None)
    op.create_index("ix_projects_featured_order", "projects", ["featured", "featured_order"])


def downgrade() -> None:
    op.drop_index("ix_projects_featured_order", table_name="projects")
    op.drop_column("projects", "featured_order")
    op.drop_column("projects", "featured")
