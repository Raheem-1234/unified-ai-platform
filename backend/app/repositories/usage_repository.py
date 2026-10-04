from uuid import UUID

from sqlalchemy import func, select

from app.db.models import UsageRecord
from app.repositories.base import Repository


class UsageRepository(Repository[UsageRecord]):
    entity_type = UsageRecord

    async def summary_for_user(self, user_id: UUID) -> tuple[float, int, int, int]:
        statement = select(
            func.coalesce(func.sum(UsageRecord.compute_seconds), 0.0),
            func.coalesce(func.sum(UsageRecord.tokens_input), 0),
            func.coalesce(func.sum(UsageRecord.tokens_output), 0),
            func.count(UsageRecord.id),
        ).where(UsageRecord.user_id == user_id)
        row = (await self.db.execute(statement)).one()
        return float(row[0]), int(row[1]), int(row[2]), int(row[3])
