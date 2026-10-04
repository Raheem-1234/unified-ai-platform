from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import Field

from app.domain.enums import RuntimeStatus, RuntimeType
from app.schemas.common import APIModel


class RuntimeCreate(APIModel):
    type: RuntimeType
    name: str = Field(min_length=1, max_length=120)
    hardware: dict[str, Any] = Field(default_factory=dict)
    metadata: dict[str, Any] = Field(default_factory=dict)


class RuntimeRead(APIModel):
    id: UUID
    user_id: UUID
    type: RuntimeType
    status: RuntimeStatus
    name: str
    hardware: dict[str, Any]
    metadata: dict[str, Any] = Field(validation_alias="config_metadata")
    created_at: datetime
    updated_at: datetime


class HardwareRead(APIModel):
    runtime_id: UUID
    hardware: dict[str, Any]
