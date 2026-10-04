from uuid import UUID

from fastapi import APIRouter, Response, status

from app.api.deps import CurrentUser, DBSession
from app.schemas.conversation import (
    ConversationCreate,
    ConversationListResponse,
    ConversationRead,
    ConversationUpdate,
    MessageCreate,
    MessageListResponse,
    MessageRead,
    UserModelHistoryListResponse,
    UserModelHistoryRead,
)
from app.services.conversation_service import ConversationService

router = APIRouter(prefix="/conversations", tags=["Conversations"])


@router.post("", response_model=ConversationRead, status_code=status.HTTP_201_CREATED, summary="Create a conversation")
async def create_conversation(
    payload: ConversationCreate, current_user: CurrentUser, db: DBSession
) -> ConversationRead:
    conversation = await ConversationService(db).create_conversation(current_user.id, payload)
    return ConversationRead.model_validate(conversation)


@router.get("", response_model=ConversationListResponse, summary="List the authenticated user's conversations")
async def list_conversations(current_user: CurrentUser, db: DBSession) -> ConversationListResponse:
    conversations = await ConversationService(db).list_conversations(current_user.id)
    items = [ConversationRead.model_validate(item) for item in conversations]
    return ConversationListResponse(items=items, total=len(items))


@router.get(
    "/model-history", response_model=UserModelHistoryListResponse, summary="List account-level model usage history"
)
async def list_model_history(current_user: CurrentUser, db: DBSession) -> UserModelHistoryListResponse:
    history = await ConversationService(db).model_history.list_history(current_user.id)
    items = [UserModelHistoryRead.model_validate(item) for item in history]
    return UserModelHistoryListResponse(items=items, total=len(items))


@router.get(
    "/{conversation_id}", response_model=ConversationRead, summary="Get one of the authenticated user's conversations"
)
async def get_conversation(conversation_id: UUID, current_user: CurrentUser, db: DBSession) -> ConversationRead:
    conversation = await ConversationService(db).get_conversation(conversation_id, current_user.id)
    return ConversationRead.model_validate(conversation)


@router.patch(
    "/{conversation_id}",
    response_model=ConversationRead,
    summary="Update one of the authenticated user's conversations",
)
async def update_conversation(
    conversation_id: UUID, payload: ConversationUpdate, current_user: CurrentUser, db: DBSession
) -> ConversationRead:
    conversation = await ConversationService(db).update_conversation(conversation_id, current_user.id, payload)
    return ConversationRead.model_validate(conversation)


@router.delete(
    "/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a conversation and its messages"
)
async def delete_conversation(conversation_id: UUID, current_user: CurrentUser, db: DBSession) -> Response:
    await ConversationService(db).delete_conversation(conversation_id, current_user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post(
    "/{conversation_id}/messages",
    response_model=MessageRead,
    status_code=status.HTTP_201_CREATED,
    summary="Add a message to an authenticated user's conversation",
)
async def create_message(
    conversation_id: UUID, payload: MessageCreate, current_user: CurrentUser, db: DBSession
) -> MessageRead:
    message = await ConversationService(db).create_message(conversation_id, current_user.id, payload)
    return MessageRead.model_validate(message)


@router.get(
    "/{conversation_id}/messages",
    response_model=MessageListResponse,
    summary="List messages in an authenticated user's conversation",
)
async def list_messages(conversation_id: UUID, current_user: CurrentUser, db: DBSession) -> MessageListResponse:
    messages = await ConversationService(db).list_messages(conversation_id, current_user.id)
    items = [MessageRead.model_validate(item) for item in messages]
    return MessageListResponse(items=items, total=len(items))
