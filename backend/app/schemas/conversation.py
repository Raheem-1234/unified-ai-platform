from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import Field

from app.domain.enums import MessageRole, RuntimeType
from app.schemas.common import APIModel


class ConversationCreate(APIModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    model_id: UUID | None = None
    runtime_type: RuntimeType | None = None
    metadata: dict[str, Any] | None = None


class ConversationUpdate(APIModel):
    title: str | None = Field(default=None, min_length=1, max_length=240)
    model_id: UUID | None = None
    runtime_type: RuntimeType | None = None
    metadata: dict[str, Any] | None = None


class ConversationRead(APIModel):
    id: UUID
    title: str | None
    model_id: UUID | None
    runtime_type: RuntimeType | None
    metadata: dict[str, Any] | None = Field(validation_alias="record_metadata")
    created_at: datetime
    updated_at: datetime


class ConversationListResponse(APIModel):
    items: list[ConversationRead]
    total: int


class MessageCreate(APIModel):
    role: MessageRole
    content: str = Field(min_length=1, max_length=100_000)
    model_id: UUID | None = None
    runtime_id: UUID | None = None
    metadata: dict[str, Any] | None = None


class MessageRead(APIModel):
    id: UUID
    conversation_id: UUID
    role: MessageRole
    content: str
    model_id: UUID | None
    runtime_id: UUID | None
    runtime_type: RuntimeType | None
    metadata: dict[str, Any] | None = Field(validation_alias="record_metadata")
    created_at: datetime
    updated_at: datetime


class MessageListResponse(APIModel):
    items: list[MessageRead]
    total: int


class UserModelHistoryRead(APIModel):
    model_id: UUID
    last_used_at: datetime
    usage_count: int
    last_runtime_type: RuntimeType | None
    metadata: dict[str, Any] | None = Field(validation_alias="record_metadata")
    created_at: datetime
    updated_at: datetime


class UserModelHistoryListResponse(APIModel):
    items: list[UserModelHistoryRead]
    total: int
