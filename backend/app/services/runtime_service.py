from __future__ import annotations

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError
from app.db.models import Runtime
from app.domain.enums import RuntimeStatus, RuntimeType
from app.repositories.runtime_repository import RuntimeRepository
from app.runtime import LocalRuntimeAdapter, ManagedRuntimeAdapter, RuntimeAdapter
from app.schemas.runtime import RuntimeCreate


class RuntimeService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.runtimes = RuntimeRepository(db)

    async def list_runtimes(self, user_id: UUID) -> list[Runtime]:
        return await self.runtimes.list_for_user(user_id)

    async def get_runtime(self, runtime_id: UUID, user_id: UUID) -> Runtime:
        runtime = await self.runtimes.get_for_user(runtime_id, user_id)
        if not runtime:
            raise NotFoundError("Runtime")
        return runtime

    async def create_runtime(self, user_id: UUID, request: RuntimeCreate) -> Runtime:
        payload = request.model_dump()
        payload["config_metadata"] = payload.pop("metadata")
        runtime = await self.runtimes.add(Runtime(user_id=user_id, **payload))
        await self.db.commit()
        return runtime

    @staticmethod
    def adapter_for(runtime: Runtime) -> RuntimeAdapter:
        return LocalRuntimeAdapter(runtime) if runtime.type == RuntimeType.LOCAL else ManagedRuntimeAdapter(runtime)

    async def start(self, runtime_id: UUID, user_id: UUID) -> Runtime:
        runtime = await self.get_runtime(runtime_id, user_id)
        runtime.status = RuntimeStatus.STARTING
        await self.adapter_for(runtime).connect()
        runtime.status = RuntimeStatus.READY
        await self.db.commit()
        await self.db.refresh(runtime)
        return runtime

    async def stop(self, runtime_id: UUID, user_id: UUID) -> Runtime:
        runtime = await self.get_runtime(runtime_id, user_id)
        runtime.status = RuntimeStatus.STOPPING
        await self.adapter_for(runtime).disconnect()
        runtime.status = RuntimeStatus.DISCONNECTED
        await self.db.commit()
        await self.db.refresh(runtime)
        return runtime

    async def hardware(self, runtime_id: UUID, user_id: UUID) -> tuple[Runtime, dict[str, object]]:
        runtime = await self.get_runtime(runtime_id, user_id)
        return runtime, await self.adapter_for(runtime).get_hardware()
