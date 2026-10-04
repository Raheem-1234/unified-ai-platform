from sqlalchemy import select

from app.db.models import User
from app.repositories.base import Repository


class UserRepository(Repository[User]):
    entity_type = User

    async def get_by_email(self, email: str) -> User | None:
        return await self.db.scalar(select(User).where(User.email == email.lower()))
