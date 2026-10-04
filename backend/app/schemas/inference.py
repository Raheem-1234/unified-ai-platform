from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import Field

from app.domain.enums import InferenceStatus
from app.schemas.common import APIModel


class InferenceCreate(APIModel):
    model_id: UUID
    runtime_id: UUID
    project_id: UUID | None = None
    input: dict[str, Any] = Field(default_factory=dict)


class InferenceRead(APIModel):
    id: UUID
    user_id: UUID
    model_id: UUID
    runtime_id: UUID
    project_id: UUID | None
    status: InferenceStatus
    input: dict[str, Any] = Field(validation_alias="input_data")
    output: dict[str, Any] | None = Field(validation_alias="output_data")
    error_message: str | None
    started_at: datetime | None
    completed_at: datetime | None
    created_at: datetime
    updated_at: datetime
