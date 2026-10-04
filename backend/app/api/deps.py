from __future__ import annotations

from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import DomainError
from app.core.security import decode_access_token
from app.db.models import User
from app.db.session import get_db
from app.repositories.user_repository import UserRepository

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")
DBSession = Annotated[AsyncSession, Depends(get_db)]


async def get_current_user(db: DBSession, token: Annotated[str, Depends(oauth2_scheme)]) -> User:
    try:
        user_id = UUID(decode_access_token(token))
    except (ValueError, jwt.PyJWTError) as exc:
        raise DomainError("Could not validate credentials", status_code=401, code="invalid_token") from exc
    user = await UserRepository(db).get(user_id)
    if not user or not user.is_active:
        raise DomainError("Could not validate credentials", status_code=401, code="invalid_token")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
