from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import Field

from app.schemas.common import APIModel


class WorkflowCreate(APIModel):
    name: str = Field(min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=10_000)
    definition: dict[str, Any] = Field(default_factory=dict)


class WorkflowUpdate(APIModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=10_000)
    definition: dict[str, Any] | None = None


class WorkflowRead(APIModel):
    id: UUID
    project_id: UUID
    name: str
    description: str | None
    definition: dict[str, Any]
    created_at: datetime
    updated_at: datetime
