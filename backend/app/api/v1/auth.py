from fastapi import APIRouter, status

from app.api.deps import CurrentUser, DBSession
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse
from app.schemas.user import UserRead
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED, summary="Register a user")
async def register(payload: RegisterRequest, db: DBSession) -> TokenResponse:
    return await AuthService(db).register(payload)


@router.post("/login", response_model=TokenResponse, summary="Log in and receive a JWT")
async def login(payload: LoginRequest, db: DBSession) -> TokenResponse:
    return await AuthService(db).login(payload)


@router.get("/me", response_model=UserRead, summary="Get the authenticated user")
async def me(current_user: CurrentUser) -> UserRead:
    return UserRead.model_validate(current_user)
