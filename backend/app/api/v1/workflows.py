from uuid import UUID

from fastapi import APIRouter, Response, status

from app.api.deps import CurrentUser, DBSession
from app.schemas.workflow import WorkflowCreate, WorkflowRead, WorkflowUpdate
from app.services.project_service import ProjectService

project_router = APIRouter(prefix="/projects/{project_id}/workflows", tags=["Workflows"])
router = APIRouter(prefix="/workflows", tags=["Workflows"])


@project_router.post("", response_model=WorkflowRead, status_code=status.HTTP_201_CREATED, summary="Create a workflow")
async def create_workflow(
    project_id: UUID, payload: WorkflowCreate, current_user: CurrentUser, db: DBSession
) -> WorkflowRead:
    return WorkflowRead.model_validate(await ProjectService(db).create_workflow(project_id, current_user.id, payload))


@project_router.get("", response_model=list[WorkflowRead], summary="List a project's workflows")
async def list_workflows(project_id: UUID, current_user: CurrentUser, db: DBSession) -> list[WorkflowRead]:
    return [
        WorkflowRead.model_validate(item)
        for item in await ProjectService(db).list_workflows(project_id, current_user.id)
    ]


@router.get("/{workflow_id}", response_model=WorkflowRead, summary="Get a workflow")
async def get_workflow(workflow_id: UUID, current_user: CurrentUser, db: DBSession) -> WorkflowRead:
    return WorkflowRead.model_validate(await ProjectService(db).get_workflow(workflow_id, current_user.id))


@router.patch("/{workflow_id}", response_model=WorkflowRead, summary="Update a workflow definition")
async def update_workflow(
    workflow_id: UUID, payload: WorkflowUpdate, current_user: CurrentUser, db: DBSession
) -> WorkflowRead:
    return WorkflowRead.model_validate(await ProjectService(db).update_workflow(workflow_id, current_user.id, payload))


@router.delete("/{workflow_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a workflow")
async def delete_workflow(workflow_id: UUID, current_user: CurrentUser, db: DBSession) -> Response:
    await ProjectService(db).delete_workflow(workflow_id, current_user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
