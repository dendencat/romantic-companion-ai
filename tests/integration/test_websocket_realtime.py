"""
Integration tests for WebSocket Real-Time Communication
"""

import pytest
import asyncio
import json
import websockets
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import time
from typing import List, Dict, Any

from api.websocket.connection_manager import ConnectionManager
from api.websocket.message_handler import MessageHandler
from api.websocket.real_time_updates import RealTimeUpdatesManager
from src.core.notification_system import NotificationSystem


@pytest.mark.asyncio
class TestWebSocketRealTime:
    """Integration tests for real-time WebSocket communication."""

    @pytest.fixture
    def connection_manager(self):
        """Initialize ConnectionManager for testing."""
        return ConnectionManager(
            max_connections=1000,
            heartbeat_interval=30,
            connection_timeout=300,
            message_queue_size=100
        )

    @pytest.fixture
    def message_handler(self):
        """Initialize MessageHandler for testing."""
        return MessageHandler(
            max_message_size=1024*10,  # 10KB
            rate_limit_messages_per_minute=60,
            enable_message_validation=True
        )

    @pytest.fixture
    def real_time_manager(self, connection_manager, message_handler):
        """Initialize RealTimeUpdatesManager for testing."""
        return RealTimeUpdatesManager(
            connection_manager=connection_manager,
            message_handler=message_handler,
            update_queue_size=500,
            batch_size=10,
            batch_timeout=1.0
        )

    @pytest.fixture
    def notification_system(self):
        """Initialize NotificationSystem for testing."""
        return NotificationSystem(
            delivery_retry_attempts=3,
            notification_ttl=3600,
            priority_queue_enabled=True
        )

    @pytest.fixture
    async def mock_websocket(self):
        """Mock WebSocket connection for testing."""
        class MockWebSocket:
            def __init__(self):
                self.messages_sent = []
                self.messages_received = []
                self.closed = False
                self.close_code = None
                
            async def send(self, message):
                if self.closed:
                    raise websockets.exceptions.ConnectionClosed(None, None)
                self.messages_sent.append(message)
            
            async def recv(self):
                if self.closed:
                    raise websockets.exceptions.ConnectionClosed(None, None)
                if self.messages_received:
                    return self.messages_received.pop(0)
                await asyncio.sleep(0.1)  # Simulate waiting for message
                return json.dumps({"type": "ping", "timestamp": time.time()})
            
            async def close(self, code=1000):
                self.closed = True
                self.close_code = code
            
            def add_received_message(self, message):
                self.messages_received.append(message)
        
        return MockWebSocket()

    async def test_websocket_connection_establishment(self, connection_manager, mock_websocket):
        """Test WebSocket connection establishment and management."""
        user_id = "test_user_123"
        
        # Test connection establishment
        connection_id = await connection_manager.connect_user(user_id, mock_websocket)
        assert connection_id is not None
        assert len(connection_id) > 0
        
        # Verify connection is tracked
        active_connections = connection_manager.get_active_connections()
        assert user_id in active_connections
        assert active_connections[user_id]["connection_id"] == connection_id
        assert active_connections[user_id]["websocket"] == mock_websocket
        
        # Test connection metadata
        connection_info = await connection_manager.get_connection_info(user_id)
        assert connection_info["user_id"] == user_id
        assert connection_info["connected_at"] is not None
        assert connection_info["last_activity"] is not None
        assert connection_info["status"] == "connected"
        
        # Test connection health check
        health_status = await connection_manager.check_connection_health(user_id)
        assert health_status["healthy"] is True
        assert health_status["latency"] >= 0

    async def test_message_sending_and_receiving(self, connection_manager, message_handler, mock_websocket):
        """Test real-time message sending and receiving."""
        user_id = "test_user_msg"
        await connection_manager.connect_user(user_id, mock_websocket)
        
        # Test sending different message types
        message_types = [
            {
                "type": "conversation_message",
                "data": {
                    "content": "Hello there!",
                    "emotion": "joy",
                    "timestamp": datetime.now(timezone.utc).isoformat()
                }
            },
            {
                "type": "typing_indicator",
                "data": {"typing": True}
            },
            {
                "type": "voice_status",
                "data": {"status": "listening", "quality": "good"}
            },
            {
                "type": "affinity_update",
                "data": {
                    "emotional_connection": 75.5,
                    "change": +2.3,
                    "reason": "positive_interaction"
                }
            }
        ]
        
        # Send messages
        for message in message_types:
            await message_handler.send_message(user_id, message, connection_manager)
        
        # Verify messages were sent
        assert len(mock_websocket.messages_sent) == len(message_types)
        
        # Verify message format
        for i, sent_message in enumerate(mock_websocket.messages_sent):
            parsed_message = json.loads(sent_message)
            assert parsed_message["type"] == message_types[i]["type"]
            assert parsed_message["data"] == message_types[i]["data"]
            assert "timestamp" in parsed_message
            assert "message_id" in parsed_message

    async def test_real_time_conversation_updates(self, real_time_manager, mock_websocket):
        """Test real-time conversation updates and synchronization."""
        user_id = "conversation_user"
        await real_time_manager.connection_manager.connect_user(user_id, mock_websocket)
        
        # Simulate AI response generation
        ai_response_data = {
            "conversation_id": "conv_123",
            "ai_response": {
                "content": "I understand how you're feeling. That sounds really challenging.",
                "emotion": "empathy",
                "confidence": 0.92,
                "response_time": 1.2
            },
            "affinity_impact": {
                "emotional_connection": +1.5,
                "trust_level": +0.8
            },
            "conversation_metadata": {
                "total_messages": 15,
                "conversation_stage": "building_connection",
                "last_emotion": "vulnerability"
            }
        }
        
        # Send real-time update
        await real_time_manager.broadcast_ai_response(user_id, ai_response_data)
        
        # Verify update was sent
        assert len(mock_websocket.messages_sent) > 0
        
        latest_message = json.loads(mock_websocket.messages_sent[-1])
        assert latest_message["type"] == "ai_response_generated"
        assert latest_message["data"]["conversation_id"] == "conv_123"
        assert "empathy" in latest_message["data"]["ai_response"]["emotion"]

    async def test_voice_processing_real_time_updates(self, real_time_manager, mock_websocket):
        """Test real-time voice processing status updates."""
        user_id = "voice_user"
        await real_time_manager.connection_manager.connect_user(user_id, mock_websocket)
        
        # Simulate voice processing pipeline updates
        voice_updates = [
            {
                "stage": "audio_received",
                "data": {"duration": 3.2, "quality": "excellent", "noise_level": 0.1}
            },
            {
                "stage": "transcription_progress", 
                "data": {"progress": 0.3, "interim_text": "Hello, I wanted to tell you..."}
            },
            {
                "stage": "transcription_complete",
                "data": {
                    "final_transcript": "Hello, I wanted to tell you about my day",
                    "confidence": 0.94,
                    "emotion_detected": "cheerfulness",
                    "speech_rate": "normal"
                }
            },
            {
                "stage": "emotion_analysis_complete",
                "data": {
                    "primary_emotion": "joy",
                    "secondary_emotions": ["excitement", "anticipation"],
                    "emotional_intensity": 0.7,
                    "valence": 0.8,
                    "arousal": 0.6
                }
            },
            {
                "stage": "response_synthesis_started",
                "data": {"estimated_duration": 2.8, "voice_style": "warm"}
            },
            {
                "stage": "response_synthesis_complete",
                "data": {
                    "audio_url": "/api/audio/response_123.mp3",
                    "duration": 2.9,
                    "synthesis_quality": "premium"
                }
            }
        ]
        
        # Send voice processing updates
        for update in voice_updates:
            await real_time_manager.broadcast_voice_update(user_id, update)
        
        # Verify all updates were sent
        assert len(mock_websocket.messages_sent) >= len(voice_updates)
        
        # Check specific voice updates
        voice_messages = [
            json.loads(msg) for msg in mock_websocket.messages_sent 
            if json.loads(msg)["type"] == "voice_processing_update"
        ]
        
        assert len(voice_messages) == len(voice_updates)
        
        # Verify transcription complete message
        transcription_complete_msg = next(
            msg for msg in voice_messages 
            if msg["data"]["stage"] == "transcription_complete"
        )
        assert transcription_complete_msg["data"]["data"]["confidence"] == 0.94

    async def test_analytics_real_time_streaming(self, real_time_manager, mock_websocket):
        """Test real-time analytics and insights streaming."""
        user_id = "analytics_user" 
        await real_time_manager.connection_manager.connect_user(user_id, mock_websocket)
        
        # Simulate real-time analytics updates
        analytics_updates = [
            {
                "type": "affinity_change",
                "data": {
                    "dimension": "emotional_connection",
                    "previous_value": 72.3,
                    "new_value": 74.8,
                    "change": +2.5,
                    "reason": "positive_emotional_sharing",
                    "confidence": 0.91
                }
            },
            {
                "type": "milestone_achieved",
                "data": {
                    "milestone": "first_vulnerability_shared",
                    "significance": 0.85,
                    "description": "User shared personal feelings for the first time",
                    "achieved_at": datetime.now(timezone.utc).isoformat()
                }
            },
            {
                "type": "relationship_insight",
                "data": {
                    "insight_type": "communication_pattern",
                    "title": "Evening Conversation Preference Detected",
                    "description": "User shows 40% higher engagement during evening hours",
                    "confidence": 0.78,
                    "actionable": True,
                    "recommendation": "Schedule meaningful conversations in the evening"
                }
            },
            {
                "type": "emotional_trend_update",
                "data": {
                    "trend_direction": "positive",
                    "trend_strength": 0.73,
                    "dominant_emotions": ["joy", "love", "contentment"],
                    "emotional_diversity": 0.82,
                    "period": "last_7_days"
                }
            }
        ]
        
        # Stream analytics updates
        for update in analytics_updates:
            await real_time_manager.stream_analytics_update(user_id, update)
        
        # Verify analytics streaming
        analytics_messages = [
            json.loads(msg) for msg in mock_websocket.messages_sent
            if json.loads(msg)["type"] == "analytics_update"
        ]
        
        assert len(analytics_messages) == len(analytics_updates)
        
        # Verify milestone achievement message
        milestone_msg = next(
            msg for msg in analytics_messages
            if msg["data"]["type"] == "milestone_achieved"
        )
        assert milestone_msg["data"]["data"]["significance"] == 0.85

    async def test_notification_delivery_system(self, notification_system, real_time_manager, mock_websocket):
        """Test real-time notification delivery system."""
        user_id = "notification_user"
        await real_time_manager.connection_manager.connect_user(user_id, mock_websocket)
        
        # Create different types of notifications
        notifications = [
            {
                "id": "notif_1",
                "type": "reminder",
                "priority": "normal",
                "title": "Daily Check-in Reminder",
                "message": "It's been a while since our last conversation. How are you doing?",
                "action_required": False,
                "expires_at": datetime.now(timezone.utc) + timedelta(hours=24)
            },
            {
                "id": "notif_2", 
                "type": "milestone",
                "priority": "high",
                "title": "Relationship Milestone!",
                "message": "Congratulations! You've reached the 'Building Trust' stage in our relationship.",
                "action_required": True,
                "action_text": "View Details",
                "action_url": "/analytics/milestones",
                "expires_at": datetime.now(timezone.utc) + timedelta(days=7)
            },
            {
                "id": "notif_3",
                "type": "system",
                "priority": "urgent",
                "title": "Voice Feature Update",
                "message": "New emotional voice synthesis is now available! Try it in your next conversation.",
                "action_required": True,
                "action_text": "Try Now",
                "action_url": "/voice",
                "expires_at": datetime.now(timezone.utc) + timedelta(days=3)
            }
        ]
        
        # Send notifications
        for notification in notifications:
            await notification_system.send_notification(
                user_id=user_id,
                notification=notification,
                delivery_method="websocket",
                real_time_manager=real_time_manager
            )
        
        # Verify notifications were delivered
        notification_messages = [
            json.loads(msg) for msg in mock_websocket.messages_sent
            if json.loads(msg)["type"] == "notification"
        ]
        
        assert len(notification_messages) == len(notifications)
        
        # Verify high-priority notification delivery
        high_priority_msg = next(
            msg for msg in notification_messages
            if msg["data"]["priority"] == "high"
        )
        assert high_priority_msg["data"]["title"] == "Relationship Milestone!"

    async def test_connection_recovery_and_resilience(self, connection_manager, mock_websocket):
        """Test connection recovery and resilience mechanisms."""
        user_id = "resilience_user"
        connection_id = await connection_manager.connect_user(user_id, mock_websocket)
        
        # Simulate connection loss
        mock_websocket.closed = True
        
        # Test connection health check after loss
        health_status = await connection_manager.check_connection_health(user_id)
        assert health_status["healthy"] is False
        
        # Test automatic reconnection handling
        new_websocket = await self.mock_websocket()
        reconnection_id = await connection_manager.reconnect_user(user_id, new_websocket)
        
        assert reconnection_id != connection_id  # New connection ID
        
        # Verify connection restored
        new_health_status = await connection_manager.check_connection_health(user_id)
        assert new_health_status["healthy"] is True
        
        # Test message queue preservation during reconnection
        queued_messages = await connection_manager.get_queued_messages(user_id)
        # Should have preserved any messages that were queued during disconnection

    async def test_multi_user_broadcast_performance(self, real_time_manager):
        """Test performance of broadcasting to multiple users simultaneously."""
        # Create multiple mock connections
        user_count = 50
        mock_connections = {}
        
        for i in range(user_count):
            user_id = f"perf_user_{i}"
            mock_ws = await self.mock_websocket()
            await real_time_manager.connection_manager.connect_user(user_id, mock_ws)
            mock_connections[user_id] = mock_ws
        
        # Test broadcast message
        broadcast_message = {
            "type": "system_announcement",
            "data": {
                "title": "System Update",
                "message": "Performance improvements have been deployed!",
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
        }
        
        # Measure broadcast performance
        start_time = time.time()
        await real_time_manager.broadcast_to_all_users(broadcast_message)
        broadcast_time = time.time() - start_time
        
        # Verify performance requirements
        assert broadcast_time < 5.0  # Should complete within 5 seconds for 50 users
        
        # Verify all users received the message
        for user_id, mock_ws in mock_connections.items():
            assert len(mock_ws.messages_sent) > 0
            latest_message = json.loads(mock_ws.messages_sent[-1])
            assert latest_message["type"] == "system_announcement"

    async def test_message_rate_limiting(self, message_handler, connection_manager, mock_websocket):
        """Test message rate limiting and abuse prevention."""
        user_id = "rate_limit_user"
        await connection_manager.connect_user(user_id, mock_websocket)
        
        # Send messages rapidly (exceeding rate limit)
        messages_sent = 0
        messages_blocked = 0
        
        for i in range(100):  # Attempt 100 messages (exceeds 60/minute limit)
            try:
                message = {
                    "type": "user_message",
                    "data": {"content": f"Rapid message {i}"}
                }
                await message_handler.send_message(user_id, message, connection_manager)
                messages_sent += 1
            except Exception as e:
                if "rate limit" in str(e).lower():
                    messages_blocked += 1
        
        # Verify rate limiting is working
        assert messages_blocked > 0  # Some messages should be blocked
        assert messages_sent < 100   # Not all messages should go through
        
        # Check rate limit status
        rate_limit_status = await message_handler.get_rate_limit_status(user_id)
        assert rate_limit_status["limited"] is True
        assert rate_limit_status["reset_time"] is not None

    async def test_websocket_security_validation(self, message_handler, connection_manager, mock_websocket):
        """Test WebSocket message security validation."""
        user_id = "security_user"
        await connection_manager.connect_user(user_id, mock_websocket)
        
        # Test various malicious message attempts
        malicious_messages = [
            {
                "type": "user_message",
                "data": {"content": "<script>alert('xss')</script>"}  # XSS attempt
            },
            {
                "type": "user_message", 
                "data": {"content": "'; DROP TABLE users; --"}  # SQL injection attempt
            },
            {
                "type": "user_message",
                "data": {"content": "A" * 20000}  # Oversized message
            },
            {
                "type": "admin_command",  # Unauthorized message type
                "data": {"command": "delete_all_data"}
            }
        ]
        
        blocked_messages = 0
        
        for message in malicious_messages:
            try:
                await message_handler.send_message(user_id, message, connection_manager)
            except Exception as e:
                if any(term in str(e).lower() for term in ["validation", "security", "unauthorized", "size"]):
                    blocked_messages += 1
        
        # Verify security validation is working
        assert blocked_messages == len(malicious_messages)  # All should be blocked

    async def test_websocket_heartbeat_mechanism(self, connection_manager, mock_websocket):
        """Test WebSocket heartbeat and keepalive mechanism."""
        user_id = "heartbeat_user"
        await connection_manager.connect_user(user_id, mock_websocket)
        
        # Enable heartbeat monitoring
        await connection_manager.start_heartbeat_monitoring(user_id)
        
        # Simulate heartbeat exchange
        heartbeat_message = json.dumps({
            "type": "ping",
            "timestamp": time.time()
        })
        
        mock_websocket.add_received_message(heartbeat_message)
        
        # Process heartbeat
        await connection_manager.process_heartbeat(user_id)
        
        # Verify pong response was sent
        pong_messages = [
            json.loads(msg) for msg in mock_websocket.messages_sent
            if json.loads(msg)["type"] == "pong"
        ]
        
        assert len(pong_messages) > 0
        
        # Test heartbeat timeout detection
        # Simulate missed heartbeats
        await asyncio.sleep(0.1)  # Brief delay
        
        # Check connection health after missed heartbeat
        connection_info = await connection_manager.get_connection_info(user_id)
        assert "last_heartbeat" in connection_info

    async def test_real_time_conversation_state_sync(self, real_time_manager, mock_websocket):
        """Test real-time conversation state synchronization."""
        user_id = "sync_user"
        await real_time_manager.connection_manager.connect_user(user_id, mock_websocket)
        
        # Simulate conversation state changes
        conversation_states = [
            {
                "conversation_id": "conv_sync_123",
                "state": "user_typing",
                "metadata": {"started_at": datetime.now(timezone.utc).isoformat()}
            },
            {
                "conversation_id": "conv_sync_123", 
                "state": "ai_processing",
                "metadata": {
                    "processing_stage": "emotion_analysis",
                    "estimated_completion": 2.3
                }
            },
            {
                "conversation_id": "conv_sync_123",
                "state": "ai_responding",
                "metadata": {
                    "response_length": "medium",
                    "emotional_tone": "empathetic"
                }
            },
            {
                "conversation_id": "conv_sync_123",
                "state": "conversation_complete",
                "metadata": {
                    "summary": "Meaningful emotional exchange",
                    "affinity_impact": "+2.3"
                }
            }
        ]
        
        # Sync conversation states
        for state in conversation_states:
            await real_time_manager.sync_conversation_state(user_id, state)
        
        # Verify state synchronization
        state_messages = [
            json.loads(msg) for msg in mock_websocket.messages_sent
            if json.loads(msg)["type"] == "conversation_state_update"
        ]
        
        assert len(state_messages) == len(conversation_states)
        
        # Verify final state
        final_state_msg = state_messages[-1]
        assert final_state_msg["data"]["state"] == "conversation_complete"
        assert "+2.3" in final_state_msg["data"]["metadata"]["affinity_impact"]

    async def test_websocket_connection_cleanup(self, connection_manager, mock_websocket):
        """Test proper cleanup of WebSocket connections."""
        user_id = "cleanup_user"
        connection_id = await connection_manager.connect_user(user_id, mock_websocket)
        
        # Verify connection exists
        assert connection_manager.is_user_connected(user_id)
        
        # Test graceful disconnection
        await connection_manager.disconnect_user(user_id, reason="user_initiated")
        
        # Verify cleanup
        assert not connection_manager.is_user_connected(user_id)
        assert mock_websocket.closed is True
        
        # Verify connection metrics are updated
        connection_stats = await connection_manager.get_connection_statistics()
        assert connection_stats["total_disconnections"] > 0
        
        # Test memory cleanup
        active_connections = connection_manager.get_active_connections()
        assert user_id not in active_connections