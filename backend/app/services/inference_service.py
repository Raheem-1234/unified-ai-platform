from __future__ import annotations

from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.ai import AudioModelAdapter, ImageModelAdapter, ModelAdapter, TextModelAdapter
from app.core.exceptions import DomainError, NotFoundError
from app.db.models import AIModel, InferenceJob, Runtime
from app.domain.enums import InferenceStatus, ModelCategory, RuntimeStatus
from app.repositories.inference_repository import InferenceRepository
from app.repositories.model_repository import ModelRepository
from app.repositories.project_repository import ProjectRepository
from app.repositories.runtime_repository import RuntimeRepository
from app.runtime import LocalRuntimeAdapter, ManagedRuntimeAdapter, RuntimeAdapter
from app.schemas.inference import InferenceCreate
from app.services.usage_service import UsageService


class InferenceService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.jobs = InferenceRepository(db)
        self.models = ModelRepository(db)
        self.runtimes = RuntimeRepository(db)
        self.projects = ProjectRepository(db)
        self.usage = UsageService(db)

    async def create_job(self, user_id: UUID, request: InferenceCreate) -> InferenceJob:
        model = await self.models.get_active(request.model_id)
        if not model:
            raise NotFoundError("Model")
        runtime = await self.runtimes.get_for_user(request.runtime_id, user_id)
        if not runtime:
            raise NotFoundError("Runtime")
        if request.project_id and not await self.projects.get_for_user(request.project_id, user_id):
            raise NotFoundError("Project")
        self._adapter_for_model(model).validate_input(request.input)
        job = InferenceJob(
            user_id=user_id,
            model_id=model.id,
            runtime_id=runtime.id,
            project_id=request.project_id,
            input_data=request.input,
            status=InferenceStatus.QUEUED,
        )
        self.db.add(job)
        await self.db.commit()
        await self.db.refresh(job)
        return job

    async def list_jobs(self, user_id: UUID) -> list[InferenceJob]:
        return await self.jobs.list_for_user(user_id)

    async def get_job(self, job_id: UUID, user_id: UUID) -> InferenceJob:
        job = await self.jobs.get_for_user(job_id, user_id)
        if not job:
            raise NotFoundError("Inference job")
        return job

    async def cancel_job(self, job_id: UUID, user_id: UUID) -> InferenceJob:
        job = await self.get_job(job_id, user_id)
        if job.status in {InferenceStatus.COMPLETED, InferenceStatus.FAILED, InferenceStatus.CANCELLED}:
            raise DomainError("This inference job cannot be cancelled", status_code=409, code="invalid_job_state")
        job.status = InferenceStatus.CANCELLED
        job.completed_at = datetime.now(UTC)
        await self.db.commit()
        await self.db.refresh(job)
        return job

    async def execute_development_job(self, job_id: UUID) -> None:
        """Short non-blocking development execution path; replace with a worker later."""
        job = await self.jobs.get(job_id)
        if not job or job.status == InferenceStatus.CANCELLED:
            return
        model = await self.models.get_active(job.model_id)
        runtime = await self.runtimes.get(job.runtime_id)
        if not model or not runtime:
            return
        try:
            job.status = InferenceStatus.STARTING
            job.started_at = datetime.now(UTC)
            await self.db.flush()
            runtime.status = RuntimeStatus.LOADING_MODEL
            job.status = InferenceStatus.LOADING_MODEL
            runtime_adapter = self._runtime_adapter_for(runtime)
            model_adapter = self._adapter_for_model(model)
            await runtime_adapter.load_model(model.model_identifier)
            await model_adapter.load()
            runtime.status = RuntimeStatus.BUSY
            job.status = InferenceStatus.RUNNING
            output = await model_adapter.generate(job.input_data)
            output["runtime"] = await runtime_adapter.execute(job.input_data)
            await model_adapter.unload()
            await runtime_adapter.unload_model(model.model_identifier)
            runtime.status = RuntimeStatus.READY
            job.output_data = output
            job.status = InferenceStatus.COMPLETED
            job.completed_at = datetime.now(UTC)
            await self.usage.record_job(
                user_id=job.user_id,
                job_id=job.id,
                runtime_id=job.runtime_id,
                model_id=job.model_id,
                input_data=job.input_data,
                output_data=output,
            )
        except Exception as exc:
            job.status = InferenceStatus.FAILED
            job.error_message = (
                "Development execution failed" if isinstance(exc, DomainError) else "Unexpected execution error"
            )
            job.completed_at = datetime.now(UTC)
            runtime.status = RuntimeStatus.ERROR
        await self.db.commit()

    @staticmethod
    def _adapter_for_model(model: AIModel) -> ModelAdapter:
        adapters: dict[ModelCategory, type[ModelAdapter]] = {
            ModelCategory.TEXT: TextModelAdapter,
            ModelCategory.IMAGE: ImageModelAdapter,
            ModelCategory.AUDIO: AudioModelAdapter,
        }
        return adapters[model.category](model)

    @staticmethod
    def _runtime_adapter_for(runtime: Runtime) -> RuntimeAdapter:
        # Runtime adapters deliberately know only their abstract runtime record, not any provider SDK.
        return LocalRuntimeAdapter(runtime) if runtime.type.value == "LOCAL" else ManagedRuntimeAdapter(runtime)
