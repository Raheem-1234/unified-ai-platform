from __future__ import annotations

from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import UsageRecord
from app.repositories.usage_repository import UsageRepository
from app.schemas.usage import UsageSummary


class UsageService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.records = UsageRepository(db)

    async def record_job(
        self,
        *,
        user_id: UUID,
        job_id: UUID,
        runtime_id: UUID,
        model_id: UUID,
        input_data: dict[str, Any],
        output_data: dict[str, Any],
    ) -> None:
        text = str(input_data.get("prompt") or input_data.get("text") or input_data.get("messages") or "")
        output = str(output_data.get("content") or "")
        self.db.add(
            UsageRecord(
                user_id=user_id,
                inference_job_id=job_id,
                runtime_id=runtime_id,
                model_id=model_id,
                compute_seconds=0.0,
                tokens_input=max(1, len(text) // 4) if text else 0,
                tokens_output=max(1, len(output) // 4) if output else 0,
                record_metadata={"source": "development_adapter"},
            )
        )

    async def summary(self, user_id: UUID) -> UsageSummary:
        compute_seconds, tokens_input, tokens_output, inference_count = await self.records.summary_for_user(user_id)
        return UsageSummary(
            compute_seconds=compute_seconds,
            tokens_input=tokens_input,
            tokens_output=tokens_output,
            inference_count=inference_count,
        )
