from uuid import UUID

from sqlalchemy import select

from app.db.models import Runtime
from app.repositories.base import Repository


class RuntimeRepository(Repository[Runtime]):
    entity_type = Runtime

    async def list_for_user(self, user_id: UUID) -> list[Runtime]:
        return await self.list(select(Runtime).where(Runtime.user_id == user_id).order_by(Runtime.created_at.desc()))

    async def get_for_user(self, runtime_id: UUID, user_id: UUID) -> Runtime | None:
        return await self.db.scalar(select(Runtime).where(Runtime.id == runtime_id, Runtime.user_id == user_id))
