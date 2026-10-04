from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, DomainError
from app.core.security import create_access_token, hash_password, verify_password
from app.db.models import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse


class AuthService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.users = UserRepository(db)

    async def register(self, request: RegisterRequest) -> TokenResponse:
        if await self.users.get_by_email(str(request.email)):
            raise ConflictError("An account with this email already exists")
        user = await self.users.add(
            User(
                email=str(request.email).lower(),
                name=request.name.strip(),
                password_hash=hash_password(request.password),
            )
        )
        await self.db.commit()
        return self._token_response(user)

    async def login(self, request: LoginRequest) -> TokenResponse:
        user = await self.users.get_by_email(str(request.email))
        if not user or not verify_password(request.password, user.password_hash):
            raise DomainError("Incorrect email or password", status_code=401, code="invalid_credentials")
        if not user.is_active:
            raise DomainError("This account is inactive", status_code=403, code="inactive_account")
        return self._token_response(user)

    @staticmethod
    def _token_response(user: User) -> TokenResponse:
        token, expires_at = create_access_token(str(user.id))
        return TokenResponse(access_token=token, expires_at=expires_at, user=user)
