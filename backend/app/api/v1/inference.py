from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, status

from app.api.deps import CurrentUser, DBSession
from app.schemas.inference import InferenceCreate, InferenceRead
from app.services.inference_service import InferenceService

router = APIRouter(prefix="/inference/jobs", tags=["Inference"])


@router.post("", response_model=InferenceRead, status_code=status.HTTP_202_ACCEPTED, summary="Create an inference job")
async def create_job(
    payload: InferenceCreate, background_tasks: BackgroundTasks, current_user: CurrentUser, db: DBSession
) -> InferenceRead:
    service = InferenceService(db)
    job = await service.create_job(current_user.id, payload)
    background_tasks.add_task(service.execute_development_job, job.id)
    return InferenceRead.model_validate(job)


@router.get("", response_model=list[InferenceRead], summary="List the current user's inference jobs")
async def list_jobs(current_user: CurrentUser, db: DBSession) -> list[InferenceRead]:
    return [InferenceRead.model_validate(item) for item in await InferenceService(db).list_jobs(current_user.id)]


@router.get("/{job_id}", response_model=InferenceRead, summary="Get an inference job")
async def get_job(job_id: UUID, current_user: CurrentUser, db: DBSession) -> InferenceRead:
    return InferenceRead.model_validate(await InferenceService(db).get_job(job_id, current_user.id))


@router.post("/{job_id}/cancel", response_model=InferenceRead, summary="Cancel an unfinished inference job")
async def cancel_job(job_id: UUID, current_user: CurrentUser, db: DBSession) -> InferenceRead:
    return InferenceRead.model_validate(await InferenceService(db).cancel_job(job_id, current_user.id))
