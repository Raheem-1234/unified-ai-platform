from fastapi import APIRouter

from app.api.deps import CurrentUser, DBSession
from app.schemas.usage import UsageSummary
from app.services.usage_service import UsageService

router = APIRouter(prefix="/usage", tags=["Usage"])


@router.get("", response_model=UsageSummary, summary="Get aggregate usage for the authenticated user")
async def get_usage(current_user: CurrentUser, db: DBSession) -> UsageSummary:
    return await UsageService(db).summary(current_user.id)
