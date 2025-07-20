"""
Integration tests for API endpoints and services
"""

import pytest
import asyncio
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import json

from fastapi.testclient import TestClient
from api.main import app


@pytest.mark.integration
class TestAPIIntegration:
    """Test integration between API endpoints and core services."""

    @pytest.fixture
    def client(self):
        """FastAPI test client."""
        return TestClient(app)

    @pytest.fixture
    def authenticated_headers(self, client):
        """Get authentication headers for requests."""
        # Register and login test user
        user_data = {
            "email": "integration@test.com",
            "username": "integrationuser",
            "password": "TestPassword123!",
            "confirm_password": "TestPassword123!"
        }
        
        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value=None)  # User doesn't exist
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            # Register user
            register_response = client.post("/api/auth/register", json=user_data)
            assert register_response.status_code == 201
            
            # Login user
            with patch('api.routes.auth.AuthenticationManager') as mock_auth:
                mock_auth.return_value.verify_password = Mock(return_value=True)
                mock_auth.return_value.create_access_token = Mock(return_value="test_token")
                mock_auth.return_value.create_refresh_token = Mock(return_value="refresh_token")
                
                mock_db.return_value.fetch_one = AsyncMock(return_value={
                    "id": "test_user_id",
                    "email": user_data["email"],
                    "password_hash": "hashed_password",
                    "is_active": True
                })
                
                login_response = client.post("/api/auth/login", json={
                    "email": user_data["email"],
                    "password": user_data["password"]
                })
                
                assert login_response.status_code == 200
                token = login_response.json()["access_token"]
                
                return {"Authorization": f"Bearer {token}"}

    def test_complete_conversation_workflow(self, client, authenticated_headers):
        """Test complete conversation creation and interaction workflow."""
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
             patch('api.routes.conversations.ResponseGenerator') as mock_gen, \
             patch('api.routes.conversations.UserContext') as mock_context, \
             patch('api.routes.conversations.AffinityEngine') as mock_affinity, \
             patch('api.routes.conversations.EmotionProcessor') as mock_emotion:
            
            # Mock database operations
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "conv_123",
                "user_id": "test_user_id",
                "title": "Integration Test Chat",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            })
            mock_db.return_value.fetch_all = AsyncMock(return_value=[])
            
            # Mock core services
            mock_context.load = AsyncMock(return_value=Mock())
            mock_gen.return_value.generate_response = AsyncMock(return_value={
                "content": "Hello! I'm excited to chat with you.",
                "emotion": "joy",
                "affinity_change": 2.0,
                "context_used": ["greeting", "enthusiasm"]
            })
            mock_affinity.return_value.calculate_affinity_change = Mock(return_value=Mock())
            mock_emotion.return_value.detect_emotion = Mock(return_value={
                "primary": "joy",
                "confidence": 0.85
            })
            
            # 1. Create conversation
            create_response = client.post(
                "/api/conversations",
                json={
                    "title": "Integration Test Chat",
                    "initial_message": "Hello there!"
                },
                headers=authenticated_headers
            )
            
            assert create_response.status_code == 201
            conversation_data = create_response.json()
            conversation_id = conversation_data["id"]
            
            # 2. Send multiple messages
            messages = [
                "How are you feeling today?",
                "Tell me about your favorite hobby",
                "I really enjoy our conversations"
            ]
            
            for message_content in messages:
                mock_db.return_value.fetch_one = AsyncMock(return_value={
                    "id": conversation_id,
                    "user_id": "test_user_id"
                })
                
                message_response = client.post(
                    f"/api/conversations/{conversation_id}/messages",
                    json={"content": message_content},
                    headers=authenticated_headers
                )
                
                assert message_response.status_code == 201
                message_data = message_response.json()
                
                # Verify both user and assistant messages are created
                assert "user_message" in message_data
                assert "assistant_message" in message_data
                assert message_data["user_message"]["content"] == message_content
            
            # 3. Get conversation with messages
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {
                    "id": "msg_1",
                    "role": "user",
                    "content": messages[0],
                    "timestamp": datetime.now(timezone.utc)
                },
                {
                    "id": "msg_2",
                    "role": "assistant",
                    "content": "I'm doing wonderful! Thank you for asking.",
                    "timestamp": datetime.now(timezone.utc)
                }
            ])
            
            get_response = client.get(
                f"/api/conversations/{conversation_id}",
                headers=authenticated_headers
            )
            
            assert get_response.status_code == 200
            full_conversation = get_response.json()
            assert len(full_conversation["messages"]) >= 2

    def test_voice_processing_integration(self, client, authenticated_headers):
        """Test voice processing workflow integration."""
        
        with patch('api.routes.voice.VoiceIntegration') as mock_voice:
            # Mock voice transcription
            mock_voice.return_value.transcribe_audio = AsyncMock(return_value={
                "transcript": "Hello, can you hear me clearly?",
                "confidence": 0.92,
                "emotion_detected": "curiosity",
                "speech_quality": "good"
            })
            
            # Mock audio file upload
            audio_data = b"fake_audio_data"
            
            transcribe_response = client.post(
                "/api/voice/transcribe",
                files={"audio": ("test.wav", audio_data, "audio/wav")},
                headers=authenticated_headers
            )
            
            assert transcribe_response.status_code == 200
            transcription = transcribe_response.json()
            assert "transcript" in transcription
            assert transcription["confidence"] > 0.9
            
            # Test voice synthesis
            mock_voice.return_value.synthesize_speech = AsyncMock(return_value={
                "audio_url": "/tmp/synthesized_audio.mp3",
                "duration": 3.5,
                "voice_characteristics": {
                    "emotion": "warmth",
                    "pace": "moderate",
                    "tone": "friendly"
                }
            })
            
            synthesis_response = client.post(
                "/api/voice/synthesize",
                json={
                    "text": "Thank you for your message! I understood you perfectly.",
                    "emotion": "gratitude",
                    "voice_style": "warm"
                },
                headers=authenticated_headers
            )
            
            assert synthesis_response.status_code == 200
            synthesis_data = synthesis_response.json()
            assert "audio_url" in synthesis_data
            assert synthesis_data["duration"] > 0

    def test_analytics_data_flow(self, client, authenticated_headers):
        """Test analytics data collection and retrieval."""
        
        with patch('api.routes.analytics.AnalyticsEngine') as mock_analytics, \
             patch('api.routes.analytics.DatabaseConnection') as mock_db:
            
            # Mock analytics calculations
            mock_analytics.return_value.calculate_relationship_metrics = AsyncMock(return_value={
                "emotional_connection": 78.5,
                "trust_level": 82.0,
                "intimacy_score": 75.2,
                "communication_quality": 88.1,
                "overall_health": "excellent"
            })
            
            mock_analytics.return_value.get_conversation_insights = AsyncMock(return_value=[
                {
                    "insight_type": "emotional_growth",
                    "description": "Your emotional connection has grown by 15% this week",
                    "confidence": 0.87,
                    "actionable_suggestions": [
                        "Continue sharing personal experiences",
                        "Ask more open-ended questions"
                    ]
                }
            ])
            
            # Mock database queries for analytics
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {
                    "conversation_id": "conv_1",
                    "emotion_summary": {"joy": 45, "curiosity": 30, "love": 25},
                    "affinity_change": 3.2,
                    "quality_score": 8.7
                }
            ])
            
            # Get relationship metrics
            metrics_response = client.get(
                "/api/analytics/metrics",
                headers=authenticated_headers
            )
            
            assert metrics_response.status_code == 200
            metrics = metrics_response.json()
            assert "emotional_connection" in metrics
            assert metrics["overall_health"] == "excellent"
            
            # Get conversation insights
            insights_response = client.get(
                "/api/analytics/conversation-insights",
                headers=authenticated_headers
            )
            
            assert insights_response.status_code == 200
            insights = insights_response.json()
            assert len(insights) > 0
            assert insights[0]["insight_type"] == "emotional_growth"

    def test_user_preferences_integration(self, client, authenticated_headers):
        """Test user preferences affecting AI behavior."""
        
        with patch('api.routes.users.DatabaseConnection') as mock_db:
            # Update user preferences
            preferences_update = {
                "communication_style": "formal",
                "emotional_expressiveness": "moderate",
                "topic_interests": ["science", "philosophy", "art"],
                "interaction_pace": "slow",
                "personality_adaptation": True
            }
            
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "test_user_id",
                "email": "test@example.com"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            update_response = client.put(
                "/api/users/preferences",
                json=preferences_update,
                headers=authenticated_headers
            )
            
            assert update_response.status_code == 200
            
            # Verify preferences are retrieved correctly
            get_response = client.get(
                "/api/users/preferences",
                headers=authenticated_headers
            )
            
            assert get_response.status_code == 200
            retrieved_prefs = get_response.json()
            assert retrieved_prefs["communication_style"] == "formal"
            
        # Test that preferences affect conversation generation
        with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
             patch('api.routes.conversations.ResponseGenerator') as mock_gen, \
             patch('api.routes.conversations.UserContext') as mock_context:
            
            # Mock loading user context with preferences
            mock_user_context = Mock()
            mock_user_context.preferences = preferences_update
            mock_context.load = AsyncMock(return_value=mock_user_context)
            
            # Mock conversation creation
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "conv_123",
                "user_id": "test_user_id"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            # Mock response generation with preferences
            mock_gen.return_value.generate_response = AsyncMock(return_value={
                "content": "Good day. I appreciate your inquiry regarding philosophical matters.",
                "emotion": "intellectual_curiosity",
                "style_applied": "formal",
                "affinity_change": 1.5
            })
            
            # Send message and verify style is applied
            message_response = client.post(
                "/api/conversations/conv_123/messages",
                json={"content": "What do you think about consciousness?"},
                headers=authenticated_headers
            )
            
            assert message_response.status_code == 201
            response_data = message_response.json()
            
            # Verify formal style was applied
            ai_message = response_data["assistant_message"]["content"]
            assert any(formal_word in ai_message.lower() for formal_word in [
                "appreciate", "inquiry", "regarding", "matters"
            ])

    def test_error_propagation_and_handling(self, client, authenticated_headers):
        """Test error handling across service boundaries."""
        
        # Test database connection error
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(
                side_effect=Exception("Database connection failed")
            )
            
            response = client.get(
                "/api/conversations/nonexistent",
                headers=authenticated_headers
            )
            
            assert response.status_code == 500
            assert "database" in response.json()["detail"].lower()
        
        # Test AI service error
        with patch('api.routes.conversations.ResponseGenerator') as mock_gen, \
             patch('api.routes.conversations.DatabaseConnection') as mock_db:
            
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "conv_123",
                "user_id": "test_user_id"
            })
            
            mock_gen.return_value.generate_response = AsyncMock(
                side_effect=Exception("AI service unavailable")
            )
            
            response = client.post(
                "/api/conversations/conv_123/messages",
                json={"content": "Hello"},
                headers=authenticated_headers
            )
            
            assert response.status_code == 500
            assert "ai service" in response.json()["detail"].lower()

    def test_real_time_features_integration(self, client, authenticated_headers):
        """Test real-time features and WebSocket integration."""
        
        # Note: This would require WebSocket testing framework
        # For now, test the HTTP endpoints that support real-time features
        
        with patch('api.routes.conversations.WebSocketManager') as mock_ws, \
             patch('api.routes.conversations.DatabaseConnection') as mock_db:
            
            # Mock WebSocket notifications
            mock_ws.return_value.send_to_user = AsyncMock(return_value=None)
            
            # Mock conversation updates
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "conv_123",
                "user_id": "test_user_id"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            # Send message that should trigger real-time notification
            with patch('api.routes.conversations.ResponseGenerator') as mock_gen:
                mock_gen.return_value.generate_response = AsyncMock(return_value={
                    "content": "Real-time response",
                    "emotion": "excitement",
                    "triggers_notification": True
                })
                
                response = client.post(
                    "/api/conversations/conv_123/messages",
                    json={"content": "This is exciting!"},
                    headers=authenticated_headers
                )
                
                assert response.status_code == 201
                
                # Verify WebSocket notification was triggered
                mock_ws.return_value.send_to_user.assert_called()

    def test_feature_flag_integration(self, client, authenticated_headers):
        """Test feature flags affecting API behavior."""
        
        with patch('api.routes.features.FeatureManager') as mock_features:
            # Mock feature flags
            mock_features.return_value.is_enabled = Mock(side_effect=lambda flag, user_id: {
                "voice_processing": True,
                "advanced_analytics": True,
                "beta_personality_features": False
            }.get(flag, False))
            
            # Test enabled feature
            features_response = client.get(
                "/api/features",
                headers=authenticated_headers
            )
            
            assert features_response.status_code == 200
            features = features_response.json()
            assert features["voice_processing"] is True
            assert features["beta_personality_features"] is False
            
            # Test feature toggle
            toggle_response = client.post(
                "/api/features/toggle",
                json={"feature": "advanced_analytics", "enabled": False},
                headers=authenticated_headers
            )
            
            assert toggle_response.status_code == 200

    def test_data_consistency_across_services(self, client, authenticated_headers):
        """Test data consistency when multiple services interact."""
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
             patch('api.routes.conversations.UserContext') as mock_context, \
             patch('api.routes.conversations.AffinityEngine') as mock_affinity, \
             patch('api.routes.conversations.MemorySystem') as mock_memory:
            
            # Mock initial state
            mock_user_context = Mock()
            mock_user_context.affinity = Mock()
            mock_user_context.affinity.emotional_connection = 75.0
            mock_context.load = AsyncMock(return_value=mock_user_context)
            
            # Mock services that should update consistently
            mock_affinity.return_value.calculate_affinity_change = Mock(return_value=Mock(
                emotional_connection=3.0,
                trust_level=2.0
            ))
            mock_memory.return_value.store_interaction = AsyncMock(return_value=True)
            
            # Mock database operations
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "conv_123",
                "user_id": "test_user_id"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            # Send message that should update multiple systems
            with patch('api.routes.conversations.ResponseGenerator') as mock_gen:
                mock_gen.return_value.generate_response = AsyncMock(return_value={
                    "content": "I care about you deeply",
                    "emotion": "love",
                    "affinity_change": 3.0,
                    "memory_significance": "high"
                })
                
                response = client.post(
                    "/api/conversations/conv_123/messages",
                    json={"content": "I really appreciate you"},
                    headers=authenticated_headers
                )
                
                assert response.status_code == 201
                
                # Verify all systems were called to maintain consistency
                mock_affinity.return_value.calculate_affinity_change.assert_called()
                mock_memory.return_value.store_interaction.assert_called()
                
                # Verify database was updated with consistent data
                assert mock_db.return_value.execute_query.call_count >= 2  # User message + AI response