from uuid import UUID

from fastapi import APIRouter, status

from app.api.deps import CurrentUser, DBSession
from app.schemas.runtime import HardwareRead, RuntimeCreate, RuntimeRead
from app.services.runtime_service import RuntimeService

router = APIRouter(prefix="/runtimes", tags=["Runtimes"])


@router.get("", response_model=list[RuntimeRead], summary="List the current user's runtimes")
async def list_runtimes(current_user: CurrentUser, db: DBSession) -> list[RuntimeRead]:
    return [RuntimeRead.model_validate(item) for item in await RuntimeService(db).list_runtimes(current_user.id)]


@router.post("", response_model=RuntimeRead, status_code=status.HTTP_201_CREATED, summary="Create a runtime")
async def create_runtime(payload: RuntimeCreate, current_user: CurrentUser, db: DBSession) -> RuntimeRead:
    return RuntimeRead.model_validate(await RuntimeService(db).create_runtime(current_user.id, payload))


@router.get("/{runtime_id}", response_model=RuntimeRead, summary="Get a runtime")
async def get_runtime(runtime_id: UUID, current_user: CurrentUser, db: DBSession) -> RuntimeRead:
    return RuntimeRead.model_validate(await RuntimeService(db).get_runtime(runtime_id, current_user.id))


@router.post("/{runtime_id}/start", response_model=RuntimeRead, summary="Start a runtime")
async def start_runtime(runtime_id: UUID, current_user: CurrentUser, db: DBSession) -> RuntimeRead:
    return RuntimeRead.model_validate(await RuntimeService(db).start(runtime_id, current_user.id))


@router.post("/{runtime_id}/stop", response_model=RuntimeRead, summary="Stop a runtime")
async def stop_runtime(runtime_id: UUID, current_user: CurrentUser, db: DBSession) -> RuntimeRead:
    return RuntimeRead.model_validate(await RuntimeService(db).stop(runtime_id, current_user.id))


@router.get("/{runtime_id}/hardware", response_model=HardwareRead, summary="Get runtime hardware metadata")
async def get_hardware(runtime_id: UUID, current_user: CurrentUser, db: DBSession) -> HardwareRead:
    runtime, hardware = await RuntimeService(db).hardware(runtime_id, current_user.id)
    return HardwareRead(runtime_id=runtime.id, hardware=hardware)
