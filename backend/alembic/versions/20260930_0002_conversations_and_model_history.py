"""Add account-owned conversations, messages, and model history.

Revision ID: 20260930_0002
Revises: 20260930_0001
Create Date: 2026-09-30
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision = "20260930_0002"
down_revision = "20260930_0001"
branch_labels = None
depends_on = None

message_role = sa.Enum("system", "user", "assistant", "tool", name="message_role")
runtime_type = sa.Enum("LOCAL", "MANAGED", name="runtime_type", create_type=False)


def timestamps() -> list[sa.Column[object]]:
    return [
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    ]


def upgrade() -> None:
    op.create_table(
        "conversations",
        *timestamps(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("title", sa.String(length=240), nullable=True),
        sa.Column("model_id", sa.Uuid(), nullable=True),
        sa.Column("runtime_type", runtime_type, nullable=True),
        sa.Column("metadata", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["model_id"], ["models.id"]),
    )
    op.create_index("ix_conversations_user_id", "conversations", ["user_id"])
    op.create_index("ix_conversations_model_id", "conversations", ["model_id"])
    op.create_index("ix_conversations_updated_at", "conversations", ["updated_at"])

    op.create_table(
        "messages",
        *timestamps(),
        sa.Column("conversation_id", sa.Uuid(), nullable=False),
        sa.Column("role", message_role, nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("model_id", sa.Uuid(), nullable=True),
        sa.Column("runtime_id", sa.Uuid(), nullable=True),
        sa.Column("runtime_type", runtime_type, nullable=True),
        sa.Column("metadata", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(["conversation_id"], ["conversations.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["model_id"], ["models.id"]),
        sa.ForeignKeyConstraint(["runtime_id"], ["runtimes.id"]),
    )
    op.create_index("ix_messages_conversation_id", "messages", ["conversation_id"])
    op.create_index("ix_messages_model_id", "messages", ["model_id"])
    op.create_index("ix_messages_runtime_id", "messages", ["runtime_id"])
    op.create_index("ix_messages_created_at", "messages", ["created_at"])

    op.create_table(
        "user_model_history",
        *timestamps(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("model_id", sa.Uuid(), nullable=False),
        sa.Column("last_used_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("usage_count", sa.Integer(), nullable=False),
        sa.Column("last_runtime_type", runtime_type, nullable=True),
        sa.Column("metadata", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["model_id"], ["models.id"]),
        sa.UniqueConstraint("user_id", "model_id", name="uq_user_model_history_user_model"),
    )
    op.create_index("ix_user_model_history_user_id", "user_model_history", ["user_id"])
    op.create_index("ix_user_model_history_model_id", "user_model_history", ["model_id"])
    op.create_index("ix_user_model_history_last_used_at", "user_model_history", ["last_used_at"])


def downgrade() -> None:
    op.drop_table("user_model_history")
    op.drop_table("messages")
    op.drop_table("conversations")
    message_role.drop(op.get_bind(), checkfirst=True)
