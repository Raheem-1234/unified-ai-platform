from uuid import UUID

from fastapi import APIRouter, Response, status

from app.api.deps import CurrentUser, DBSession
from app.schemas.project import ProjectCreate, ProjectRead, ProjectUpdate
from app.services.project_service import ProjectService

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.get("", response_model=list[ProjectRead], summary="List the current user's projects")
async def list_projects(current_user: CurrentUser, db: DBSession) -> list[ProjectRead]:
    return [ProjectRead.model_validate(item) for item in await ProjectService(db).list_projects(current_user.id)]


@router.post("", response_model=ProjectRead, status_code=status.HTTP_201_CREATED, summary="Create a project")
async def create_project(payload: ProjectCreate, current_user: CurrentUser, db: DBSession) -> ProjectRead:
    return ProjectRead.model_validate(await ProjectService(db).create_project(current_user.id, payload))


@router.get("/{project_id}", response_model=ProjectRead, summary="Get a project")
async def get_project(project_id: UUID, current_user: CurrentUser, db: DBSession) -> ProjectRead:
    return ProjectRead.model_validate(await ProjectService(db).get_project(project_id, current_user.id))


@router.patch("/{project_id}", response_model=ProjectRead, summary="Update a project")
async def update_project(
    project_id: UUID, payload: ProjectUpdate, current_user: CurrentUser, db: DBSession
) -> ProjectRead:
    return ProjectRead.model_validate(await ProjectService(db).update_project(project_id, current_user.id, payload))


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a project")
async def delete_project(project_id: UUID, current_user: CurrentUser, db: DBSession) -> Response:
    await ProjectService(db).delete_project(project_id, current_user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
