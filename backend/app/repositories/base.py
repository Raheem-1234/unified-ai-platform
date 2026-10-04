from __future__ import annotations

from typing import Generic, TypeVar
from uuid import UUID

from sqlalchemy import Select, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import Base

Entity = TypeVar("Entity", bound=Base)


class Repository(Generic[Entity]):
    entity_type: type[Entity]

    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get(self, entity_id: UUID) -> Entity | None:
        return await self.db.get(self.entity_type, entity_id)

    async def list(self, statement: Select[Entity] | None = None) -> list[Entity]:
        query = statement if statement is not None else select(self.entity_type)
        result = await self.db.scalars(query)
        return list(result)

    async def add(self, entity: Entity) -> Entity:
        self.db.add(entity)
        await self.db.flush()
        await self.db.refresh(entity)
        return entity

    async def delete(self, entity: Entity) -> None:
        await self.db.delete(entity)
        await self.db.flush()
