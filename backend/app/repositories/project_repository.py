from uuid import UUID

from sqlalchemy import select

from app.db.models import Project, Workflow
from app.repositories.base import Repository


class ProjectRepository(Repository[Project]):
    entity_type = Project

    async def list_for_user(self, user_id: UUID) -> list[Project]:
        return await self.list(select(Project).where(Project.user_id == user_id).order_by(Project.updated_at.desc()))

    async def get_for_user(self, project_id: UUID, user_id: UUID) -> Project | None:
        return await self.db.scalar(select(Project).where(Project.id == project_id, Project.user_id == user_id))

    async def get_workflow_for_user(self, workflow_id: UUID, user_id: UUID) -> Workflow | None:
        statement = select(Workflow).join(Project).where(Workflow.id == workflow_id, Project.user_id == user_id)
        return await self.db.scalar(statement)

    async def list_workflows(self, project_id: UUID) -> list[Workflow]:
        result = await self.db.scalars(
            select(Workflow).where(Workflow.project_id == project_id).order_by(Workflow.updated_at.desc())
        )
        return list(result)
