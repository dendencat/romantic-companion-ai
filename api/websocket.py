"""
WebSocket manager for the Romantic Companion AI API.

This module provides WebSocket functionality for real-time communication.
"""

import asyncio
import json
import logging
from datetime import datetime
from typing import Dict, Any, List, Optional, Set
from fastapi import WebSocket, WebSocketDisconnect, APIRouter, Depends
from fastapi.websockets import WebSocketState
from pydantic import BaseModel, ValidationError
import uuid

from ..auth.authentication import get_auth_manager
from ..database.connection import get_database_manager

logger = logging.getLogger(__name__)


class WebSocketMessage(BaseModel):
    """WebSocket message model."""
    type: str
    data: Dict[str, Any]
    timestamp: Optional[str] = None
    message_id: Optional[str] = None


class WebSocketConnection:
    """Individual WebSocket connection."""
    
    def __init__(self, websocket: WebSocket, user_id: str, connection_id: str):
        self.websocket = websocket
        self.user_id = user_id
        self.connection_id = connection_id
        self.connected_at = datetime.utcnow()
        self.last_activity = datetime.utcnow()
        self.subscriptions: Set[str] = set()
        self.metadata: Dict[str, Any] = {}
    
    async def send_message(self, message: WebSocketMessage):
        """Send message to this connection."""
        try:
            if self.websocket.client_state == WebSocketState.CONNECTED:
                await self.websocket.send_text(message.json())
                self.last_activity = datetime.utcnow()
                return True
        except Exception as e:
            logger.error(f"Error sending message to {self.connection_id}: {e}")
        return False
    
    async def send_json(self, data: Dict[str, Any]):
        """Send JSON data to this connection."""
        message = WebSocketMessage(
            type="data",
            data=data,
            timestamp=datetime.utcnow().isoformat(),
            message_id=str(uuid.uuid4())
        )
        return await self.send_message(message)
    
    async def send_error(self, error_message: str, error_code: str = "WEBSOCKET_ERROR"):
        """Send error message to this connection."""
        message = WebSocketMessage(
            type="error",
            data={
                "error_code": error_code,
                "message": error_message,
                "timestamp": datetime.utcnow().isoformat()
            },
            timestamp=datetime.utcnow().isoformat(),
            message_id=str(uuid.uuid4())
        )
        return await self.send_message(message)
    
    def subscribe(self, channel: str):
        """Subscribe to a channel."""
        self.subscriptions.add(channel)
        logger.info(f"Connection {self.connection_id} subscribed to {channel}")
    
    def unsubscribe(self, channel: str):
        """Unsubscribe from a channel."""
        self.subscriptions.discard(channel)
        logger.info(f"Connection {self.connection_id} unsubscribed from {channel}")
    
    def is_subscribed(self, channel: str) -> bool:
        """Check if subscribed to a channel."""
        return channel in self.subscriptions


class WebSocketManager:
    """WebSocket connection manager."""
    
    def __init__(self):
        self.connections: Dict[str, WebSocketConnection] = {}
        self.user_connections: Dict[str, Set[str]] = {}
        self.channels: Dict[str, Set[str]] = {}
        self.router = APIRouter()
        self.heartbeat_interval = 30  # seconds
        self.heartbeat_task = None
        self.cleanup_task = None
        
        # Register routes
        self.router.add_websocket_route("/chat", self.chat_websocket)
        self.router.add_websocket_route("/notifications", self.notifications_websocket)
        self.router.add_websocket_route("/voice", self.voice_websocket)
        self.router.add_websocket_route("/analytics", self.analytics_websocket)
    
    async def startup(self):
        """Start background tasks."""
        self.heartbeat_task = asyncio.create_task(self._heartbeat_loop())
        self.cleanup_task = asyncio.create_task(self._cleanup_loop())
        logger.info("WebSocket manager started")
    
    async def shutdown(self):
        """Stop background tasks and close connections."""
        # Cancel background tasks
        if self.heartbeat_task:
            self.heartbeat_task.cancel()
        if self.cleanup_task:
            self.cleanup_task.cancel()
        
        # Close all connections
        for connection in list(self.connections.values()):
            await self._disconnect(connection.connection_id)
        
        logger.info("WebSocket manager stopped")
    
    async def connect(self, websocket: WebSocket, user_id: str, connection_type: str = "general") -> str:
        """Connect a new WebSocket."""
        # Generate connection ID
        connection_id = str(uuid.uuid4())
        
        # Accept connection
        await websocket.accept()
        
        # Create connection object
        connection = WebSocketConnection(websocket, user_id, connection_id)
        connection.metadata["connection_type"] = connection_type
        
        # Store connection
        self.connections[connection_id] = connection
        
        # Track user connections
        if user_id not in self.user_connections:
            self.user_connections[user_id] = set()
        self.user_connections[user_id].add(connection_id)
        
        # Send welcome message
        await connection.send_json({
            "type": "welcome",
            "connection_id": connection_id,
            "user_id": user_id,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        logger.info(f"WebSocket connected: {connection_id} for user {user_id}")
        return connection_id
    
    async def disconnect(self, connection_id: str):
        """Disconnect a WebSocket."""
        await self._disconnect(connection_id)
    
    async def _disconnect(self, connection_id: str):
        """Internal disconnect method."""
        if connection_id not in self.connections:
            return
        
        connection = self.connections[connection_id]
        
        # Remove from user connections
        if connection.user_id in self.user_connections:
            self.user_connections[connection.user_id].discard(connection_id)
            if not self.user_connections[connection.user_id]:
                del self.user_connections[connection.user_id]
        
        # Remove from channels
        for channel in connection.subscriptions:
            if channel in self.channels:
                self.channels[channel].discard(connection_id)
                if not self.channels[channel]:
                    del self.channels[channel]
        
        # Close WebSocket
        try:
            if connection.websocket.client_state == WebSocketState.CONNECTED:
                await connection.websocket.close()
        except Exception as e:
            logger.warning(f"Error closing WebSocket {connection_id}: {e}")
        
        # Remove connection
        del self.connections[connection_id]
        
        logger.info(f"WebSocket disconnected: {connection_id}")
    
    async def send_to_user(self, user_id: str, message: WebSocketMessage) -> int:
        """Send message to all connections for a user."""
        if user_id not in self.user_connections:
            return 0
        
        sent_count = 0
        for connection_id in list(self.user_connections[user_id]):
            connection = self.connections.get(connection_id)
            if connection and await connection.send_message(message):
                sent_count += 1
        
        return sent_count
    
    async def send_to_channel(self, channel: str, message: WebSocketMessage) -> int:
        """Send message to all connections subscribed to a channel."""
        if channel not in self.channels:
            return 0
        
        sent_count = 0
        for connection_id in list(self.channels[channel]):
            connection = self.connections.get(connection_id)
            if connection and await connection.send_message(message):
                sent_count += 1
        
        return sent_count
    
    async def broadcast(self, message: WebSocketMessage) -> int:
        """Broadcast message to all connections."""
        sent_count = 0
        for connection in list(self.connections.values()):
            if await connection.send_message(message):
                sent_count += 1
        
        return sent_count
    
    def subscribe_to_channel(self, connection_id: str, channel: str):
        """Subscribe connection to a channel."""
        if connection_id not in self.connections:
            return False
        
        connection = self.connections[connection_id]
        connection.subscribe(channel)
        
        if channel not in self.channels:
            self.channels[channel] = set()
        self.channels[channel].add(connection_id)
        
        return True
    
    def unsubscribe_from_channel(self, connection_id: str, channel: str):
        """Unsubscribe connection from a channel."""
        if connection_id not in self.connections:
            return False
        
        connection = self.connections[connection_id]
        connection.unsubscribe(channel)
        
        if channel in self.channels:
            self.channels[channel].discard(connection_id)
            if not self.channels[channel]:
                del self.channels[channel]
        
        return True
    
    def get_connection_stats(self) -> Dict[str, Any]:
        """Get connection statistics."""
        return {
            "total_connections": len(self.connections),
            "total_users": len(self.user_connections),
            "total_channels": len(self.channels),
            "connections_by_type": self._get_connections_by_type(),
            "channels_info": {
                channel: len(connections)
                for channel, connections in self.channels.items()
            }
        }
    
    def _get_connections_by_type(self) -> Dict[str, int]:
        """Get connections grouped by type."""
        types = {}
        for connection in self.connections.values():
            conn_type = connection.metadata.get("connection_type", "unknown")
            types[conn_type] = types.get(conn_type, 0) + 1
        return types
    
    async def _heartbeat_loop(self):
        """Send heartbeat messages to maintain connections."""
        while True:
            try:
                await asyncio.sleep(self.heartbeat_interval)
                
                # Send heartbeat to all connections
                heartbeat_message = WebSocketMessage(
                    type="heartbeat",
                    data={"timestamp": datetime.utcnow().isoformat()},
                    timestamp=datetime.utcnow().isoformat()
                )
                
                await self.broadcast(heartbeat_message)
                
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Error in heartbeat loop: {e}")
    
    async def _cleanup_loop(self):
        """Clean up stale connections."""
        while True:
            try:
                await asyncio.sleep(60)  # Check every minute
                
                # Find stale connections
                stale_connections = []
                for connection_id, connection in self.connections.items():
                    if connection.websocket.client_state == WebSocketState.DISCONNECTED:
                        stale_connections.append(connection_id)
                
                # Remove stale connections
                for connection_id in stale_connections:
                    await self._disconnect(connection_id)
                
                if stale_connections:
                    logger.info(f"Cleaned up {len(stale_connections)} stale connections")
                
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Error in cleanup loop: {e}")
    
    async def _authenticate_websocket(self, websocket: WebSocket) -> Optional[str]:
        """Authenticate WebSocket connection."""
        try:
            # Get token from query parameters or headers
            token = websocket.query_params.get("token")
            if not token:
                token = websocket.headers.get("Authorization")
                if token and token.startswith("Bearer "):
                    token = token.replace("Bearer ", "")
            
            if not token:
                await websocket.close(code=1008, reason="Authentication required")
                return None
            
            # Verify token
            auth_manager = get_auth_manager()
            auth_token = auth_manager.token_manager.verify_token(token)
            
            if not auth_token or not auth_token.is_active:
                await websocket.close(code=1008, reason="Invalid token")
                return None
            
            return auth_token.user_id
            
        except Exception as e:
            logger.error(f"WebSocket authentication error: {e}")
            await websocket.close(code=1011, reason="Authentication error")
            return None
    
    async def chat_websocket(self, websocket: WebSocket):
        """Handle chat WebSocket connections."""
        user_id = await self._authenticate_websocket(websocket)
        if not user_id:
            return
        
        connection_id = await self.connect(websocket, user_id, "chat")
        
        try:
            while True:
                # Receive message
                data = await websocket.receive_text()
                
                try:
                    message = json.loads(data)
                    await self._handle_chat_message(connection_id, message)
                except json.JSONDecodeError:
                    await self.connections[connection_id].send_error("Invalid JSON")
                except Exception as e:
                    logger.error(f"Error handling chat message: {e}")
                    await self.connections[connection_id].send_error("Message processing error")
                
        except WebSocketDisconnect:
            await self._disconnect(connection_id)
        except Exception as e:
            logger.error(f"Chat WebSocket error: {e}")
            await self._disconnect(connection_id)
    
    async def notifications_websocket(self, websocket: WebSocket):
        """Handle notifications WebSocket connections."""
        user_id = await self._authenticate_websocket(websocket)
        if not user_id:
            return
        
        connection_id = await self.connect(websocket, user_id, "notifications")
        
        # Subscribe to user's notification channel
        self.subscribe_to_channel(connection_id, f"notifications:{user_id}")
        
        try:
            while True:
                # Keep connection alive
                await asyncio.sleep(1)
                
        except WebSocketDisconnect:
            await self._disconnect(connection_id)
        except Exception as e:
            logger.error(f"Notifications WebSocket error: {e}")
            await self._disconnect(connection_id)
    
    async def voice_websocket(self, websocket: WebSocket):
        """Handle voice WebSocket connections."""
        user_id = await self._authenticate_websocket(websocket)
        if not user_id:
            return
        
        connection_id = await self.connect(websocket, user_id, "voice")
        
        try:
            while True:
                # Receive voice data
                data = await websocket.receive_bytes()
                
                try:
                    await self._handle_voice_data(connection_id, data)
                except Exception as e:
                    logger.error(f"Error handling voice data: {e}")
                    await self.connections[connection_id].send_error("Voice processing error")
                
        except WebSocketDisconnect:
            await self._disconnect(connection_id)
        except Exception as e:
            logger.error(f"Voice WebSocket error: {e}")
            await self._disconnect(connection_id)
    
    async def analytics_websocket(self, websocket: WebSocket):
        """Handle analytics WebSocket connections."""
        user_id = await self._authenticate_websocket(websocket)
        if not user_id:
            return
        
        connection_id = await self.connect(websocket, user_id, "analytics")
        
        # Subscribe to user's analytics channel
        self.subscribe_to_channel(connection_id, f"analytics:{user_id}")
        
        try:
            while True:
                # Keep connection alive
                await asyncio.sleep(1)
                
        except WebSocketDisconnect:
            await self._disconnect(connection_id)
        except Exception as e:
            logger.error(f"Analytics WebSocket error: {e}")
            await self._disconnect(connection_id)
    
    async def _handle_chat_message(self, connection_id: str, message: Dict[str, Any]):
        """Handle incoming chat message."""
        connection = self.connections.get(connection_id)
        if not connection:
            return
        
        message_type = message.get("type")
        
        if message_type == "send_message":
            # Process chat message
            await self._process_chat_message(connection, message.get("data", {}))
        elif message_type == "subscribe":
            # Subscribe to channel
            channel = message.get("channel")
            if channel:
                self.subscribe_to_channel(connection_id, channel)
        elif message_type == "unsubscribe":
            # Unsubscribe from channel
            channel = message.get("channel")
            if channel:
                self.unsubscribe_from_channel(connection_id, channel)
        else:
            await connection.send_error(f"Unknown message type: {message_type}")
    
    async def _process_chat_message(self, connection: WebSocketConnection, data: Dict[str, Any]):
        """Process a chat message."""
        try:
            # Extract message data
            content = data.get("content", "")
            conversation_id = data.get("conversation_id")
            
            if not content:
                await connection.send_error("Message content required")
                return
            
            # TODO: Process message through AI system
            # For now, just echo back
            
            response_message = WebSocketMessage(
                type="message_response",
                data={
                    "conversation_id": conversation_id,
                    "content": f"Echo: {content}",
                    "timestamp": datetime.utcnow().isoformat(),
                    "user_id": connection.user_id
                },
                timestamp=datetime.utcnow().isoformat(),
                message_id=str(uuid.uuid4())
            )
            
            await connection.send_message(response_message)
            
        except Exception as e:
            logger.error(f"Error processing chat message: {e}")
            await connection.send_error("Message processing failed")
    
    async def _handle_voice_data(self, connection_id: str, data: bytes):
        """Handle incoming voice data."""
        connection = self.connections.get(connection_id)
        if not connection:
            return
        
        # TODO: Process voice data through AI system
        # For now, just acknowledge receipt
        
        await connection.send_json({
            "type": "voice_received",
            "data": {
                "size": len(data),
                "timestamp": datetime.utcnow().isoformat()
            }
        })


# Global WebSocket manager instance
websocket_manager = WebSocketManager()