"""
Unit tests for conversation API routes
"""

import pytest
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone
from fastapi import status
from fastapi.testclient import TestClient
import json

from api.routes.conversations import router
from api.exceptions import NotFoundError, ValidationError, AuthorizationError


@pytest.mark.unit
class TestConversationRoutes:
    """Test conversation endpoints."""

    def test_create_conversation_success(self, authenticated_client: TestClient):
        """Test successful conversation creation."""
        conversation_data = {
            "title": "New Conversation",
            "initial_message": "Hello, how are you today?"
        }

        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "conv_123",
                "user_id": "test_user_id",
                "title": "New Conversation",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            })
            
            with patch('api.routes.conversations.ResponseGenerator') as mock_generator:
                mock_generator.return_value.generate_response = AsyncMock(return_value={
                    "content": "Hello! I'm doing wonderfully. How are you feeling today?",
                    "emotion": "joy",
                    "affinity_change": 2.0
                })
                
                response = authenticated_client.post(
                    "/api/conversations",
                    json=conversation_data
                )
                
                assert response.status_code == status.HTTP_201_CREATED
                data = response.json()
                assert "id" in data
                assert data["title"] == conversation_data["title"]
                assert "messages" in data
                assert len(data["messages"]) == 2  # User message + AI response

    def test_list_conversations_success(self, authenticated_client: TestClient):
        """Test listing user conversations."""
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {
                    "id": "conv_1",
                    "title": "Morning Chat",
                    "created_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                    "message_count": 10,
                    "last_message": "Have a great day!"
                },
                {
                    "id": "conv_2",
                    "title": "Evening Discussion",
                    "created_at": datetime.now(timezone.utc),
                    "updated_at": datetime.now(timezone.utc),
                    "message_count": 15,
                    "last_message": "Good night!"
                }
            ])
            
            response = authenticated_client.get("/api/conversations")
            
            assert response.status_code == status.HTTP_200_OK
            data = response.json()
            assert len(data) == 2
            assert data[0]["title"] == "Morning Chat"
            assert data[1]["title"] == "Evening Discussion"

    def test_list_conversations_with_pagination(self, authenticated_client: TestClient):
        """Test conversation listing with pagination."""
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {"id": f"conv_{i}", "title": f"Conversation {i}"}
                for i in range(10)
            ])
            mock_db.return_value.fetch_one = AsyncMock(return_value={"total": 50})
            
            response = authenticated_client.get("/api/conversations?page=1&limit=10")
            
            assert response.status_code == status.HTTP_200_OK
            data = response.json()
            assert "items" in data
            assert "total" in data
            assert "page" in data
            assert "pages" in data
            assert len(data["items"]) == 10
            assert data["total"] == 50

    def test_get_conversation_success(self, authenticated_client: TestClient):
        """Test getting a specific conversation."""
        conversation_id = "conv_123"
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user_id",
                "title": "Test Conversation",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            })
            
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {
                    "id": "msg_1",
                    "role": "user",
                    "content": "Hello!",
                    "timestamp": datetime.now(timezone.utc)
                },
                {
                    "id": "msg_2",
                    "role": "assistant",
                    "content": "Hi there! How can I help you?",
                    "timestamp": datetime.now(timezone.utc),
                    "metadata": {"emotion": "joy"}
                }
            ])
            
            response = authenticated_client.get(f"/api/conversations/{conversation_id}")
            
            assert response.status_code == status.HTTP_200_OK
            data = response.json()
            assert data["id"] == conversation_id
            assert len(data["messages"]) == 2

    def test_get_conversation_not_found(self, authenticated_client: TestClient):
        """Test getting non-existent conversation."""
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value=None)
            
            response = authenticated_client.get("/api/conversations/nonexistent_id")
            
            assert response.status_code == status.HTTP_404_NOT_FOUND
            assert "not found" in response.json()["detail"]

    def test_get_conversation_unauthorized(self, authenticated_client: TestClient):
        """Test accessing conversation belonging to another user."""
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "conv_123",
                "user_id": "other_user_id",  # Different user
                "title": "Private Conversation"
            })
            
            response = authenticated_client.get("/api/conversations/conv_123")
            
            assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_update_conversation_title(self, authenticated_client: TestClient):
        """Test updating conversation title."""
        conversation_id = "conv_123"
        update_data = {"title": "Updated Title"}
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user_id",
                "title": "Old Title"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            response = authenticated_client.put(
                f"/api/conversations/{conversation_id}",
                json=update_data
            )
            
            assert response.status_code == status.HTTP_200_OK
            assert response.json()["title"] == update_data["title"]

    def test_delete_conversation_success(self, authenticated_client: TestClient):
        """Test deleting a conversation."""
        conversation_id = "conv_123"
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user_id"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            response = authenticated_client.delete(f"/api/conversations/{conversation_id}")
            
            assert response.status_code == status.HTTP_204_NO_CONTENT

    def test_send_message_success(self, authenticated_client: TestClient):
        """Test sending a message in conversation."""
        conversation_id = "conv_123"
        message_data = {
            "content": "What's your favorite book?",
            "metadata": {"context": "casual_conversation"}
        }
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            # Mock conversation exists check
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user_id"
            })
            
            # Mock message insertion
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            with patch('api.routes.conversations.UserContext') as mock_context:
                mock_context.load = AsyncMock(return_value=Mock())
                
                with patch('api.routes.conversations.ResponseGenerator') as mock_generator:
                    mock_generator.return_value.generate_response = AsyncMock(return_value={
                        "content": "I really enjoy 'The Name of the Wind' by Patrick Rothfuss!",
                        "emotion": "enthusiasm",
                        "affinity_change": 1.5,
                        "memories_accessed": ["book_preferences"]
                    })
                    
                    response = authenticated_client.post(
                        f"/api/conversations/{conversation_id}/messages",
                        json=message_data
                    )
                    
                    assert response.status_code == status.HTTP_201_CREATED
                    data = response.json()
                    assert data["user_message"]["content"] == message_data["content"]
                    assert "assistant_message" in data
                    assert data["assistant_message"]["role"] == "assistant"

    def test_send_message_empty_content(self, authenticated_client: TestClient):
        """Test sending empty message."""
        conversation_id = "conv_123"
        message_data = {"content": ""}
        
        response = authenticated_client.post(
            f"/api/conversations/{conversation_id}/messages",
            json=message_data
        )
        
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY

    def test_send_message_too_long(self, authenticated_client: TestClient):
        """Test sending message exceeding length limit."""
        conversation_id = "conv_123"
        message_data = {"content": "x" * 5000}  # Exceeds typical limit
        
        response = authenticated_client.post(
            f"/api/conversations/{conversation_id}/messages",
            json=message_data
        )
        
        assert response.status_code == status.HTTP_422_UNPROCESSABLE_ENTITY
        assert "too long" in response.json()["detail"].lower()

    def test_get_conversation_messages(self, authenticated_client: TestClient):
        """Test retrieving conversation messages."""
        conversation_id = "conv_123"
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user_id"
            })
            
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {
                    "id": "msg_1",
                    "role": "user",
                    "content": "Hello!",
                    "timestamp": datetime.now(timezone.utc),
                    "metadata": {}
                },
                {
                    "id": "msg_2",
                    "role": "assistant",
                    "content": "Hi there!",
                    "timestamp": datetime.now(timezone.utc),
                    "metadata": {"emotion": "joy", "affinity_change": 1.0}
                }
            ])
            
            response = authenticated_client.get(
                f"/api/conversations/{conversation_id}/messages"
            )
            
            assert response.status_code == status.HTTP_200_OK
            messages = response.json()
            assert len(messages) == 2
            assert messages[0]["role"] == "user"
            assert messages[1]["role"] == "assistant"

    def test_get_messages_with_pagination(self, authenticated_client: TestClient):
        """Test message pagination."""
        conversation_id = "conv_123"
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user_id"
            })
            
            # Mock 20 messages for pagination
            mock_messages = [
                {
                    "id": f"msg_{i}",
                    "role": "user" if i % 2 == 0 else "assistant",
                    "content": f"Message {i}",
                    "timestamp": datetime.now(timezone.utc)
                }
                for i in range(20)
            ]
            
            mock_db.return_value.fetch_all = AsyncMock(return_value=mock_messages[:10])
            mock_db.return_value.fetch_one = AsyncMock(return_value={"total": 20})
            
            response = authenticated_client.get(
                f"/api/conversations/{conversation_id}/messages?page=1&limit=10"
            )
            
            assert response.status_code == status.HTTP_200_OK
            data = response.json()
            assert len(data["items"]) == 10
            assert data["total"] == 20
            assert data["pages"] == 2

    def test_conversation_search(self, authenticated_client: TestClient):
        """Test searching conversations."""
        search_query = "book recommendations"
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {
                    "id": "conv_1",
                    "title": "Book Discussion",
                    "snippet": "...great book recommendations...",
                    "relevance_score": 0.95
                },
                {
                    "id": "conv_2",
                    "title": "Reading List",
                    "snippet": "...my favorite books...",
                    "relevance_score": 0.80
                }
            ])
            
            response = authenticated_client.get(
                f"/api/conversations/search?q={search_query}"
            )
            
            assert response.status_code == status.HTTP_200_OK
            results = response.json()
            assert len(results) == 2
            assert results[0]["relevance_score"] > results[1]["relevance_score"]

    def test_export_conversation(self, authenticated_client: TestClient):
        """Test exporting conversation data."""
        conversation_id = "conv_123"
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user_id",
                "title": "Export Test"
            })
            
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {
                    "role": "user",
                    "content": "Test message",
                    "timestamp": datetime.now(timezone.utc)
                }
            ])
            
            response = authenticated_client.get(
                f"/api/conversations/{conversation_id}/export?format=json"
            )
            
            assert response.status_code == status.HTTP_200_OK
            assert response.headers["content-type"] == "application/json"
            data = response.json()
            assert "conversation" in data
            assert "messages" in data

    def test_conversation_analytics(self, authenticated_client: TestClient):
        """Test getting conversation analytics."""
        conversation_id = "conv_123"
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user_id"
            })
            
            with patch('api.routes.conversations.AnalyticsEngine') as mock_analytics:
                mock_analytics.return_value.analyze_conversation = AsyncMock(return_value={
                    "emotion_summary": {
                        "joy": 45,
                        "curiosity": 30,
                        "contentment": 25
                    },
                    "affinity_progression": [75, 77, 80, 82],
                    "topic_distribution": {
                        "personal": 40,
                        "interests": 35,
                        "philosophy": 25
                    },
                    "conversation_quality": 8.5
                })
                
                response = authenticated_client.get(
                    f"/api/conversations/{conversation_id}/analytics"
                )
                
                assert response.status_code == status.HTTP_200_OK
                data = response.json()
                assert "emotion_summary" in data
                assert "affinity_progression" in data
                assert data["conversation_quality"] == 8.5