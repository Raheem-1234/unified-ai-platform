from __future__ import annotations

from uuid import UUID

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError
from app.db.models import Project, Workflow
from app.repositories.project_repository import ProjectRepository
from app.schemas.project import ProjectCreate, ProjectUpdate
from app.schemas.workflow import WorkflowCreate, WorkflowUpdate
from app.utils.text import slugify


class ProjectService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.projects = ProjectRepository(db)

    async def list_projects(self, user_id: UUID) -> list[Project]:
        return await self.projects.list_for_user(user_id)

    async def get_project(self, project_id: UUID, user_id: UUID) -> Project:
        project = await self.projects.get_for_user(project_id, user_id)
        if not project:
            raise NotFoundError("Project")
        return project

    async def create_project(self, user_id: UUID, request: ProjectCreate) -> Project:
        project = Project(
            user_id=user_id,
            name=request.name.strip(),
            slug=request.slug or slugify(request.name),
            description=request.description,
        )
        self.db.add(project)
        try:
            await self.db.commit()
        except IntegrityError as exc:
            await self.db.rollback()
            raise ConflictError("A project with this slug already exists") from exc
        await self.db.refresh(project)
        return project

    async def update_project(self, project_id: UUID, user_id: UUID, request: ProjectUpdate) -> Project:
        project = await self.get_project(project_id, user_id)
        for field, value in request.model_dump(exclude_unset=True).items():
            setattr(project, field, value.strip() if isinstance(value, str) and field == "name" else value)
        try:
            await self.db.commit()
        except IntegrityError as exc:
            await self.db.rollback()
            raise ConflictError("A project with this slug already exists") from exc
        await self.db.refresh(project)
        return project

    async def delete_project(self, project_id: UUID, user_id: UUID) -> None:
        project = await self.get_project(project_id, user_id)
        await self.db.delete(project)
        await self.db.commit()

    async def create_workflow(self, project_id: UUID, user_id: UUID, request: WorkflowCreate) -> Workflow:
        await self.get_project(project_id, user_id)
        workflow = Workflow(project_id=project_id, **request.model_dump())
        self.db.add(workflow)
        await self.db.commit()
        await self.db.refresh(workflow)
        return workflow

    async def list_workflows(self, project_id: UUID, user_id: UUID) -> list[Workflow]:
        await self.get_project(project_id, user_id)
        return await self.projects.list_workflows(project_id)

    async def get_workflow(self, workflow_id: UUID, user_id: UUID) -> Workflow:
        workflow = await self.projects.get_workflow_for_user(workflow_id, user_id)
        if not workflow:
            raise NotFoundError("Workflow")
        return workflow

    async def update_workflow(self, workflow_id: UUID, user_id: UUID, request: WorkflowUpdate) -> Workflow:
        workflow = await self.get_workflow(workflow_id, user_id)
        for field, value in request.model_dump(exclude_unset=True).items():
            setattr(workflow, field, value)
        await self.db.commit()
        await self.db.refresh(workflow)
        return workflow

    async def delete_workflow(self, workflow_id: UUID, user_id: UUID) -> None:
        workflow = await self.get_workflow(workflow_id, user_id)
        await self.db.delete(workflow)
        await self.db.commit()
