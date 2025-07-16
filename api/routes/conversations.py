"""
Conversation API routes for the Romantic Companion AI.

This module provides endpoints for managing conversations, sending messages,
and retrieving chat history.
"""

from fastapi import APIRouter, HTTPException, Depends, Query, BackgroundTasks
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any, List
import logging
from datetime import datetime
from enum import Enum
import uuid

from ...database.connection import get_database_manager
from ...auth.authentication import get_auth_manager
from ..dependencies import (
    get_current_user, get_current_active_user, get_verified_user,
    get_user_permissions, get_device_info
)
from ..exceptions import (
    ValidationException, NotFoundException, ConflictException,
    AuthorizationException, DatabaseException, BusinessLogicException
)
from ..websocket import websocket_manager

logger = logging.getLogger(__name__)

router = APIRouter()
security = HTTPBearer()


class MessageType(str, Enum):
    """Message types."""
    TEXT = "text"
    VOICE = "voice"
    IMAGE = "image"
    EMOJI = "emoji"
    SYSTEM = "system"


class ConversationStatus(str, Enum):
    """Conversation status."""
    ACTIVE = "active"
    PAUSED = "paused"
    ARCHIVED = "archived"
    DELETED = "deleted"


class MessageCreate(BaseModel):
    """Message creation request model."""
    content: str = Field(..., min_length=1, max_length=5000, description="Message content")
    message_type: MessageType = Field(MessageType.TEXT, description="Message type")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Additional message metadata")
    reply_to: Optional[str] = Field(None, description="Message ID being replied to")
    
    @validator('content')
    def validate_content(cls, v, values):
        message_type = values.get('message_type')
        if message_type == MessageType.TEXT and not v.strip():
            raise ValueError('Text message content cannot be empty')
        return v


class ConversationCreate(BaseModel):
    """Conversation creation request model."""
    title: Optional[str] = Field(None, max_length=200, description="Conversation title")
    description: Optional[str] = Field(None, max_length=1000, description="Conversation description")
    initial_message: Optional[MessageCreate] = Field(None, description="Initial message")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Conversation metadata")


class ConversationUpdate(BaseModel):
    """Conversation update request model."""
    title: Optional[str] = Field(None, max_length=200, description="Conversation title")
    description: Optional[str] = Field(None, max_length=1000, description="Conversation description")
    status: Optional[ConversationStatus] = Field(None, description="Conversation status")
    metadata: Optional[Dict[str, Any]] = Field(None, description="Conversation metadata")


class MessageResponse(BaseModel):
    """Message response model."""
    id: str = Field(..., description="Message ID")
    conversation_id: str = Field(..., description="Conversation ID")
    user_id: str = Field(..., description="User ID")
    content: str = Field(..., description="Message content")
    message_type: MessageType = Field(..., description="Message type")
    is_ai_response: bool = Field(..., description="Whether this is an AI response")
    metadata: Dict[str, Any] = Field(..., description="Message metadata")
    reply_to: Optional[str] = Field(None, description="Message ID being replied to")
    created_at: datetime = Field(..., description="Message creation time")
    updated_at: datetime = Field(..., description="Message update time")
    emotions: Optional[Dict[str, float]] = Field(None, description="Detected emotions")
    sentiment: Optional[float] = Field(None, description="Sentiment score")


class ConversationResponse(BaseModel):
    """Conversation response model."""
    id: str = Field(..., description="Conversation ID")
    user_id: str = Field(..., description="User ID")
    title: str = Field(..., description="Conversation title")
    description: Optional[str] = Field(None, description="Conversation description")
    status: ConversationStatus = Field(..., description="Conversation status")
    message_count: int = Field(..., description="Number of messages")
    last_message: Optional[MessageResponse] = Field(None, description="Last message")
    created_at: datetime = Field(..., description="Conversation creation time")
    updated_at: datetime = Field(..., description="Conversation update time")
    metadata: Dict[str, Any] = Field(..., description="Conversation metadata")


class ConversationSummary(BaseModel):
    """Conversation summary model."""
    id: str = Field(..., description="Conversation ID")
    title: str = Field(..., description="Conversation title")
    status: ConversationStatus = Field(..., description="Conversation status")
    message_count: int = Field(..., description="Number of messages")
    last_message_at: Optional[datetime] = Field(None, description="Last message time")
    created_at: datetime = Field(..., description="Conversation creation time")


class MessageSearchRequest(BaseModel):
    """Message search request model."""
    query: str = Field(..., min_length=1, max_length=200, description="Search query")
    conversation_id: Optional[str] = Field(None, description="Specific conversation ID")
    message_type: Optional[MessageType] = Field(None, description="Filter by message type")
    date_from: Optional[datetime] = Field(None, description="Start date filter")
    date_to: Optional[datetime] = Field(None, description="End date filter")
    limit: int = Field(20, ge=1, le=100, description="Results limit")
    offset: int = Field(0, ge=0, description="Results offset")


@router.post("/", response_model=ConversationResponse)
async def create_conversation(
    conversation_data: ConversationCreate,
    background_tasks: BackgroundTasks,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Create a new conversation.
    
    Creates a new conversation thread and optionally sends an initial message.
    """
    try:
        db_manager = get_database_manager()
        
        # Create conversation
        conversation_id = str(uuid.uuid4())
        
        conversation = db_manager.create_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"],
            title=conversation_data.title or "New Conversation",
            description=conversation_data.description,
            metadata=conversation_data.metadata or {}
        )
        
        # Send initial message if provided
        last_message = None
        if conversation_data.initial_message:
            message_id = str(uuid.uuid4())
            
            last_message = db_manager.create_message(
                message_id=message_id,
                conversation_id=conversation_id,
                user_id=current_user["id"],
                content=conversation_data.initial_message.content,
                message_type=conversation_data.initial_message.message_type,
                metadata=conversation_data.initial_message.metadata or {}
            )
            
            # Process AI response in background
            background_tasks.add_task(
                process_ai_response,
                conversation_id,
                message_id,
                current_user["id"]
            )
        
        logger.info(f"Conversation created: {conversation_id} for user {current_user['username']}")
        
        return ConversationResponse(
            id=conversation.id,
            user_id=conversation.user_id,
            title=conversation.title,
            description=conversation.description,
            status=ConversationStatus(conversation.status),
            message_count=1 if last_message else 0,
            last_message=MessageResponse(
                id=last_message.id,
                conversation_id=last_message.conversation_id,
                user_id=last_message.user_id,
                content=last_message.content,
                message_type=MessageType(last_message.message_type),
                is_ai_response=last_message.is_ai_response,
                metadata=last_message.metadata,
                reply_to=last_message.reply_to,
                created_at=last_message.created_at,
                updated_at=last_message.updated_at,
                emotions=last_message.emotions,
                sentiment=last_message.sentiment
            ) if last_message else None,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            metadata=conversation.metadata
        )
        
    except Exception as e:
        logger.error(f"Error creating conversation: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to create conversation"
        )


@router.get("/", response_model=List[ConversationSummary])
async def get_conversations(
    status: Optional[ConversationStatus] = Query(None, description="Filter by status"),
    limit: int = Query(20, ge=1, le=100, description="Results limit"),
    offset: int = Query(0, ge=0, description="Results offset"),
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get user's conversations.
    
    Returns a list of conversations for the current user with optional filtering.
    """
    try:
        db_manager = get_database_manager()
        
        # Get conversations
        conversations = db_manager.get_user_conversations(
            user_id=current_user["id"],
            status=status.value if status else None,
            limit=limit,
            offset=offset
        )
        
        return [
            ConversationSummary(
                id=conv.id,
                title=conv.title,
                status=ConversationStatus(conv.status),
                message_count=conv.message_count,
                last_message_at=conv.last_message_at,
                created_at=conv.created_at
            )
            for conv in conversations
        ]
        
    except Exception as e:
        logger.error(f"Error getting conversations: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve conversations"
        )


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get a specific conversation.
    
    Returns detailed information about a specific conversation.
    """
    try:
        db_manager = get_database_manager()
        
        # Get conversation
        conversation = db_manager.get_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"]
        )
        
        if not conversation:
            raise NotFoundException("Conversation not found")
        
        # Get last message
        last_message = db_manager.get_last_message(conversation_id)
        
        return ConversationResponse(
            id=conversation.id,
            user_id=conversation.user_id,
            title=conversation.title,
            description=conversation.description,
            status=ConversationStatus(conversation.status),
            message_count=conversation.message_count,
            last_message=MessageResponse(
                id=last_message.id,
                conversation_id=last_message.conversation_id,
                user_id=last_message.user_id,
                content=last_message.content,
                message_type=MessageType(last_message.message_type),
                is_ai_response=last_message.is_ai_response,
                metadata=last_message.metadata,
                reply_to=last_message.reply_to,
                created_at=last_message.created_at,
                updated_at=last_message.updated_at,
                emotions=last_message.emotions,
                sentiment=last_message.sentiment
            ) if last_message else None,
            created_at=conversation.created_at,
            updated_at=conversation.updated_at,
            metadata=conversation.metadata
        )
        
    except NotFoundException:
        raise
    except Exception as e:
        logger.error(f"Error getting conversation: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve conversation"
        )


@router.put("/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: str,
    conversation_update: ConversationUpdate,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Update a conversation.
    
    Updates conversation details such as title, description, or status.
    """
    try:
        db_manager = get_database_manager()
        
        # Verify conversation ownership
        conversation = db_manager.get_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"]
        )
        
        if not conversation:
            raise NotFoundException("Conversation not found")
        
        # Update conversation
        update_data = conversation_update.dict(exclude_unset=True)
        
        updated_conversation = db_manager.update_conversation(
            conversation_id=conversation_id,
            update_data=update_data
        )
        
        logger.info(f"Conversation updated: {conversation_id}")
        
        # Get last message
        last_message = db_manager.get_last_message(conversation_id)
        
        return ConversationResponse(
            id=updated_conversation.id,
            user_id=updated_conversation.user_id,
            title=updated_conversation.title,
            description=updated_conversation.description,
            status=ConversationStatus(updated_conversation.status),
            message_count=updated_conversation.message_count,
            last_message=MessageResponse(
                id=last_message.id,
                conversation_id=last_message.conversation_id,
                user_id=last_message.user_id,
                content=last_message.content,
                message_type=MessageType(last_message.message_type),
                is_ai_response=last_message.is_ai_response,
                metadata=last_message.metadata,
                reply_to=last_message.reply_to,
                created_at=last_message.created_at,
                updated_at=last_message.updated_at,
                emotions=last_message.emotions,
                sentiment=last_message.sentiment
            ) if last_message else None,
            created_at=updated_conversation.created_at,
            updated_at=updated_conversation.updated_at,
            metadata=updated_conversation.metadata
        )
        
    except NotFoundException:
        raise
    except Exception as e:
        logger.error(f"Error updating conversation: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to update conversation"
        )


@router.delete("/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Delete a conversation.
    
    Permanently deletes a conversation and all its messages.
    """
    try:
        db_manager = get_database_manager()
        
        # Verify conversation ownership
        conversation = db_manager.get_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"]
        )
        
        if not conversation:
            raise NotFoundException("Conversation not found")
        
        # Delete conversation
        success = db_manager.delete_conversation(conversation_id)
        
        if not success:
            raise DatabaseException("Failed to delete conversation")
        
        logger.info(f"Conversation deleted: {conversation_id}")
        
        return {
            "success": True,
            "message": "Conversation deleted successfully"
        }
        
    except NotFoundException:
        raise
    except DatabaseException:
        raise
    except Exception as e:
        logger.error(f"Error deleting conversation: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to delete conversation"
        )


@router.post("/{conversation_id}/messages", response_model=MessageResponse)
async def send_message(
    conversation_id: str,
    message_data: MessageCreate,
    background_tasks: BackgroundTasks,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Send a message in a conversation.
    
    Sends a message to the AI companion and triggers an AI response.
    """
    try:
        db_manager = get_database_manager()
        
        # Verify conversation ownership
        conversation = db_manager.get_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"]
        )
        
        if not conversation:
            raise NotFoundException("Conversation not found")
        
        if conversation.status != ConversationStatus.ACTIVE.value:
            raise BusinessLogicException("Cannot send message to inactive conversation")
        
        # Create message
        message_id = str(uuid.uuid4())
        
        message = db_manager.create_message(
            message_id=message_id,
            conversation_id=conversation_id,
            user_id=current_user["id"],
            content=message_data.content,
            message_type=message_data.message_type,
            metadata=message_data.metadata or {},
            reply_to=message_data.reply_to
        )
        
        # Send real-time notification
        await websocket_manager.send_to_user(
            user_id=current_user["id"],
            message={
                "type": "message_sent",
                "data": {
                    "conversation_id": conversation_id,
                    "message_id": message_id,
                    "content": message_data.content,
                    "timestamp": message.created_at.isoformat()
                }
            }
        )
        
        # Process AI response in background
        background_tasks.add_task(
            process_ai_response,
            conversation_id,
            message_id,
            current_user["id"]
        )
        
        logger.info(f"Message sent: {message_id} in conversation {conversation_id}")
        
        return MessageResponse(
            id=message.id,
            conversation_id=message.conversation_id,
            user_id=message.user_id,
            content=message.content,
            message_type=MessageType(message.message_type),
            is_ai_response=message.is_ai_response,
            metadata=message.metadata,
            reply_to=message.reply_to,
            created_at=message.created_at,
            updated_at=message.updated_at,
            emotions=message.emotions,
            sentiment=message.sentiment
        )
        
    except (NotFoundException, BusinessLogicException):
        raise
    except Exception as e:
        logger.error(f"Error sending message: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to send message"
        )


@router.get("/{conversation_id}/messages", response_model=List[MessageResponse])
async def get_messages(
    conversation_id: str,
    limit: int = Query(50, ge=1, le=100, description="Results limit"),
    offset: int = Query(0, ge=0, description="Results offset"),
    message_type: Optional[MessageType] = Query(None, description="Filter by message type"),
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get messages in a conversation.
    
    Returns messages in a conversation with optional filtering and pagination.
    """
    try:
        db_manager = get_database_manager()
        
        # Verify conversation ownership
        conversation = db_manager.get_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"]
        )
        
        if not conversation:
            raise NotFoundException("Conversation not found")
        
        # Get messages
        messages = db_manager.get_conversation_messages(
            conversation_id=conversation_id,
            limit=limit,
            offset=offset,
            message_type=message_type.value if message_type else None
        )
        
        return [
            MessageResponse(
                id=msg.id,
                conversation_id=msg.conversation_id,
                user_id=msg.user_id,
                content=msg.content,
                message_type=MessageType(msg.message_type),
                is_ai_response=msg.is_ai_response,
                metadata=msg.metadata,
                reply_to=msg.reply_to,
                created_at=msg.created_at,
                updated_at=msg.updated_at,
                emotions=msg.emotions,
                sentiment=msg.sentiment
            )
            for msg in messages
        ]
        
    except NotFoundException:
        raise
    except Exception as e:
        logger.error(f"Error getting messages: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve messages"
        )


@router.get("/{conversation_id}/messages/{message_id}", response_model=MessageResponse)
async def get_message(
    conversation_id: str,
    message_id: str,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get a specific message.
    
    Returns details of a specific message in a conversation.
    """
    try:
        db_manager = get_database_manager()
        
        # Verify conversation ownership
        conversation = db_manager.get_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"]
        )
        
        if not conversation:
            raise NotFoundException("Conversation not found")
        
        # Get message
        message = db_manager.get_message(
            message_id=message_id,
            conversation_id=conversation_id
        )
        
        if not message:
            raise NotFoundException("Message not found")
        
        return MessageResponse(
            id=message.id,
            conversation_id=message.conversation_id,
            user_id=message.user_id,
            content=message.content,
            message_type=MessageType(message.message_type),
            is_ai_response=message.is_ai_response,
            metadata=message.metadata,
            reply_to=message.reply_to,
            created_at=message.created_at,
            updated_at=message.updated_at,
            emotions=message.emotions,
            sentiment=message.sentiment
        )
        
    except NotFoundException:
        raise
    except Exception as e:
        logger.error(f"Error getting message: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve message"
        )


@router.delete("/{conversation_id}/messages/{message_id}")
async def delete_message(
    conversation_id: str,
    message_id: str,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Delete a message.
    
    Deletes a specific message from a conversation.
    """
    try:
        db_manager = get_database_manager()
        
        # Verify conversation ownership
        conversation = db_manager.get_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"]
        )
        
        if not conversation:
            raise NotFoundException("Conversation not found")
        
        # Get message to verify ownership
        message = db_manager.get_message(
            message_id=message_id,
            conversation_id=conversation_id
        )
        
        if not message:
            raise NotFoundException("Message not found")
        
        if message.user_id != current_user["id"]:
            raise AuthorizationException("Cannot delete message from another user")
        
        # Delete message
        success = db_manager.delete_message(message_id)
        
        if not success:
            raise DatabaseException("Failed to delete message")
        
        logger.info(f"Message deleted: {message_id}")
        
        return {
            "success": True,
            "message": "Message deleted successfully"
        }
        
    except (NotFoundException, AuthorizationException, DatabaseException):
        raise
    except Exception as e:
        logger.error(f"Error deleting message: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to delete message"
        )


@router.post("/search", response_model=List[MessageResponse])
async def search_messages(
    search_request: MessageSearchRequest,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Search messages.
    
    Searches for messages across conversations based on content and filters.
    """
    try:
        db_manager = get_database_manager()
        
        # Search messages
        messages = db_manager.search_messages(
            user_id=current_user["id"],
            query=search_request.query,
            conversation_id=search_request.conversation_id,
            message_type=search_request.message_type.value if search_request.message_type else None,
            date_from=search_request.date_from,
            date_to=search_request.date_to,
            limit=search_request.limit,
            offset=search_request.offset
        )
        
        return [
            MessageResponse(
                id=msg.id,
                conversation_id=msg.conversation_id,
                user_id=msg.user_id,
                content=msg.content,
                message_type=MessageType(msg.message_type),
                is_ai_response=msg.is_ai_response,
                metadata=msg.metadata,
                reply_to=msg.reply_to,
                created_at=msg.created_at,
                updated_at=msg.updated_at,
                emotions=msg.emotions,
                sentiment=msg.sentiment
            )
            for msg in messages
        ]
        
    except Exception as e:
        logger.error(f"Error searching messages: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to search messages"
        )


@router.get("/{conversation_id}/export")
async def export_conversation(
    conversation_id: str,
    format: str = Query("json", description="Export format (json, txt)"),
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Export conversation.
    
    Exports a conversation and all its messages in the specified format.
    """
    try:
        db_manager = get_database_manager()
        
        # Verify conversation ownership
        conversation = db_manager.get_conversation(
            conversation_id=conversation_id,
            user_id=current_user["id"]
        )
        
        if not conversation:
            raise NotFoundException("Conversation not found")
        
        # Get all messages
        messages = db_manager.get_conversation_messages(
            conversation_id=conversation_id,
            limit=10000  # Get all messages
        )
        
        if format.lower() == "json":
            return {
                "success": True,
                "conversation": {
                    "id": conversation.id,
                    "title": conversation.title,
                    "created_at": conversation.created_at.isoformat(),
                    "messages": [
                        {
                            "id": msg.id,
                            "content": msg.content,
                            "message_type": msg.message_type,
                            "is_ai_response": msg.is_ai_response,
                            "created_at": msg.created_at.isoformat(),
                            "emotions": msg.emotions,
                            "sentiment": msg.sentiment
                        }
                        for msg in messages
                    ]
                },
                "exported_at": datetime.utcnow().isoformat()
            }
        elif format.lower() == "txt":
            # Create text export
            text_content = f"Conversation: {conversation.title}\n"
            text_content += f"Created: {conversation.created_at.isoformat()}\n"
            text_content += "-" * 50 + "\n\n"
            
            for msg in messages:
                speaker = "AI" if msg.is_ai_response else "You"
                text_content += f"[{msg.created_at.isoformat()}] {speaker}: {msg.content}\n\n"
            
            return {
                "success": True,
                "content": text_content,
                "format": "txt",
                "exported_at": datetime.utcnow().isoformat()
            }
        else:
            raise ValidationException("Unsupported export format")
        
    except (NotFoundException, ValidationException):
        raise
    except Exception as e:
        logger.error(f"Error exporting conversation: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to export conversation"
        )


async def process_ai_response(conversation_id: str, user_message_id: str, user_id: str):
    """
    Process AI response to a user message.
    
    This is a background task that generates an AI response and sends it
    to the user via WebSocket.
    """
    try:
        db_manager = get_database_manager()
        
        # Get user message
        user_message = db_manager.get_message(user_message_id, conversation_id)
        if not user_message:
            logger.error(f"User message not found: {user_message_id}")
            return
        
        # Get conversation context
        conversation = db_manager.get_conversation(conversation_id, user_id)
        if not conversation:
            logger.error(f"Conversation not found: {conversation_id}")
            return
        
        # TODO: Implement actual AI processing
        # For now, generate a simple response
        
        ai_response_content = f"I understand your message: '{user_message.content}'. Let me respond with care and affection."
        
        # Create AI response message
        ai_message_id = str(uuid.uuid4())
        
        ai_message = db_manager.create_message(
            message_id=ai_message_id,
            conversation_id=conversation_id,
            user_id=user_id,
            content=ai_response_content,
            message_type=MessageType.TEXT,
            is_ai_response=True,
            metadata={
                "reply_to": user_message_id,
                "processing_time": "1.2s",
                "model_version": "v1.0"
            }
        )
        
        # Send real-time notification
        await websocket_manager.send_to_user(
            user_id=user_id,
            message={
                "type": "ai_response",
                "data": {
                    "conversation_id": conversation_id,
                    "message_id": ai_message_id,
                    "content": ai_response_content,
                    "timestamp": ai_message.created_at.isoformat()
                }
            }
        )
        
        logger.info(f"AI response generated: {ai_message_id}")
        
    except Exception as e:
        logger.error(f"Error processing AI response: {e}")
        
        # Send error notification
        await websocket_manager.send_to_user(
            user_id=user_id,
            message={
                "type": "ai_response_error",
                "data": {
                    "conversation_id": conversation_id,
                    "error": "Failed to generate AI response",
                    "timestamp": datetime.utcnow().isoformat()
                }
            }
        )