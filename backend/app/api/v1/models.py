from uuid import UUID

from fastapi import APIRouter

from app.api.deps import DBSession
from app.domain.enums import ModelCategory
from app.schemas.model import ModelRead
from app.services.model_service import ModelService

router = APIRouter(prefix="/models", tags=["Models"])


@router.get("", response_model=list[ModelRead], summary="List active models")
async def list_models(db: DBSession, category: ModelCategory | None = None) -> list[ModelRead]:
    return [ModelRead.model_validate(model) for model in await ModelService(db).list_models(category)]


@router.get("/{model_id}", response_model=ModelRead, summary="Get a model by ID")
async def get_model(model_id: UUID, db: DBSession) -> ModelRead:
    return ModelRead.model_validate(await ModelService(db).get_model(model_id))
