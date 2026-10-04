from uuid import UUID

from sqlalchemy import select

from app.db.models import InferenceJob
from app.repositories.base import Repository


class InferenceRepository(Repository[InferenceJob]):
    entity_type = InferenceJob

    async def list_for_user(self, user_id: UUID) -> list[InferenceJob]:
        return await self.list(
            select(InferenceJob).where(InferenceJob.user_id == user_id).order_by(InferenceJob.created_at.desc())
        )

    async def get_for_user(self, job_id: UUID, user_id: UUID) -> InferenceJob | None:
        return await self.db.scalar(
            select(InferenceJob).where(InferenceJob.id == job_id, InferenceJob.user_id == user_id)
        )
