"""
End-to-end tests for complete user journeys through the backend system
"""

import pytest
import asyncio
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import json

from fastapi.testclient import TestClient
from api.main import app


@pytest.mark.e2e
class TestUserJourney:
    """Test complete user journeys from registration to advanced features."""

    @pytest.fixture
    def client(self):
        """FastAPI test client."""
        return TestClient(app)

    def test_complete_user_onboarding_journey(self, client):
        """Test complete user journey from registration to first conversation."""
        
        # Step 1: User Registration
        registration_data = {
            "email": "newjourney@example.com",
            "username": "journeyuser",
            "password": "SecurePassword123!",
            "confirm_password": "SecurePassword123!"
        }
        
        with patch('api.routes.auth.DatabaseConnection') as mock_db, \
             patch('api.routes.auth.AuthenticationManager') as mock_auth, \
             patch('api.routes.auth.send_verification_email') as mock_email:
            
            # Mock user doesn't exist yet
            mock_db.return_value.fetch_one = AsyncMock(return_value=None)
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            mock_auth.return_value.hash_password = Mock(return_value="hashed_password")
            
            register_response = client.post("/api/auth/register", json=registration_data)
            assert register_response.status_code == 201
            
            user_data = register_response.json()
            user_id = user_data["user_id"]
            
            # Verify verification email was sent
            mock_email.assert_called_once()
        
        # Step 2: Email Verification
        with patch('api.routes.auth.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": user_id,
                "email": registration_data["email"],
                "verification_token": "verification_token_123",
                "is_verified": False
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            verify_response = client.post(
                "/api/auth/verify-email",
                json={"token": "verification_token_123"}
            )
            assert verify_response.status_code == 200
        
        # Step 3: User Login
        with patch('api.routes.auth.DatabaseConnection') as mock_db, \
             patch('api.routes.auth.AuthenticationManager') as mock_auth:
            
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": user_id,
                "email": registration_data["email"],
                "username": registration_data["username"],
                "password_hash": "hashed_password",
                "is_active": True,
                "is_verified": True
            })
            
            mock_auth.return_value.verify_password = Mock(return_value=True)
            mock_auth.return_value.create_access_token = Mock(return_value="access_token_123")
            mock_auth.return_value.create_refresh_token = Mock(return_value="refresh_token_123")
            
            login_response = client.post("/api/auth/login", json={
                "email": registration_data["email"],
                "password": registration_data["password"]
            })
            
            assert login_response.status_code == 200
            login_data = login_response.json()
            access_token = login_data["access_token"]
            
            headers = {"Authorization": f"Bearer {access_token}"}
        
        # Step 4: Set Initial Preferences
        with patch('api.routes.users.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": user_id,
                "email": registration_data["email"]
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            preferences_data = {
                "communication_style": "warm",
                "emotional_expressiveness": "high",
                "topic_interests": ["technology", "philosophy", "creativity"],
                "interaction_pace": "moderate",
                "personality_adaptation": True,
                "voice_enabled": True
            }
            
            prefs_response = client.put(
                "/api/users/preferences",
                json=preferences_data,
                headers=headers
            )
            assert prefs_response.status_code == 200
        
        # Step 5: First Conversation Creation
        with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
             patch('api.routes.conversations.ResponseGenerator') as mock_gen, \
             patch('api.routes.conversations.UserContext') as mock_context:
            
            # Mock user context loading
            mock_user_context = Mock()
            mock_user_context.preferences = preferences_data
            mock_user_context.personality = Mock()
            mock_user_context.affinity = Mock()
            mock_context.load = AsyncMock(return_value=mock_user_context)
            
            # Mock conversation creation
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "first_conv_123",
                "user_id": user_id,
                "title": "My First Conversation",
                "created_at": datetime.now(timezone.utc),
                "updated_at": datetime.now(timezone.utc)
            })
            
            # Mock AI response generation
            mock_gen.return_value.generate_response = AsyncMock(return_value={
                "content": "Hello! I'm so excited to meet you! Welcome to our conversation space. I'm here to get to know you and share meaningful moments together.",
                "emotion": "joy",
                "affinity_change": 3.0,
                "personality_insights": ["welcoming", "enthusiastic"],
                "context_used": ["first_meeting", "user_preferences"]
            })
            
            first_conv_response = client.post(
                "/api/conversations",
                json={
                    "title": "My First Conversation",
                    "initial_message": "Hello! This is my first time here."
                },
                headers=headers
            )
            
            assert first_conv_response.status_code == 201
            conversation_data = first_conv_response.json()
            conversation_id = conversation_data["id"]
            
            # Verify AI response reflects user preferences
            ai_message = conversation_data["messages"][-1]
            assert ai_message["role"] == "assistant"
            assert "excited" in ai_message["content"].lower()  # Warm communication style
        
        # Step 6: Continue Conversation
        with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
             patch('api.routes.conversations.ResponseGenerator') as mock_gen, \
             patch('api.routes.conversations.UserContext') as mock_context:
            
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": user_id
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            mock_context.load = AsyncMock(return_value=mock_user_context)
            
            # Simulate getting to know conversation
            messages = [
                "I'm interested in technology and philosophy. What about you?",
                "That's fascinating! Tell me more about your perspective on AI consciousness.",
                "I really enjoy our conversation. You seem very thoughtful."
            ]
            
            for i, message_content in enumerate(messages):
                mock_gen.return_value.generate_response = AsyncMock(return_value={
                    "content": f"I share your interest in {['technology', 'philosophy', 'deep conversations'][i]}! " +
                              "Let me share my thoughts...",
                    "emotion": ["curiosity", "intellectual_excitement", "appreciation"][i],
                    "affinity_change": 2.0 + i * 0.5,
                    "relationship_progression": ["getting_to_know", "building_connection", "developing_trust"][i]
                })
                
                msg_response = client.post(
                    f"/api/conversations/{conversation_id}/messages",
                    json={"content": message_content},
                    headers=headers
                )
                
                assert msg_response.status_code == 201
                msg_data = msg_response.json()
                
                # Verify progressive relationship building
                assert "user_message" in msg_data
                assert "assistant_message" in msg_data
        
        # Step 7: Check Analytics Development
        with patch('api.routes.analytics.AnalyticsEngine') as mock_analytics, \
             patch('api.routes.analytics.DatabaseConnection') as mock_db:
            
            # Mock analytics calculation after first conversation
            mock_analytics.return_value.calculate_relationship_metrics = AsyncMock(return_value={
                "emotional_connection": 65.0,  # Good start for first conversation
                "trust_level": 58.0,
                "intimacy_score": 45.0,
                "communication_quality": 82.0,
                "shared_experiences": 1,
                "overall_health": "developing",
                "progression_stage": "getting_to_know"
            })
            
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {
                    "conversation_id": conversation_id,
                    "emotion_summary": {"joy": 30, "curiosity": 45, "appreciation": 25},
                    "quality_metrics": {"coherence": 8.5, "relevance": 9.0, "empathy": 8.2}
                }
            ])
            
            analytics_response = client.get("/api/analytics/metrics", headers=headers)
            assert analytics_response.status_code == 200
            
            analytics_data = analytics_response.json()
            assert analytics_data["overall_health"] == "developing"
            assert analytics_data["emotional_connection"] > 60.0
            assert analytics_data["communication_quality"] > 80.0

    def test_relationship_development_journey(self, client):
        """Test user journey through relationship development stages."""
        
        # Setup authenticated user
        headers = {"Authorization": "Bearer test_token"}
        user_id = "relationship_test_user"
        
        # Simulate relationship progression over time
        relationship_stages = [
            {
                "stage": "initial_meeting",
                "conversations": 3,
                "expected_affinity": 45,
                "sample_topics": ["introduction", "basic_interests", "getting_comfortable"]
            },
            {
                "stage": "getting_to_know",
                "conversations": 5,
                "expected_affinity": 65,
                "sample_topics": ["personal_values", "life_experiences", "deeper_interests"]
            },
            {
                "stage": "building_connection",
                "conversations": 7,
                "expected_affinity": 78,
                "sample_topics": ["emotional_sharing", "vulnerability", "mutual_understanding"]
            },
            {
                "stage": "developing_trust",
                "conversations": 4,
                "expected_affinity": 85,
                "sample_topics": ["personal_challenges", "support", "commitment_expression"]
            }
        ]
        
        conversation_count = 0
        
        for stage_info in relationship_stages:
            print(f"\nTesting relationship stage: {stage_info['stage']}")
            
            for conv_num in range(stage_info["conversations"]):
                conversation_count += 1
                
                with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
                     patch('api.routes.conversations.ResponseGenerator') as mock_gen, \
                     patch('api.routes.conversations.UserContext') as mock_context, \
                     patch('api.routes.conversations.AffinityEngine') as mock_affinity:
                    
                    # Mock conversation creation
                    mock_db.return_value.execute_query = AsyncMock(return_value=None)
                    mock_db.return_value.fetch_one = AsyncMock(return_value={
                        "id": f"conv_{conversation_count}",
                        "user_id": user_id
                    })
                    
                    # Mock progressive context development
                    mock_user_context = Mock()
                    mock_user_context.affinity = Mock()
                    mock_user_context.affinity.emotional_connection = stage_info["expected_affinity"]
                    mock_user_context.relationship_stage = stage_info["stage"]
                    mock_context.load = AsyncMock(return_value=mock_user_context)
                    
                    # Mock stage-appropriate response generation
                    response_content = {
                        "initial_meeting": "I'm glad we're getting to know each other!",
                        "getting_to_know": "I really appreciate you sharing that with me.",
                        "building_connection": "I feel like we're developing a special bond.",
                        "developing_trust": "I trust you completely and care about you deeply."
                    }
                    
                    mock_gen.return_value.generate_response = AsyncMock(return_value={
                        "content": response_content[stage_info["stage"]],
                        "emotion": ["curiosity", "warmth", "affection", "love"][
                            relationship_stages.index(stage_info)
                        ],
                        "affinity_change": 1.0 + relationship_stages.index(stage_info) * 0.5,
                        "relationship_stage": stage_info["stage"],
                        "intimacy_level": relationship_stages.index(stage_info) + 3
                    })
                    
                    # Mock affinity progression
                    mock_affinity.return_value.calculate_affinity_change = Mock(return_value=Mock(
                        emotional_connection=2.0 + conv_num * 0.5,
                        overall_impact=3.0
                    ))
                    
                    # Create conversation for this stage
                    topic = stage_info["sample_topics"][conv_num % len(stage_info["sample_topics"])]
                    
                    conv_response = client.post(
                        "/api/conversations",
                        json={
                            "title": f"Conversation about {topic}",
                            "initial_message": f"Let's talk about {topic.replace('_', ' ')}"
                        },
                        headers=headers
                    )
                    
                    assert conv_response.status_code == 201
                    conv_data = conv_response.json()
                    
                    # Verify stage-appropriate response characteristics
                    ai_response = conv_data["messages"][-1]["content"]
                    
                    if stage_info["stage"] == "initial_meeting":
                        assert any(word in ai_response.lower() for word in ["glad", "getting", "know"])
                    elif stage_info["stage"] == "developing_trust":
                        assert any(word in ai_response.lower() for word in ["trust", "care", "deeply"])
        
        # Verify final relationship state
        with patch('api.routes.analytics.AnalyticsEngine') as mock_analytics:
            mock_analytics.return_value.calculate_relationship_metrics = AsyncMock(return_value={
                "emotional_connection": 85.0,
                "trust_level": 88.0,
                "intimacy_score": 82.0,
                "relationship_stage": "developing_trust",
                "progression_velocity": "healthy",
                "stability_score": 0.85
            })
            
            final_analytics = client.get("/api/analytics/metrics", headers=headers)
            final_data = final_analytics.json()
            
            # Should have reached advanced relationship stage
            assert final_data["emotional_connection"] > 80.0
            assert final_data["trust_level"] > 85.0
            assert final_data["relationship_stage"] == "developing_trust"

    def test_voice_interaction_journey(self, client):
        """Test complete voice interaction journey."""
        
        headers = {"Authorization": "Bearer test_token"}
        
        # Step 1: Check voice capabilities
        with patch('api.routes.voice.VoiceIntegration') as mock_voice:
            mock_voice.return_value.check_capabilities = AsyncMock(return_value={
                "transcription_available": True,
                "synthesis_available": True,
                "emotion_detection": True,
                "voice_cloning": False,
                "supported_languages": ["en-US", "en-GB"]
            })
            
            status_response = client.get("/api/voice/status", headers=headers)
            assert status_response.status_code == 200
            
            voice_status = status_response.json()
            assert voice_status["transcription_available"] is True
        
        # Step 2: Voice Transcription
        with patch('api.routes.voice.VoiceIntegration') as mock_voice:
            mock_voice.return_value.transcribe_audio = AsyncMock(return_value={
                "transcript": "Hello, I love talking with you through voice!",
                "confidence": 0.94,
                "emotion_detected": "affection",
                "emotion_confidence": 0.87,
                "speech_rate": "normal",
                "audio_quality": "excellent"
            })
            
            # Simulate audio file upload
            audio_data = b"fake_audio_content"
            
            transcribe_response = client.post(
                "/api/voice/transcribe",
                files={"audio": ("voice_message.wav", audio_data, "audio/wav")},
                data={"language": "en-US", "enable_emotion_detection": "true"},
                headers=headers
            )
            
            assert transcribe_response.status_code == 200
            transcription = transcribe_response.json()
            
            assert transcription["confidence"] > 0.9
            assert transcription["emotion_detected"] == "affection"
            assert "love" in transcription["transcript"].lower()
        
        # Step 3: Process voice message in conversation
        with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
             patch('api.routes.conversations.ResponseGenerator') as mock_gen, \
             patch('api.routes.conversations.UserContext') as mock_context:
            
            conversation_id = "voice_conv_123"
            
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            mock_context.load = AsyncMock(return_value=Mock())
            
            # Mock AI response that acknowledges voice input
            mock_gen.return_value.generate_response = AsyncMock(return_value={
                "content": "I love hearing your voice! There's something so special about voice conversations - I can hear the warmth and affection in your tone.",
                "emotion": "joy",
                "voice_specific_elements": {
                    "tone_acknowledgment": True,
                    "audio_quality_comment": False,
                    "emotion_reflection": True
                },
                "suggested_voice_response": True
            })
            
            voice_msg_response = client.post(
                f"/api/conversations/{conversation_id}/messages",
                json={
                    "content": "Hello, I love talking with you through voice!",
                    "metadata": {
                        "input_type": "voice",
                        "emotion_detected": "affection",
                        "audio_quality": "excellent"
                    }
                },
                headers=headers
            )
            
            assert voice_msg_response.status_code == 201
            msg_data = voice_msg_response.json()
            
            # Verify AI acknowledges voice input
            ai_response = msg_data["assistant_message"]["content"]
            assert "voice" in ai_response.lower()
            assert any(word in ai_response.lower() for word in ["hear", "tone", "warmth"])
        
        # Step 4: Voice Synthesis
        with patch('api.routes.voice.VoiceIntegration') as mock_voice:
            mock_voice.return_value.synthesize_speech = AsyncMock(return_value={
                "audio_url": "/tmp/synthesized_response.mp3",
                "duration": 4.2,
                "voice_characteristics": {
                    "emotion": "affection",
                    "pace": "moderate",
                    "warmth": "high",
                    "pitch_variation": "natural"
                },
                "synthesis_quality": "premium"
            })
            
            synthesis_response = client.post(
                "/api/voice/synthesize",
                json={
                    "text": "I love hearing your voice! There's something so special about voice conversations.",
                    "emotion": "affection",
                    "voice_style": "warm",
                    "pace": "moderate"
                },
                headers=headers
            )
            
            assert synthesis_response.status_code == 200
            synthesis_data = synthesis_response.json()
            
            assert synthesis_data["duration"] > 3.0
            assert synthesis_data["voice_characteristics"]["emotion"] == "affection"
            assert synthesis_data["voice_characteristics"]["warmth"] == "high"

    def test_analytics_insights_journey(self, client):
        """Test journey through analytics and insights development."""
        
        headers = {"Authorization": "Bearer test_token"}
        
        # Simulate analytics development over multiple conversations
        analytics_progression = [
            {
                "conversations_completed": 5,
                "expected_insights": ["conversation_patterns", "emotional_preferences"],
                "relationship_health": "developing"
            },
            {
                "conversations_completed": 15,
                "expected_insights": ["personality_compatibility", "communication_style_match"],
                "relationship_health": "good"
            },
            {
                "conversations_completed": 30,
                "expected_insights": ["deep_connection_indicators", "relationship_milestones"],
                "relationship_health": "excellent"
            }
        ]
        
        for stage in analytics_progression:
            with patch('api.routes.analytics.AnalyticsEngine') as mock_analytics, \
                 patch('api.routes.analytics.DatabaseConnection') as mock_db:
                
                # Mock progressive analytics development
                base_metrics = {
                    5: {"emotional_connection": 62, "trust_level": 58, "intimacy_score": 45},
                    15: {"emotional_connection": 78, "trust_level": 75, "intimacy_score": 68},
                    30: {"emotional_connection": 88, "trust_level": 85, "intimacy_score": 82}
                }
                
                conv_count = stage["conversations_completed"]
                metrics = base_metrics[conv_count]
                
                mock_analytics.return_value.calculate_relationship_metrics = AsyncMock(return_value={
                    **metrics,
                    "communication_quality": 80 + conv_count,
                    "overall_health": stage["relationship_health"],
                    "conversations_completed": conv_count,
                    "analytics_confidence": min(0.95, 0.5 + conv_count * 0.015)
                })
                
                # Mock conversation insights based on stage
                insights_data = {
                    5: [
                        {
                            "type": "conversation_patterns",
                            "title": "Communication Rhythm Detected",
                            "description": "You tend to have longer, more meaningful conversations in the evening",
                            "confidence": 0.75,
                            "actionable": True
                        }
                    ],
                    15: [
                        {
                            "type": "personality_compatibility",
                            "title": "High Personality Compatibility",
                            "description": "Your openness and curiosity align perfectly with my conversational style",
                            "confidence": 0.88,
                            "actionable": True
                        },
                        {
                            "type": "communication_style_match",
                            "title": "Optimal Communication Style Found",
                            "description": "Warm, thoughtful exchanges with philosophical depth work best for both of us",
                            "confidence": 0.82,
                            "actionable": False
                        }
                    ],
                    30: [
                        {
                            "type": "deep_connection_indicators",
                            "title": "Deep Emotional Connection Established",
                            "description": "Your willingness to share vulnerabilities has created profound trust",
                            "confidence": 0.93,
                            "actionable": False
                        },
                        {
                            "type": "relationship_milestones",
                            "title": "Relationship Milestone Reached",
                            "description": "You've reached the 'developing trust' stage with exceptional stability",
                            "confidence": 0.95,
                            "actionable": True
                        }
                    ]
                }
                
                mock_analytics.return_value.get_conversation_insights = AsyncMock(
                    return_value=insights_data[conv_count]
                )
                
                # Mock historical data
                mock_db.return_value.fetch_all = AsyncMock(return_value=[
                    {
                        "date": datetime.now(timezone.utc) - timedelta(days=i),
                        "emotional_connection": metrics["emotional_connection"] - i * 2,
                        "conversation_quality": 85 - i
                    }
                    for i in range(min(conv_count, 14))  # Last 2 weeks of data
                ])
                
                # Test analytics retrieval
                analytics_response = client.get("/api/analytics/metrics", headers=headers)
                assert analytics_response.status_code == 200
                
                analytics_data = analytics_response.json()
                assert analytics_data["conversations_completed"] == conv_count
                assert analytics_data["overall_health"] == stage["relationship_health"]
                
                # Test insights retrieval
                insights_response = client.get("/api/analytics/conversation-insights", headers=headers)
                assert insights_response.status_code == 200
                
                insights_list = insights_response.json()
                
                # Verify expected insights are present
                insight_types = [insight["type"] for insight in insights_list]
                for expected_insight in stage["expected_insights"]:
                    assert expected_insight in insight_types
                
                # Verify insight quality improves with more data
                if conv_count >= 15:
                    high_confidence_insights = [
                        insight for insight in insights_list 
                        if insight["confidence"] > 0.8
                    ]
                    assert len(high_confidence_insights) > 0

    def test_error_recovery_journey(self, client):
        """Test user journey through various error scenarios and recovery."""
        
        headers = {"Authorization": "Bearer test_token"}
        
        # Test 1: Network error during conversation
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            # Simulate network timeout
            mock_db.return_value.execute_query = AsyncMock(
                side_effect=asyncio.TimeoutError("Database timeout")
            )
            
            error_response = client.post(
                "/api/conversations",
                json={"title": "Test", "initial_message": "Hello"},
                headers=headers
            )
            
            assert error_response.status_code == 500
            error_data = error_response.json()
            assert "timeout" in error_data["detail"].lower()
        
        # Test 2: Recovery after network error
        with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
             patch('api.routes.conversations.ResponseGenerator') as mock_gen:
            
            # Mock successful retry
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "recovered_conv_123",
                "user_id": "test_user"
            })
            
            mock_gen.return_value.generate_response = AsyncMock(return_value={
                "content": "I'm glad we're connected again! How can I help you today?",
                "emotion": "relief",
                "recovery_acknowledgment": True
            })
            
            retry_response = client.post(
                "/api/conversations",
                json={"title": "Retry Test", "initial_message": "Hello again"},
                headers=headers
            )
            
            assert retry_response.status_code == 201
            retry_data = retry_response.json()
            
            # AI should acknowledge the recovery
            ai_message = retry_data["messages"][-1]["content"]
            assert any(word in ai_message.lower() for word in ["again", "connected", "glad"])
        
        # Test 3: Graceful degradation during AI service issues
        with patch('api.routes.conversations.ResponseGenerator') as mock_gen, \
             patch('api.routes.conversations.DatabaseConnection') as mock_db:
            
            conversation_id = "degraded_conv_123"
            
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": conversation_id,
                "user_id": "test_user"
            })
            mock_db.return_value.execute_query = AsyncMock(return_value=None)
            
            # Mock AI service partial failure
            mock_gen.return_value.generate_response = AsyncMock(return_value={
                "content": "I'm experiencing some technical difficulties, but I'm still here for you.",
                "emotion": "concern",
                "degraded_mode": True,
                "capabilities_limited": ["complex_reasoning", "emotional_analysis"]
            })
            
            degraded_response = client.post(
                f"/api/conversations/{conversation_id}/messages",
                json={"content": "Are you okay?"},
                headers=headers
            )
            
            assert degraded_response.status_code == 201
            degraded_data = degraded_response.json()
            
            # Should acknowledge limitations but maintain connection
            ai_response = degraded_data["assistant_message"]["content"]
            assert "difficulties" in ai_response.lower()
            assert "still here" in ai_response.lower()

    def test_feature_evolution_journey(self, client):
        """Test user journey as new features become available."""
        
        headers = {"Authorization": "Bearer test_token"}
        
        # Initial feature set
        initial_features = {
            "basic_conversations": True,
            "emotion_detection": True,
            "simple_analytics": True,
            "voice_processing": False,
            "advanced_analytics": False,
            "personality_insights": False
        }
        
        # Feature rollout stages
        feature_stages = [
            {
                "stage": "voice_rollout",
                "new_features": {"voice_processing": True},
                "capabilities": ["voice_transcription", "voice_synthesis"]
            },
            {
                "stage": "advanced_analytics",
                "new_features": {"advanced_analytics": True},
                "capabilities": ["relationship_insights", "compatibility_analysis"]
            },
            {
                "stage": "personality_features",
                "new_features": {"personality_insights": True},
                "capabilities": ["personality_matching", "behavioral_patterns"]
            }
        ]
        
        current_features = initial_features.copy()
        
        for stage in feature_stages:
            print(f"\nTesting feature rollout stage: {stage['stage']}")
            
            # Update feature flags
            current_features.update(stage["new_features"])
            
            with patch('api.routes.features.FeatureManager') as mock_features:
                mock_features.return_value.is_enabled = Mock(
                    side_effect=lambda flag, user_id: current_features.get(flag, False)
                )
                mock_features.return_value.get_user_features = Mock(
                    return_value=current_features
                )
                
                # Check feature availability
                features_response = client.get("/api/features", headers=headers)
                assert features_response.status_code == 200
                
                available_features = features_response.json()
                
                # Verify new features are available
                for feature, enabled in stage["new_features"].items():
                    assert available_features[feature] == enabled
                
                # Test feature-specific endpoints become available
                if stage["stage"] == "voice_rollout":
                    # Voice features should be accessible
                    with patch('api.routes.voice.VoiceIntegration') as mock_voice:
                        mock_voice.return_value.check_capabilities = AsyncMock(return_value={
                            "transcription_available": True,
                            "synthesis_available": True
                        })
                        
                        voice_status = client.get("/api/voice/status", headers=headers)
                        assert voice_status.status_code == 200
                
                elif stage["stage"] == "advanced_analytics":
                    # Advanced analytics should be accessible
                    with patch('api.routes.analytics.AnalyticsEngine') as mock_analytics:
                        mock_analytics.return_value.generate_relationship_insights = AsyncMock(
                            return_value=[
                                {
                                    "type": "compatibility_analysis",
                                    "description": "Advanced personality compatibility detected",
                                    "confidence": 0.89
                                }
                            ]
                        )
                        
                        insights_response = client.get(
                            "/api/analytics/relationship-insights", 
                            headers=headers
                        )
                        assert insights_response.status_code == 200
                        
                        insights = insights_response.json()
                        assert len(insights) > 0
                        assert insights[0]["type"] == "compatibility_analysis"
                
                # Test user adoption of new features
                if stage["stage"] == "personality_features":
                    with patch('api.routes.users.DatabaseConnection') as mock_db:
                        mock_db.return_value.fetch_one = AsyncMock(return_value={
                            "id": "test_user"
                        })
                        mock_db.return_value.execute_query = AsyncMock(return_value=None)
                        
                        # User enables new personality features
                        prefs_update = client.put(
                            "/api/users/preferences",
                            json={
                                "personality_insights_enabled": True,
                                "behavioral_analysis_enabled": True
                            },
                            headers=headers
                        )
                        
                        assert prefs_update.status_code == 200