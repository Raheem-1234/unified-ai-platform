from __future__ import annotations

from datetime import datetime
from uuid import UUID

from pydantic import Field

from app.schemas.common import APIModel


class ProjectCreate(APIModel):
    name: str = Field(min_length=1, max_length=160)
    slug: str | None = Field(default=None, max_length=180)
    description: str | None = Field(default=None, max_length=10_000)


class ProjectUpdate(APIModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)
    slug: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=10_000)


class ProjectRead(APIModel):
    id: UUID
    user_id: UUID
    name: str
    slug: str
    description: str | None
    created_at: datetime
    updated_at: datetime
