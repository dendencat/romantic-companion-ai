"""
Global pytest configuration and fixtures for backend testing
"""

import pytest
import asyncio
from typing import AsyncGenerator, Generator
from unittest.mock import Mock, AsyncMock
from datetime import datetime, timezone
import os
import tempfile

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession

# Import application components
from api.main import app
from database.connection import DatabaseConnection
from database.models import Base, User, Conversation, Message
from auth.authentication import AuthenticationManager
from src.core.affinity_engine import AffinityEngine
from src.core.emotion_processor import EmotionProcessor
from src.core.memory_system import MemorySystem
from src.core.personality_core import PersonalityCore
from src.data.models import UserContext, SystemConfiguration, UserProfile


# Configure test database
TEST_DATABASE_URL = "sqlite+aiosqlite:///./test.db"
TEST_SYNC_DATABASE_URL = "sqlite:///./test.db"


@pytest.fixture(scope="session")
def event_loop():
    """Create an instance of the default event loop for the test session."""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session")
async def async_engine():
    """Create async test database engine."""
    engine = create_async_engine(TEST_DATABASE_URL, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    await engine.dispose()


@pytest.fixture(scope="session")
def sync_engine():
    """Create sync test database engine for certain tests."""
    engine = create_engine(TEST_SYNC_DATABASE_URL, echo=False)
    Base.metadata.create_all(bind=engine)
    yield engine
    engine.dispose()


@pytest.fixture
async def async_session(async_engine) -> AsyncGenerator[AsyncSession, None]:
    """Create async database session for tests."""
    async_session_maker = sessionmaker(
        async_engine, 
        class_=AsyncSession, 
        expire_on_commit=False
    )
    async with async_session_maker() as session:
        yield session
        await session.rollback()


@pytest.fixture
def sync_session(sync_engine) -> Generator[Session, None, None]:
    """Create sync database session for tests."""
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=sync_engine)
    session = SessionLocal()
    yield session
    session.rollback()
    session.close()


@pytest.fixture
def test_client() -> TestClient:
    """Create FastAPI test client."""
    return TestClient(app)


@pytest.fixture
async def authenticated_client(test_client: TestClient, test_user: dict) -> TestClient:
    """Create authenticated test client with valid JWT token."""
    response = test_client.post(
        "/api/auth/login",
        json={"email": test_user["email"], "password": "testpassword123"}
    )
    token = response.json()["access_token"]
    test_client.headers = {"Authorization": f"Bearer {token}"}
    return test_client


@pytest.fixture
def mock_auth_manager() -> Mock:
    """Mock authentication manager."""
    auth_manager = Mock(spec=AuthenticationManager)
    auth_manager.create_access_token = Mock(return_value="test_token")
    auth_manager.verify_token = AsyncMock(return_value={"user_id": "test_user_id"})
    auth_manager.hash_password = Mock(return_value="hashed_password")
    auth_manager.verify_password = Mock(return_value=True)
    return auth_manager


@pytest.fixture
def test_user() -> dict:
    """Test user data."""
    return {
        "id": "test_user_123",
        "email": "test@example.com",
        "username": "testuser",
        "created_at": datetime.now(timezone.utc),
        "is_active": True,
        "preferences": {
            "language": "en",
            "timezone": "UTC",
            "theme": "light"
        }
    }


@pytest.fixture
def test_user_context() -> UserContext:
    """Test user context with complete system state."""
    return UserContext(
        user_id="test_user_123",
        personality=PersonalityProfile(
            extraversion=0.7,
            agreeableness=0.8,
            conscientiousness=0.75,
            neuroticism=0.3,
            openness=0.85
        ),
        memory=MemoryBank(
            working_memory=[],
            episodic_memory=[],
            semantic_memory={}
        ),
        affinity=AffinityState(
            emotional_connection=75.0,
            trust_level=80.0,
            intimacy=70.0,
            compatibility=85.0,
            attraction=75.0,
            commitment=70.0,
            shared_experiences=10,
            conflict_resolution=80.0
        ),
        emotional_state=EmotionalState(
            primary_emotion="joy",
            secondary_emotions=["contentment", "curiosity"],
            mood_stability=0.8,
            emotional_memory=[]
        ),
        conversation_history=[],
        preferences={
            "communication_style": "warm",
            "topic_interests": ["technology", "philosophy"],
            "boundaries": ["personal_space", "emotional_pace"]
        },
        metadata={
            "last_interaction": datetime.now(timezone.utc),
            "total_interactions": 100,
            "relationship_stage": "building_connection"
        }
    )


@pytest.fixture
def test_conversation() -> dict:
    """Test conversation data."""
    return {
        "id": "test_conv_123",
        "user_id": "test_user_123",
        "title": "Test Conversation",
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
        "messages": [
            {
                "id": "msg_1",
                "role": "user",
                "content": "Hello, how are you?",
                "timestamp": datetime.now(timezone.utc)
            },
            {
                "id": "msg_2",
                "role": "assistant",
                "content": "I'm doing wonderful! How are you feeling today?",
                "timestamp": datetime.now(timezone.utc),
                "metadata": {
                    "emotion": "joy",
                    "affinity_change": 2.0
                }
            }
        ],
        "metadata": {
            "total_messages": 2,
            "emotion_summary": {"joy": 1},
            "affinity_score": 77.0
        }
    }


@pytest.fixture
def mock_affinity_engine() -> Mock:
    """Mock affinity engine."""
    engine = Mock(spec=AffinityEngine)
    engine.calculate_affinity_change = Mock(return_value=2.0)
    engine.update_affinity = Mock(return_value={
        "emotional_connection": 77.0,
        "trust_level": 81.0,
        "intimacy": 71.0
    })
    engine.get_current_state = Mock(return_value={
        "emotional_connection": 75.0,
        "trust_level": 80.0,
        "intimacy": 70.0,
        "overall": 75.0
    })
    return engine


@pytest.fixture
def mock_emotion_processor() -> Mock:
    """Mock emotion processor."""
    processor = Mock(spec=EmotionProcessor)
    processor.detect_emotion = Mock(return_value={
        "primary": "joy",
        "confidence": 0.85,
        "secondary": ["contentment"]
    })
    processor.process_emotional_context = Mock(return_value={
        "current_emotion": "joy",
        "mood_trend": "positive",
        "emotional_stability": 0.8
    })
    return processor


@pytest.fixture
def mock_memory_system() -> Mock:
    """Mock memory system."""
    memory = Mock(spec=MemorySystem)
    memory.store_interaction = AsyncMock(return_value=True)
    memory.retrieve_relevant_memories = AsyncMock(return_value=[
        {
            "content": "Previous conversation about hobbies",
            "relevance": 0.8,
            "timestamp": datetime.now(timezone.utc)
        }
    ])
    memory.consolidate_memories = AsyncMock(return_value=True)
    return memory


@pytest.fixture
def mock_personality_core() -> Mock:
    """Mock personality core."""
    personality = Mock(spec=PersonalityCore)
    personality.get_response_style = Mock(return_value={
        "warmth": 0.8,
        "formality": 0.3,
        "humor": 0.6,
        "empathy": 0.9
    })
    personality.adapt_personality = Mock(return_value={
        "extraversion": 0.72,
        "agreeableness": 0.81,
        "changes": ["slight_increase_extraversion"]
    })
    return personality


@pytest.fixture
def system_configuration() -> SystemConfiguration:
    """Test system configuration."""
    return SystemConfiguration(
        max_context_length=4096,
        response_temperature=0.7,
        emotion_detection_enabled=True,
        personality_adaptation_rate=0.1,
        memory_consolidation_interval=3600,
        safety_filter_level="moderate",
        language_model="gpt-4",
        voice_enabled=True,
        analytics_enabled=True
    )


@pytest.fixture
def temp_upload_dir():
    """Create temporary directory for file uploads."""
    with tempfile.TemporaryDirectory() as temp_dir:
        yield temp_dir


@pytest.fixture
def mock_websocket():
    """Mock WebSocket connection."""
    ws = Mock()
    ws.accept = AsyncMock()
    ws.send_text = AsyncMock()
    ws.send_json = AsyncMock()
    ws.receive_text = AsyncMock(return_value='{"type": "message", "content": "Hello"}')
    ws.receive_json = AsyncMock(return_value={"type": "message", "content": "Hello"})
    ws.close = AsyncMock()
    return ws


@pytest.fixture(autouse=True)
async def cleanup_test_db():
    """Clean up test database after each test."""
    yield
    # Cleanup logic if needed
    if os.path.exists("./test.db"):
        try:
            os.remove("./test.db")
        except:
            pass


# Performance testing fixtures
@pytest.fixture
def performance_timer():
    """Timer for performance testing."""
    import time
    
    class Timer:
        def __init__(self):
            self.start_time = None
            self.end_time = None
            self.elapsed = None
        
        def start(self):
            self.start_time = time.perf_counter()
        
        def stop(self):
            self.end_time = time.perf_counter()
            self.elapsed = self.end_time - self.start_time
            return self.elapsed
    
    return Timer()


@pytest.fixture
def large_dataset():
    """Generate large dataset for performance testing."""
    return {
        "conversations": [
            {
                "id": f"conv_{i}",
                "messages": [
                    {
                        "role": "user" if j % 2 == 0 else "assistant",
                        "content": f"Message {j} in conversation {i}",
                        "timestamp": datetime.now(timezone.utc)
                    }
                    for j in range(100)
                ]
            }
            for i in range(100)
        ],
        "users": [
            {
                "id": f"user_{i}",
                "email": f"user{i}@example.com",
                "username": f"user{i}"
            }
            for i in range(1000)
        ]
    }


# Custom pytest markers
def pytest_configure(config):
    config.addinivalue_line(
        "markers", "unit: mark test as a unit test"
    )
    config.addinivalue_line(
        "markers", "integration: mark test as an integration test"
    )
    config.addinivalue_line(
        "markers", "e2e: mark test as an end-to-end test"
    )
    config.addinivalue_line(
        "markers", "performance: mark test as a performance test"
    )
    config.addinivalue_line(
        "markers", "security: mark test as a security test"
    )