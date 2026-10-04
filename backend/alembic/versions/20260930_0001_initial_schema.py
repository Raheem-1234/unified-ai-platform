"""Create the Phase 1 unified AI platform schema.

Revision ID: 20260930_0001
Revises:
Create Date: 2026-09-30
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision = "20260930_0001"
down_revision = None
branch_labels = None
depends_on = None

model_category = sa.Enum("TEXT", "IMAGE", "AUDIO", name="model_category")
runtime_type = sa.Enum("LOCAL", "MANAGED", name="runtime_type")
runtime_status = sa.Enum(
    "DISCONNECTED",
    "CONNECTING",
    "CONNECTED",
    "STARTING",
    "LOADING_MODEL",
    "READY",
    "BUSY",
    "STOPPING",
    "ERROR",
    name="runtime_status",
)
inference_status = sa.Enum(
    "QUEUED",
    "STARTING",
    "LOADING_MODEL",
    "RUNNING",
    "STREAMING",
    "COMPLETED",
    "FAILED",
    "CANCELLED",
    name="inference_status",
)


def timestamps() -> list[sa.Column[object]]:
    return [
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    ]


def upgrade() -> None:
    op.create_table(
        "users",
        *timestamps(),
        sa.Column("email", sa.String(length=320), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "models",
        *timestamps(),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("slug", sa.String(length=200), nullable=False),
        sa.Column("provider", sa.String(length=100), nullable=False),
        sa.Column("category", model_category, nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("model_identifier", sa.String(length=300), nullable=False),
        sa.Column("version", sa.String(length=64), nullable=False),
        sa.Column("capabilities", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("hardware_requirements", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.UniqueConstraint("model_identifier"),
    )
    op.create_index("ix_models_slug", "models", ["slug"], unique=True)
    op.create_index("ix_models_category", "models", ["category"])
    op.create_index("ix_models_is_active", "models", ["is_active"])

    op.create_table(
        "runtimes",
        *timestamps(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("type", runtime_type, nullable=False),
        sa.Column("status", runtime_status, nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("hardware", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("metadata", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
    )
    op.create_index("ix_runtimes_user_id", "runtimes", ["user_id"])
    op.create_index("ix_runtimes_status", "runtimes", ["status"])

    op.create_table(
        "projects",
        *timestamps(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(length=160), nullable=False),
        sa.Column("slug", sa.String(length=180), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.UniqueConstraint("user_id", "slug", name="uq_projects_user_slug"),
    )
    op.create_index("ix_projects_user_id", "projects", ["user_id"])

    op.create_table(
        "workflows",
        *timestamps(),
        sa.Column("project_id", sa.Uuid(), nullable=False),
        sa.Column("name", sa.String(length=160), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("definition", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="CASCADE"),
    )
    op.create_index("ix_workflows_project_id", "workflows", ["project_id"])

    op.create_table(
        "inference_jobs",
        *timestamps(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("model_id", sa.Uuid(), nullable=False),
        sa.Column("runtime_id", sa.Uuid(), nullable=False),
        sa.Column("project_id", sa.Uuid(), nullable=True),
        sa.Column("status", inference_status, nullable=False),
        sa.Column("input_data", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("output_data", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("error_message", sa.Text(), nullable=True),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["model_id"], ["models.id"]),
        sa.ForeignKeyConstraint(["runtime_id"], ["runtimes.id"]),
        sa.ForeignKeyConstraint(["project_id"], ["projects.id"], ondelete="SET NULL"),
    )
    for column in ("user_id", "model_id", "runtime_id", "project_id", "status"):
        op.create_index(f"ix_inference_jobs_{column}", "inference_jobs", [column])

    op.create_table(
        "usage_records",
        *timestamps(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("inference_job_id", sa.Uuid(), nullable=False),
        sa.Column("runtime_id", sa.Uuid(), nullable=False),
        sa.Column("model_id", sa.Uuid(), nullable=False),
        sa.Column("compute_seconds", sa.Float(), nullable=False),
        sa.Column("tokens_input", sa.Integer(), nullable=False),
        sa.Column("tokens_output", sa.Integer(), nullable=False),
        sa.Column("metadata", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["inference_job_id"], ["inference_jobs.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["runtime_id"], ["runtimes.id"]),
        sa.ForeignKeyConstraint(["model_id"], ["models.id"]),
        sa.UniqueConstraint("inference_job_id"),
    )
    op.create_index("ix_usage_records_user_id", "usage_records", ["user_id"])


def downgrade() -> None:
    op.drop_table("usage_records")
    op.drop_table("inference_jobs")
    op.drop_table("workflows")
    op.drop_table("projects")
    op.drop_table("runtimes")
    op.drop_table("models")
    op.drop_table("users")
    inference_status.drop(op.get_bind(), checkfirst=True)
    runtime_status.drop(op.get_bind(), checkfirst=True)
    runtime_type.drop(op.get_bind(), checkfirst=True)
    model_category.drop(op.get_bind(), checkfirst=True)
