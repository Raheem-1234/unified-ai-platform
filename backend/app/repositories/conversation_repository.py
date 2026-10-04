from __future__ import annotations

from uuid import UUID

from sqlalchemy import select

from app.db.models import Conversation, Message, UserModelHistory
from app.repositories.base import Repository


class ConversationRepository(Repository[Conversation]):
    entity_type = Conversation

    async def list_for_user(self, user_id: UUID) -> list[Conversation]:
        statement = select(Conversation).where(Conversation.user_id == user_id).order_by(Conversation.updated_at.desc())
        return await self.list(statement)

    async def get_for_user(self, conversation_id: UUID, user_id: UUID) -> Conversation | None:
        statement = select(Conversation).where(Conversation.id == conversation_id, Conversation.user_id == user_id)
        return await self.db.scalar(statement)

    async def list_messages(self, conversation_id: UUID) -> list[Message]:
        statement = select(Message).where(Message.conversation_id == conversation_id).order_by(Message.created_at.asc())
        result = await self.db.scalars(statement)
        return list(result)

    async def get_model_history(self, user_id: UUID, model_id: UUID) -> UserModelHistory | None:
        statement = select(UserModelHistory).where(
            UserModelHistory.user_id == user_id, UserModelHistory.model_id == model_id
        )
        return await self.db.scalar(statement)

    async def list_model_history(self, user_id: UUID) -> list[UserModelHistory]:
        statement = (
            select(UserModelHistory)
            .where(UserModelHistory.user_id == user_id)
            .order_by(UserModelHistory.last_used_at.desc())
        )
        result = await self.db.scalars(statement)
        return list(result)
