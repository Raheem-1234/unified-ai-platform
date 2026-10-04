from __future__ import annotations

from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError
from app.db.models import Conversation, Message, UserModelHistory
from app.domain.enums import RuntimeType
from app.repositories.conversation_repository import ConversationRepository
from app.repositories.model_repository import ModelRepository
from app.repositories.runtime_repository import RuntimeRepository
from app.schemas.conversation import ConversationCreate, ConversationUpdate, MessageCreate


class ModelHistoryService:
    """Account-level model use only; it deliberately stores no machine or file-path data."""

    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.history = ConversationRepository(db)

    async def record_model_usage(
        self,
        *,
        user_id: UUID,
        model_id: UUID,
        runtime_type: RuntimeType | None,
        metadata: dict[str, Any] | None = None,
    ) -> UserModelHistory:
        now = datetime.now(UTC)
        record = await self.history.get_model_history(user_id, model_id)
        if record:
            record.usage_count += 1
            record.last_used_at = now
            record.last_runtime_type = runtime_type
            if metadata is not None:
                record.record_metadata = metadata
            await self.db.flush()
            return record
        record = UserModelHistory(
            user_id=user_id,
            model_id=model_id,
            last_used_at=now,
            usage_count=1,
            last_runtime_type=runtime_type,
            record_metadata=metadata,
        )
        self.db.add(record)
        await self.db.flush()
        return record

    async def list_history(self, user_id: UUID) -> list[UserModelHistory]:
        return await self.history.list_model_history(user_id)


class ConversationService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.conversations = ConversationRepository(db)
        self.models = ModelRepository(db)
        self.runtimes = RuntimeRepository(db)
        self.model_history = ModelHistoryService(db)

    async def create_conversation(self, user_id: UUID, request: ConversationCreate) -> Conversation:
        if request.model_id and not await self.models.get(request.model_id):
            raise NotFoundError("Model")
        conversation = Conversation(
            user_id=user_id,
            title=request.title.strip() if request.title else None,
            model_id=request.model_id,
            runtime_type=request.runtime_type,
            record_metadata=request.metadata,
        )
        self.db.add(conversation)
        await self.db.commit()
        await self.db.refresh(conversation)
        return conversation

    async def list_conversations(self, user_id: UUID) -> list[Conversation]:
        return await self.conversations.list_for_user(user_id)

    async def get_conversation(self, conversation_id: UUID, user_id: UUID) -> Conversation:
        conversation = await self.conversations.get_for_user(conversation_id, user_id)
        if not conversation:
            raise NotFoundError("Conversation")
        return conversation

    async def update_conversation(
        self, conversation_id: UUID, user_id: UUID, request: ConversationUpdate
    ) -> Conversation:
        conversation = await self.get_conversation(conversation_id, user_id)
        values = request.model_dump(exclude_unset=True)
        if "model_id" in values and values["model_id"] and not await self.models.get(values["model_id"]):
            raise NotFoundError("Model")
        for field, value in values.items():
            if field == "metadata":
                conversation.record_metadata = value
            elif field == "title" and isinstance(value, str):
                conversation.title = value.strip()
            else:
                setattr(conversation, field, value)
        await self.db.commit()
        await self.db.refresh(conversation)
        return conversation

    async def delete_conversation(self, conversation_id: UUID, user_id: UUID) -> None:
        conversation = await self.get_conversation(conversation_id, user_id)
        await self.db.delete(conversation)
        await self.db.commit()

    async def create_message(self, conversation_id: UUID, user_id: UUID, request: MessageCreate) -> Message:
        conversation = await self.get_conversation(conversation_id, user_id)
        if request.model_id and not await self.models.get(request.model_id):
            raise NotFoundError("Model")
        runtime_type: RuntimeType | None = None
        if request.runtime_id:
            runtime = await self.runtimes.get_for_user(request.runtime_id, user_id)
            if not runtime:
                raise NotFoundError("Runtime")
            runtime_type = runtime.type
        now = datetime.now(UTC)
        message = Message(
            conversation_id=conversation.id,
            role=request.role,
            content=request.content,
            model_id=request.model_id,
            runtime_id=request.runtime_id,
            runtime_type=runtime_type,
            record_metadata=request.metadata,
            created_at=now,
            updated_at=now,
        )
        self.db.add(message)
        if conversation.model_id is None and request.model_id:
            conversation.model_id = request.model_id
        if conversation.runtime_type is None and runtime_type:
            conversation.runtime_type = runtime_type
        conversation.updated_at = now
        if request.model_id:
            await self.model_history.record_model_usage(
                user_id=user_id,
                model_id=request.model_id,
                runtime_type=runtime_type or conversation.runtime_type,
                metadata={"source": "conversation_message"},
            )
        await self.db.commit()
        await self.db.refresh(message)
        return message

    async def list_messages(self, conversation_id: UUID, user_id: UUID) -> list[Message]:
        await self.get_conversation(conversation_id, user_id)
        return await self.conversations.list_messages(conversation_id)
