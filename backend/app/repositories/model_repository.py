from uuid import UUID

from sqlalchemy import select

from app.db.models import AIModel
from app.domain.enums import ModelCategory
from app.repositories.base import Repository


class ModelRepository(Repository[AIModel]):
    entity_type = AIModel

    async def list_active(self, category: ModelCategory | None = None) -> list[AIModel]:
        statement = select(AIModel).where(AIModel.is_active.is_(True)).order_by(AIModel.name)
        if category:
            statement = statement.where(AIModel.category == category)
        return await self.list(statement)

    async def get_active(self, model_id: UUID) -> AIModel | None:
        return await self.db.scalar(select(AIModel).where(AIModel.id == model_id, AIModel.is_active.is_(True)))

    async def has_seed_data(self) -> bool:
        return (await self.db.scalar(select(AIModel.id).limit(1))) is not None
