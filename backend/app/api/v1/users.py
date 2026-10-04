from fastapi import APIRouter

from app.api.deps import CurrentUser
from app.schemas.user import UserRead

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserRead, summary="Get the authenticated user profile")
async def me(current_user: CurrentUser) -> UserRead:
    return UserRead.model_validate(current_user)
