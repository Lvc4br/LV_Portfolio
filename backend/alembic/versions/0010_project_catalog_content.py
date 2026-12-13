"""Expand project records to support the complete portfolio catalogue.

Revision ID: 0010_project_catalog_content
Revises: 0009_admin_mfa_credentials
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0010_project_catalog_content"
down_revision = "0009_admin_mfa_credentials"
branch_labels = None
depends_on = None


def upgrade() -> None:
    json_type = sa.JSON().with_variant(postgresql.JSONB(), "postgresql")
    columns = [
        ("number", sa.String(length=10)),
        ("area", sa.String(length=10)),
        ("status", sa.String(length=20)),
        ("image_alt", sa.String(length=500)),
        ("disciplines", json_type),
        ("specialties", json_type),
        ("tools", json_type),
        ("gallery", json_type),
        ("case_study", json_type),
        ("video", json_type),
        ("code_sample", json_type),
        ("visual", sa.String(length=100)),
        ("visual_label", sa.String(length=100)),
        ("gallery_label", sa.String(length=100)),
        ("gallery_notice", sa.Text()),
        ("source_notice", sa.Text()),
        ("repository_url", sa.String(length=1000)),
        ("repository_label", sa.String(length=200)),
        ("prototype_file", sa.String(length=1000)),
        ("model_url", sa.String(length=1000)),
    ]
    for name, column_type in columns:
        op.add_column("projects", sa.Column(name, column_type, nullable=True))

    op.execute("""
        UPDATE projects SET
            number = '',
            area = CASE WHEN lower(category) = '3d' THEN '3d' ELSE 'code' END,
            status = 'Unspecified',
            image_alt = '',
            disciplines = '[]',
            specialties = '[]',
            tools = '[]',
            gallery = '[]',
            case_study = '[]',
            visual = '',
            visual_label = '',
            gallery_label = '',
            gallery_notice = '',
            source_notice = '',
            repository_url = '',
            repository_label = '',
            prototype_file = '',
            model_url = ''
    """)
    with op.batch_alter_table("projects") as batch_op:
        for name, _ in columns:
            if name not in {"video", "code_sample"}:
                batch_op.alter_column(name, existing_type=next(t for n, t in columns if n == name), nullable=False)

    op.create_index("ix_projects_area", "projects", ["area"])
    op.create_index("ix_projects_status", "projects", ["status"])


def downgrade() -> None:
    op.drop_index("ix_projects_status", table_name="projects")
    op.drop_index("ix_projects_area", table_name="projects")
    for name in (
        "model_url", "prototype_file", "repository_label", "repository_url",
        "source_notice", "gallery_notice", "gallery_label", "visual_label",
        "visual", "code_sample", "video", "case_study", "gallery", "tools",
        "specialties", "disciplines", "image_alt", "status", "area", "number",
    ):
        op.drop_column("projects", name)
