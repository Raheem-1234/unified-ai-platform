from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from app.domain.enums import ModelCategory
from app.schemas.common import APIModel


class ModelRead(APIModel):
    id: UUID
    name: str
    slug: str
    provider: str
    category: ModelCategory
    description: str | None
    model_identifier: str
    version: str
    capabilities: dict[str, Any]
    hardware_requirements: dict[str, Any]
    is_active: bool
    created_at: datetime
    updated_at: datetime
