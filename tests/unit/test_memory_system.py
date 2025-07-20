"""
Unit tests for MemorySystem - Three-tier memory architecture
"""

import pytest
import asyncio
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import json
import numpy as np

from src.core.memory_system import MemorySystem, WorkingMemory, EpisodicMemory, SemanticMemory
from src.data.models import InteractionRecord, MemoryEntry, UserContext


@pytest.mark.asyncio
class TestMemorySystem:
    """Unit tests for the complete memory system."""

    @pytest.fixture
    def memory_system(self):
        """Initialize MemorySystem with test configuration."""
        config = {
            "working_memory_capacity": 10,
            "episodic_memory_retention_days": 365,
            "semantic_memory_consolidation_threshold": 5,
            "embedding_dimension": 384,
            "similarity_threshold": 0.7
        }
        return MemorySystem(config=config)

    @pytest.fixture
    def sample_interaction(self):
        """Sample interaction for testing."""
        return InteractionRecord(
            id="interaction_123",
            user_input="I love discussing philosophy and ethics",
            ai_response="That's wonderful! Philosophy helps us understand ourselves better.",
            emotion_detected="intellectual_curiosity",
            emotion_confidence=0.87,
            sentiment_score=0.65,
            timestamp=datetime.now(timezone.utc),
            response_quality=8.5,
            user_satisfaction=8.0,
            topics=["philosophy", "ethics", "self_reflection"],
            metadata={
                "conversation_id": "conv_456",
                "session_duration": 1200,
                "user_engagement": "high"
            }
        )

    @pytest.fixture
    def sample_memories(self):
        """Sample memory entries for testing."""
        base_time = datetime.now(timezone.utc)
        return [
            MemoryEntry(
                id="mem_1",
                content="User enjoys morning conversations",
                memory_type="semantic",
                importance=0.8,
                emotional_valence=0.6,
                timestamp=base_time - timedelta(days=5),
                access_count=12,
                last_accessed=base_time - timedelta(hours=2),
                embedding=[0.1, 0.2, 0.3] * 128,  # 384-dim vector
                metadata={"pattern_strength": 0.9, "confidence": 0.85}
            ),
            MemoryEntry(
                id="mem_2",
                content="Shared experience watching sunset together",
                memory_type="episodic",
                importance=0.95,
                emotional_valence=0.9,
                timestamp=base_time - timedelta(days=2),
                access_count=5,
                last_accessed=base_time - timedelta(hours=6),
                embedding=[0.2, 0.3, 0.4] * 128,
                metadata={"vividness": 0.92, "emotional_intensity": 0.88}
            ),
            MemoryEntry(
                id="mem_3",
                content="User prefers philosophical discussions",
                memory_type="semantic",
                importance=0.7,
                emotional_valence=0.5,
                timestamp=base_time - timedelta(days=10),
                access_count=8,
                last_accessed=base_time - timedelta(days=1),
                embedding=[0.3, 0.4, 0.5] * 128,
                metadata={"topic_affinity": 0.88}
            )
        ]

    async def test_memory_storage_and_retrieval(self, memory_system, sample_interaction):
        """Test basic memory storage and retrieval functionality."""
        # Store interaction
        memory_id = await memory_system.store_interaction(sample_interaction)
        assert memory_id is not None
        assert len(memory_id) > 0

        # Retrieve by ID
        retrieved_memory = await memory_system.get_memory_by_id(memory_id)
        assert retrieved_memory is not None
        assert retrieved_memory.content == sample_interaction.user_input
        assert "philosophy" in retrieved_memory.metadata.get("topics", [])

        # Test retrieval of non-existent memory
        non_existent = await memory_system.get_memory_by_id("invalid_id")
        assert non_existent is None

    async def test_working_memory_capacity_management(self, memory_system):
        """Test working memory capacity limits and overflow handling."""
        # Fill working memory beyond capacity
        interactions = []
        for i in range(15):  # Exceed capacity of 10
            interaction = InteractionRecord(
                id=f"interaction_{i}",
                user_input=f"Test message {i}",
                ai_response=f"Response {i}",
                emotion_detected="neutral",
                emotion_confidence=0.7,
                sentiment_score=0.5,
                timestamp=datetime.now(timezone.utc) - timedelta(seconds=i*10),
                response_quality=7.0,
                user_satisfaction=7.0
            )
            interactions.append(interaction)
            await memory_system.store_interaction(interaction)

        # Check working memory size
        working_memory_size = await memory_system.get_working_memory_size()
        assert working_memory_size <= 10  # Should not exceed capacity

        # Verify oldest memories were moved to long-term storage
        recent_working_memories = await memory_system.get_working_memory_contents()
        assert len(recent_working_memories) == 10

        # Verify older memories are still accessible through search
        search_results = await memory_system.search_memories("Test message 0")
        assert len(search_results) > 0

    async def test_episodic_memory_consolidation(self, memory_system, sample_memories):
        """Test episodic memory consolidation process."""
        # Store episodic memories
        episodic_memory = sample_memories[1]  # Sunset memory
        await memory_system._store_episodic_memory(episodic_memory)

        # Simulate memory consolidation
        await memory_system.consolidate_memories()

        # Check if high-importance episodic memories are preserved
        consolidated_memories = await memory_system.get_episodic_memories(limit=10)
        sunset_memory = next((m for m in consolidated_memories if "sunset" in m.content), None)
        assert sunset_memory is not None
        assert sunset_memory.importance >= 0.9

        # Test memory decay for low-importance memories
        low_importance_memory = MemoryEntry(
            id="mem_low",
            content="Casual greeting exchange",
            memory_type="episodic",
            importance=0.2,
            emotional_valence=0.1,
            timestamp=datetime.now(timezone.utc) - timedelta(days=30),
            access_count=1,
            last_accessed=datetime.now(timezone.utc) - timedelta(days=29),
            embedding=[0.1] * 384
        )
        
        await memory_system._store_episodic_memory(low_importance_memory)
        await memory_system.decay_old_memories()

        # Low importance memory should be decayed or removed
        decayed_memory = await memory_system.get_memory_by_id("mem_low")
        assert decayed_memory is None or decayed_memory.importance < 0.1

    async def test_semantic_memory_pattern_extraction(self, memory_system):
        """Test semantic memory pattern extraction from repeated interactions."""
        # Create pattern of morning greetings
        morning_interactions = []
        for i in range(8):  # Above consolidation threshold
            interaction = InteractionRecord(
                id=f"morning_interaction_{i}",
                user_input="Good morning! How are you today?",
                ai_response="Good morning! I'm doing wonderful, thank you!",
                emotion_detected="cheerfulness",
                emotion_confidence=0.8,
                sentiment_score=0.7,
                timestamp=datetime.now(timezone.utc) - timedelta(days=i) + timedelta(hours=8),
                response_quality=8.0,
                user_satisfaction=8.0,
                topics=["greeting", "morning", "wellbeing"]
            )
            morning_interactions.append(interaction)
            await memory_system.store_interaction(interaction)

        # Trigger semantic memory consolidation
        await memory_system.extract_semantic_patterns()

        # Check if semantic pattern was extracted
        semantic_memories = await memory_system.get_semantic_memories()
        morning_pattern = next(
            (m for m in semantic_memories if "morning" in m.content.lower()), 
            None
        )
        assert morning_pattern is not None
        assert morning_pattern.memory_type == "semantic"
        assert morning_pattern.importance > 0.6

    async def test_memory_similarity_search(self, memory_system, sample_memories):
        """Test similarity-based memory retrieval."""
        # Store sample memories
        for memory in sample_memories:
            await memory_system._store_memory(memory)

        # Test semantic similarity search
        query = "I enjoy philosophical conversations"
        similar_memories = await memory_system.find_similar_memories(
            query, 
            similarity_threshold=0.5,
            limit=5
        )

        assert len(similar_memories) > 0
        
        # Should find philosophy-related memory
        philosophy_memory = next(
            (m for m in similar_memories if "philosophical" in m.content.lower()),
            None
        )
        assert philosophy_memory is not None
        assert philosophy_memory.similarity_score > 0.5

    async def test_contextual_memory_retrieval(self, memory_system, sample_memories):
        """Test context-aware memory retrieval."""
        # Store memories with different contexts
        for memory in sample_memories:
            await memory_system._store_memory(memory)

        # Test time-based context retrieval
        recent_memories = await memory_system.retrieve_relevant_memories(
            query="user preferences",
            context={
                "time_window": timedelta(days=7),
                "memory_types": ["semantic"],
                "min_importance": 0.6
            }
        )

        assert len(recent_memories) > 0
        for memory in recent_memories:
            assert memory.memory_type == "semantic"
            assert memory.importance >= 0.6
            assert memory.timestamp > datetime.now(timezone.utc) - timedelta(days=7)

    async def test_memory_importance_calculation(self, memory_system, sample_interaction):
        """Test memory importance scoring algorithm."""
        # Test high-importance interaction
        high_importance_interaction = InteractionRecord(
            id="high_importance",
            user_input="I love you and want to share my deepest feelings",
            ai_response="I'm deeply touched by your openness and trust",
            emotion_detected="love",
            emotion_confidence=0.95,
            sentiment_score=0.9,
            timestamp=datetime.now(timezone.utc),
            response_quality=9.5,
            user_satisfaction=9.5,
            topics=["emotional_intimacy", "vulnerability", "love"],
            metadata={"intimacy_level": "very_high", "emotional_intensity": 0.98}
        )

        memory_id = await memory_system.store_interaction(high_importance_interaction)
        stored_memory = await memory_system.get_memory_by_id(memory_id)

        # Should have high importance score
        assert stored_memory.importance > 0.8

        # Test low-importance interaction
        low_importance_interaction = InteractionRecord(
            id="low_importance",
            user_input="What time is it?",
            ai_response="It's 3:30 PM",
            emotion_detected="neutral",
            emotion_confidence=0.6,
            sentiment_score=0.0,
            timestamp=datetime.now(timezone.utc),
            response_quality=6.0,
            user_satisfaction=6.0,
            topics=["time_inquiry"],
            metadata={}
        )

        low_memory_id = await memory_system.store_interaction(low_importance_interaction)
        low_stored_memory = await memory_system.get_memory_by_id(low_memory_id)

        # Should have low importance score
        assert low_stored_memory.importance < 0.4

    async def test_memory_embedding_generation(self, memory_system):
        """Test memory embedding generation and similarity computation."""
        # Test embedding generation for different content types
        test_contents = [
            "I love discussing philosophy and deep topics",
            "Good morning! How are you today?",
            "I'm feeling sad about recent events",
            "That joke was really funny, I'm laughing so hard"
        ]

        embeddings = []
        for content in test_contents:
            embedding = await memory_system._generate_embedding(content)
            embeddings.append(embedding)
            
            # Verify embedding properties
            assert isinstance(embedding, (list, np.ndarray))
            assert len(embedding) == 384  # Expected dimension
            assert all(isinstance(x, (int, float)) for x in embedding)

        # Test similarity computation
        similarity_1_2 = memory_system._compute_similarity(embeddings[0], embeddings[1])
        similarity_1_1 = memory_system._compute_similarity(embeddings[0], embeddings[0])
        
        assert 0.0 <= similarity_1_2 <= 1.0
        assert similarity_1_1 == pytest.approx(1.0, abs=0.001)  # Self-similarity should be 1.0

    async def test_memory_access_tracking(self, memory_system, sample_memories):
        """Test memory access pattern tracking and frequency-based importance."""
        # Store memory
        memory = sample_memories[0]
        await memory_system._store_memory(memory)

        initial_access_count = memory.access_count

        # Access memory multiple times
        for _ in range(5):
            await memory_system.get_memory_by_id(memory.id)
            await asyncio.sleep(0.01)  # Small delay to ensure timestamp differences

        # Retrieve and check access tracking
        updated_memory = await memory_system.get_memory_by_id(memory.id)
        assert updated_memory.access_count > initial_access_count
        assert updated_memory.last_accessed > memory.last_accessed

        # Check if importance increased due to frequent access
        await memory_system.update_memory_importance()
        final_memory = await memory_system.get_memory_by_id(memory.id)
        assert final_memory.importance >= memory.importance

    async def test_memory_association_network(self, memory_system):
        """Test memory association and connection building."""
        # Create related memories
        related_interactions = [
            InteractionRecord(
                id="phil_1",
                user_input="I've been reading Plato's Republic",
                ai_response="That's fascinating! What aspects interest you most?",
                emotion_detected="intellectual_curiosity",
                emotion_confidence=0.8,
                sentiment_score=0.6,
                timestamp=datetime.now(timezone.utc) - timedelta(days=5),
                response_quality=8.0,
                user_satisfaction=8.0,
                topics=["philosophy", "plato", "republic", "reading"]
            ),
            InteractionRecord(
                id="phil_2",
                user_input="The allegory of the cave really makes me think",
                ai_response="It's such a powerful metaphor for knowledge and reality",
                emotion_detected="contemplation",
                emotion_confidence=0.85,
                sentiment_score=0.7,
                timestamp=datetime.now(timezone.utc) - timedelta(days=3),
                response_quality=8.5,
                user_satisfaction=8.5,
                topics=["philosophy", "plato", "allegory_of_cave", "metaphor"]
            ),
            InteractionRecord(
                id="phil_3",
                user_input="Do you think we can ever know absolute truth?",
                ai_response="That's one of the deepest questions in epistemology",
                emotion_detected="philosophical_wonder",
                emotion_confidence=0.9,
                sentiment_score=0.6,
                timestamp=datetime.now(timezone.utc) - timedelta(days=1),
                response_quality=9.0,
                user_satisfaction=9.0,
                topics=["philosophy", "epistemology", "truth", "knowledge"]
            )
        ]

        # Store interactions
        memory_ids = []
        for interaction in related_interactions:
            memory_id = await memory_system.store_interaction(interaction)
            memory_ids.append(memory_id)

        # Build associations
        await memory_system.build_memory_associations()

        # Test association retrieval
        for memory_id in memory_ids:
            associated_memories = await memory_system.get_associated_memories(
                memory_id, 
                association_strength_threshold=0.3
            )
            
            # Should find related philosophical memories
            assert len(associated_memories) > 0
            philosophy_associations = [
                m for m in associated_memories 
                if any(topic in ["philosophy", "plato"] for topic in m.metadata.get("topics", []))
            ]
            assert len(philosophy_associations) > 0

    async def test_memory_forgetting_mechanism(self, memory_system):
        """Test natural forgetting and memory decay mechanisms."""
        # Create old, unimportant memories
        old_memories = []
        base_time = datetime.now(timezone.utc) - timedelta(days=200)
        
        for i in range(10):
            memory = MemoryEntry(
                id=f"old_mem_{i}",
                content=f"Unimportant interaction {i}",
                memory_type="episodic",
                importance=0.1 + i * 0.02,  # Very low importance
                emotional_valence=0.0,
                timestamp=base_time - timedelta(days=i),
                access_count=1,
                last_accessed=base_time - timedelta(days=i),
                embedding=[0.1] * 384
            )
            old_memories.append(memory)
            await memory_system._store_memory(memory)

        # Apply forgetting mechanism
        await memory_system.apply_forgetting_curve()

        # Check memory decay
        for memory in old_memories:
            decayed_memory = await memory_system.get_memory_by_id(memory.id)
            if decayed_memory:  # Some may be completely forgotten
                assert decayed_memory.importance <= memory.importance
            # Very low importance memories should be forgotten completely
            if memory.importance < 0.15:
                assert decayed_memory is None

    async def test_memory_search_with_filters(self, memory_system, sample_memories):
        """Test advanced memory search with multiple filters."""
        # Store sample memories
        for memory in sample_memories:
            await memory_system._store_memory(memory)

        # Test multi-criteria search
        search_results = await memory_system.search_memories(
            query="user preferences",
            filters={
                "memory_type": "semantic",
                "importance_min": 0.6,
                "emotional_valence_min": 0.4,
                "date_range": {
                    "start": datetime.now(timezone.utc) - timedelta(days=15),
                    "end": datetime.now(timezone.utc)
                },
                "topic_tags": ["morning", "conversation"]
            },
            limit=5
        )

        # Verify all results meet criteria
        for result in search_results:
            assert result.memory_type == "semantic"
            assert result.importance >= 0.6
            assert result.emotional_valence >= 0.4
            assert result.timestamp >= datetime.now(timezone.utc) - timedelta(days=15)

    async def test_memory_serialization_and_persistence(self, memory_system, sample_memories):
        """Test memory serialization for persistence."""
        # Store memories
        for memory in sample_memories:
            await memory_system._store_memory(memory)

        # Test memory export
        exported_data = await memory_system.export_memories()
        assert isinstance(exported_data, dict)
        assert "memories" in exported_data
        assert "metadata" in exported_data
        assert len(exported_data["memories"]) == len(sample_memories)

        # Test memory import
        new_memory_system = MemorySystem()
        await new_memory_system.import_memories(exported_data)

        # Verify imported memories
        for original_memory in sample_memories:
            imported_memory = await new_memory_system.get_memory_by_id(original_memory.id)
            assert imported_memory is not None
            assert imported_memory.content == original_memory.content
            assert imported_memory.importance == original_memory.importance

    async def test_memory_system_performance(self, memory_system):
        """Test memory system performance under load."""
        import time
        
        # Generate large number of interactions
        interactions = []
        for i in range(100):
            interaction = InteractionRecord(
                id=f"perf_test_{i}",
                user_input=f"Performance test message {i}",
                ai_response=f"Performance test response {i}",
                emotion_detected="neutral",
                emotion_confidence=0.7,
                sentiment_score=0.5,
                timestamp=datetime.now(timezone.utc) - timedelta(seconds=i),
                response_quality=7.0,
                user_satisfaction=7.0
            )
            interactions.append(interaction)

        # Test storage performance
        start_time = time.time()
        storage_tasks = [memory_system.store_interaction(interaction) for interaction in interactions]
        await asyncio.gather(*storage_tasks)
        storage_time = time.time() - start_time

        assert storage_time < 10.0  # Should complete within 10 seconds

        # Test retrieval performance
        start_time = time.time()
        search_tasks = [
            memory_system.search_memories(f"test {i}", limit=5) 
            for i in range(0, 100, 10)
        ]
        search_results = await asyncio.gather(*search_tasks)
        retrieval_time = time.time() - start_time

        assert retrieval_time < 5.0  # Should complete within 5 seconds
        assert all(len(results) >= 0 for results in search_results)

    async def test_memory_consistency_validation(self, memory_system):
        """Test memory consistency and integrity validation."""
        # Create memories with potential consistency issues
        interaction = InteractionRecord(
            id="consistency_test",
            user_input="Test consistency",
            ai_response="Response",
            emotion_detected="joy",
            emotion_confidence=0.8,
            sentiment_score=0.7,
            timestamp=datetime.now(timezone.utc),
            response_quality=8.0,
            user_satisfaction=8.0
        )

        memory_id = await memory_system.store_interaction(interaction)
        
        # Manually introduce inconsistency (for testing)
        stored_memory = await memory_system.get_memory_by_id(memory_id)
        stored_memory.importance = 1.5  # Invalid importance > 1.0
        
        # Test consistency validation
        validation_result = await memory_system.validate_memory_consistency()
        assert validation_result["valid"] is False
        assert len(validation_result["issues"]) > 0
        
        # Test automatic correction
        await memory_system.repair_memory_inconsistencies()
        corrected_memory = await memory_system.get_memory_by_id(memory_id)
        assert 0.0 <= corrected_memory.importance <= 1.0