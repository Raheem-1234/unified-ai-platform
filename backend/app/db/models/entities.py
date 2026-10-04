from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.types import JSON

from app.db.base import Base, UUIDTimestampMixin
from app.domain.enums import InferenceStatus, MessageRole, ModelCategory, RuntimeStatus, RuntimeType


class JSONType(JSON):
    """JSONB in PostgreSQL and portable JSON for lightweight test databases."""


@compiles(JSONType, "postgresql")
def compile_jsonb(_type: JSONType, _compiler: Any, **_kw: Any) -> str:
    return "JSONB"


class User(UUIDTimestampMixin, Base):
    __tablename__ = "users"

    email: Mapped[str] = mapped_column(String(320), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    conversations: Mapped[list[Conversation]] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True
    )


class AIModel(UUIDTimestampMixin, Base):
    __tablename__ = "models"

    name: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    provider: Mapped[str] = mapped_column(String(100), nullable=False)
    category: Mapped[ModelCategory] = mapped_column(
        Enum(ModelCategory, name="model_category"), index=True, nullable=False
    )
    description: Mapped[str | None] = mapped_column(Text)
    model_identifier: Mapped[str] = mapped_column(String(300), unique=True, nullable=False)
    version: Mapped[str] = mapped_column(String(64), default="latest", nullable=False)
    capabilities: Mapped[dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    hardware_requirements: Mapped[dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True, nullable=False)


class Runtime(UUIDTimestampMixin, Base):
    __tablename__ = "runtimes"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    type: Mapped[RuntimeType] = mapped_column(Enum(RuntimeType, name="runtime_type"), nullable=False)
    status: Mapped[RuntimeStatus] = mapped_column(
        Enum(RuntimeStatus, name="runtime_status"), default=RuntimeStatus.DISCONNECTED, index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    hardware: Mapped[dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    config_metadata: Mapped[dict[str, Any]] = mapped_column("metadata", JSONType, default=dict, nullable=False)


class Project(UUIDTimestampMixin, Base):
    __tablename__ = "projects"
    __table_args__ = (UniqueConstraint("user_id", "slug", name="uq_projects_user_slug"),)

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    slug: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)


class Workflow(UUIDTimestampMixin, Base):
    __tablename__ = "workflows"

    project_id: Mapped[UUID] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    definition: Mapped[dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)


class InferenceJob(UUIDTimestampMixin, Base):
    __tablename__ = "inference_jobs"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    model_id: Mapped[UUID] = mapped_column(ForeignKey("models.id"), index=True, nullable=False)
    runtime_id: Mapped[UUID] = mapped_column(ForeignKey("runtimes.id"), index=True, nullable=False)
    project_id: Mapped[UUID | None] = mapped_column(ForeignKey("projects.id", ondelete="SET NULL"), index=True)
    status: Mapped[InferenceStatus] = mapped_column(
        Enum(InferenceStatus, name="inference_status"), default=InferenceStatus.QUEUED, index=True, nullable=False
    )
    input_data: Mapped[dict[str, Any]] = mapped_column(JSONType, default=dict, nullable=False)
    output_data: Mapped[dict[str, Any] | None] = mapped_column(JSONType)
    error_message: Mapped[str | None] = mapped_column(Text)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class UsageRecord(UUIDTimestampMixin, Base):
    __tablename__ = "usage_records"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    inference_job_id: Mapped[UUID] = mapped_column(
        ForeignKey("inference_jobs.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    runtime_id: Mapped[UUID] = mapped_column(ForeignKey("runtimes.id"), nullable=False)
    model_id: Mapped[UUID] = mapped_column(ForeignKey("models.id"), nullable=False)
    compute_seconds: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    tokens_input: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    tokens_output: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    record_metadata: Mapped[dict[str, Any]] = mapped_column("metadata", JSONType, default=dict, nullable=False)


class Conversation(UUIDTimestampMixin, Base):
    __tablename__ = "conversations"

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    title: Mapped[str | None] = mapped_column(String(240))
    model_id: Mapped[UUID | None] = mapped_column(ForeignKey("models.id"), index=True)
    runtime_type: Mapped[RuntimeType | None] = mapped_column(Enum(RuntimeType, name="runtime_type"))
    record_metadata: Mapped[dict[str, Any] | None] = mapped_column("metadata", JSONType)
    user: Mapped[User] = relationship(back_populates="conversations")
    messages: Mapped[list[Message]] = relationship(
        back_populates="conversation", cascade="all, delete-orphan", passive_deletes=True
    )


class Message(UUIDTimestampMixin, Base):
    __tablename__ = "messages"

    conversation_id: Mapped[UUID] = mapped_column(
        ForeignKey("conversations.id", ondelete="CASCADE"), index=True, nullable=False
    )
    role: Mapped[MessageRole] = mapped_column(Enum(MessageRole, name="message_role"), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    model_id: Mapped[UUID | None] = mapped_column(ForeignKey("models.id"), index=True)
    runtime_id: Mapped[UUID | None] = mapped_column(ForeignKey("runtimes.id"), index=True)
    runtime_type: Mapped[RuntimeType | None] = mapped_column(Enum(RuntimeType, name="runtime_type"))
    record_metadata: Mapped[dict[str, Any] | None] = mapped_column("metadata", JSONType)
    conversation: Mapped[Conversation] = relationship(back_populates="messages")


class UserModelHistory(UUIDTimestampMixin, Base):
    __tablename__ = "user_model_history"
    __table_args__ = (UniqueConstraint("user_id", "model_id", name="uq_user_model_history_user_model"),)

    user_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    model_id: Mapped[UUID] = mapped_column(ForeignKey("models.id"), index=True, nullable=False)
    last_used_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True, nullable=False)
    usage_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    last_runtime_type: Mapped[RuntimeType | None] = mapped_column(Enum(RuntimeType, name="runtime_type"))
    record_metadata: Mapped[dict[str, Any] | None] = mapped_column("metadata", JSONType)
