"""
Unit tests for ResponseGenerator - Core AI response generation logic
"""

import pytest
import asyncio
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import json

from src.core.response_generator import ResponseGenerator
from src.core.memory_system import MemorySystem
from src.core.affinity_engine import AffinityEngine
from src.core.emotion_processor import EmotionProcessor
from src.data.models import UserContext, PersonalityProfile, InteractionRecord


@pytest.mark.asyncio
class TestResponseGenerator:
    """Unit tests for response generation functionality."""

    @pytest.fixture
    def mock_dependencies(self):
        """Mock all external dependencies."""
        return {
            'memory_system': Mock(spec=MemorySystem),
            'affinity_engine': Mock(spec=AffinityEngine),
            'emotion_processor': Mock(spec=EmotionProcessor),
            'llm_client': Mock(),
            'personality_adapter': Mock()
        }

    @pytest.fixture
    def sample_user_context(self):
        """Sample user context for testing."""
        return UserContext(
            user_id="test_user_123",
            personality=PersonalityProfile(
                id="personality_123",
                name="Test Companion",
                traits={
                    "extraversion": 75,
                    "agreeableness": 80,
                    "conscientiousness": 70,
                    "neuroticism": 30,
                    "openness": 85
                },
                preferences={
                    "communication_style": "warm",
                    "topic_interests": ["technology", "philosophy"],
                    "humor_style": "playful",
                    "intimacy_level": "moderate"
                },
                adaptation_rules={
                    "learning_rate": 0.1,
                    "adaptation_threshold": 0.05,
                    "max_personality_shift": 10
                },
                version="1.0.0",
                created_at=datetime.now(timezone.utc),
                last_updated=datetime.now(timezone.utc)
            ),
            affinity={
                "emotional_connection": 72.5,
                "trust_level": 68.0,
                "intimacy": 55.0,
                "compatibility": 82.0,
                "attraction": 45.0,
                "commitment": 38.0,
                "shared_experiences": 15,
                "conflict_resolution": 65.0
            },
            conversation_history=[
                {"role": "user", "content": "Hello, how are you?", "timestamp": "2024-01-01T10:00:00Z"},
                {"role": "assistant", "content": "I'm doing wonderfully! How about you?", "timestamp": "2024-01-01T10:00:05Z"}
            ],
            session_context={
                "current_mood": "cheerful",
                "conversation_stage": "building_connection",
                "last_interaction": datetime.now(timezone.utc) - timedelta(minutes=5)
            }
        )

    @pytest.fixture
    def response_generator(self, mock_dependencies):
        """Initialize ResponseGenerator with mocked dependencies."""
        return ResponseGenerator(
            memory_system=mock_dependencies['memory_system'],
            affinity_engine=mock_dependencies['affinity_engine'],
            emotion_processor=mock_dependencies['emotion_processor'],
            llm_client=mock_dependencies['llm_client'],
            personality_adapter=mock_dependencies['personality_adapter']
        )

    async def test_basic_response_generation(self, response_generator, sample_user_context, mock_dependencies):
        """Test basic response generation functionality."""
        # Setup mocks
        mock_dependencies['emotion_processor'].detect_emotion.return_value = {
            "primary": "curiosity",
            "intensity": 0.7,
            "valence": 0.5,
            "arousal": 0.6,
            "confidence": 0.85
        }
        
        mock_dependencies['memory_system'].retrieve_relevant_memories.return_value = [
            {
                "content": "User likes discussing technology",
                "relevance_score": 0.9,
                "timestamp": datetime.now(timezone.utc) - timedelta(hours=2)
            }
        ]
        
        mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
            "content": "That's a fascinating question about AI consciousness! I've been thinking about this topic myself.",
            "reasoning": "Drew on user's interest in technology and philosophy",
            "confidence": 0.92
        })
        
        # Test response generation
        user_input = "What do you think about AI consciousness?"
        
        result = await response_generator.generate_response(
            user_input=user_input,
            user_context=sample_user_context
        )
        
        # Assertions
        assert result is not None
        assert "content" in result
        assert "emotion" in result
        assert "affinity_impact" in result
        assert len(result["content"]) > 0
        
        # Verify methods were called
        mock_dependencies['emotion_processor'].detect_emotion.assert_called_once_with(user_input)
        mock_dependencies['memory_system'].retrieve_relevant_memories.assert_called_once()

    async def test_personality_influenced_response(self, response_generator, sample_user_context, mock_dependencies):
        """Test that personality traits influence response generation."""
        # Setup different personality scenarios
        personality_scenarios = [
            {
                "traits": {"extraversion": 90, "openness": 85},
                "expected_style": "enthusiastic and curious"
            },
            {
                "traits": {"agreeableness": 95, "conscientiousness": 80},
                "expected_style": "supportive and thoughtful"
            },
            {
                "traits": {"neuroticism": 20, "extraversion": 70},
                "expected_style": "confident and outgoing"
            }
        ]
        
        for scenario in personality_scenarios:
            # Update personality traits
            sample_user_context.personality.traits.update(scenario["traits"])
            
            mock_dependencies['personality_adapter'].adapt_response_style.return_value = {
                "tone": scenario["expected_style"],
                "vocabulary_level": "moderate",
                "emotional_expressiveness": "high"
            }
            
            mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
                "content": f"Response in {scenario['expected_style']} style",
                "style_applied": scenario["expected_style"]
            })
            
            result = await response_generator.generate_response(
                user_input="Tell me about your day",
                user_context=sample_user_context
            )
            
            # Verify personality adaptation was applied
            mock_dependencies['personality_adapter'].adapt_response_style.assert_called()
            assert scenario["expected_style"] in result["content"]

    async def test_emotion_contextual_response(self, response_generator, sample_user_context, mock_dependencies):
        """Test response adaptation based on detected user emotion."""
        emotion_scenarios = [
            {
                "user_emotion": {"primary": "sadness", "intensity": 0.8, "valence": -0.7},
                "expected_response_tone": "supportive"
            },
            {
                "user_emotion": {"primary": "joy", "intensity": 0.9, "valence": 0.8},
                "expected_response_tone": "celebratory"
            },
            {
                "user_emotion": {"primary": "anxiety", "intensity": 0.6, "valence": -0.4},
                "expected_response_tone": "reassuring"
            }
        ]
        
        for scenario in emotion_scenarios:
            mock_dependencies['emotion_processor'].detect_emotion.return_value = scenario["user_emotion"]
            
            mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
                "content": f"I understand you're feeling {scenario['user_emotion']['primary']}. Let me help.",
                "emotional_tone": scenario["expected_response_tone"]
            })
            
            result = await response_generator.generate_response(
                user_input="I'm having a tough day",
                user_context=sample_user_context
            )
            
            # Verify emotional adaptation
            assert result["emotion"]["tone"] == scenario["expected_response_tone"]
            assert scenario["user_emotion"]["primary"] in result["content"].lower()

    async def test_memory_integration(self, response_generator, sample_user_context, mock_dependencies):
        """Test integration of relevant memories into response generation."""
        # Setup memory scenarios
        relevant_memories = [
            {
                "content": "User mentioned loving hiking last week",
                "relevance_score": 0.9,
                "memory_type": "episodic",
                "timestamp": datetime.now(timezone.utc) - timedelta(days=7)
            },
            {
                "content": "User prefers morning conversations",
                "relevance_score": 0.7,
                "memory_type": "semantic",
                "timestamp": datetime.now(timezone.utc) - timedelta(days=3)
            }
        ]
        
        mock_dependencies['memory_system'].retrieve_relevant_memories.return_value = relevant_memories
        
        mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
            "content": "I remember you mentioned loving hiking! How was your recent outdoor adventure?",
            "memories_used": ["hiking preference", "outdoor activities"]
        })
        
        result = await response_generator.generate_response(
            user_input="I went on a great adventure today",
            user_context=sample_user_context
        )
        
        # Verify memory integration
        assert "memories_integrated" in result
        assert len(result["memories_integrated"]) > 0
        assert "hiking" in result["content"].lower()
        
        # Verify memory retrieval was called with correct parameters
        memory_call_args = mock_dependencies['memory_system'].retrieve_relevant_memories.call_args
        assert "adventure" in memory_call_args[0][0].lower()

    async def test_affinity_impact_calculation(self, response_generator, sample_user_context, mock_dependencies):
        """Test calculation of affinity impact from interactions."""
        # Setup affinity scenarios
        interaction_scenarios = [
            {
                "user_input": "I really appreciate your thoughtfulness",
                "expected_affinity_change": {"emotional_connection": 3.0, "trust_level": 2.0}
            },
            {
                "user_input": "That wasn't very helpful",
                "expected_affinity_change": {"emotional_connection": -1.5, "trust_level": -0.5}
            },
            {
                "user_input": "You always understand me so well",
                "expected_affinity_change": {"emotional_connection": 4.0, "intimacy": 2.5}
            }
        ]
        
        for scenario in interaction_scenarios:
            mock_dependencies['affinity_engine'].calculate_affinity_change.return_value = Mock(
                **scenario["expected_affinity_change"]
            )
            
            mock_dependencies['emotion_processor'].detect_emotion.return_value = {
                "primary": "gratitude" if "appreciate" in scenario["user_input"] else "disappointment",
                "intensity": 0.7
            }
            
            result = await response_generator.generate_response(
                user_input=scenario["user_input"],
                user_context=sample_user_context
            )
            
            # Verify affinity calculations
            assert "affinity_impact" in result
            for dimension, expected_change in scenario["expected_affinity_change"].items():
                assert abs(getattr(result["affinity_impact"], dimension) - expected_change) < 0.1

    async def test_conversation_history_context(self, response_generator, sample_user_context, mock_dependencies):
        """Test utilization of conversation history for context."""
        # Extended conversation history
        sample_user_context.conversation_history.extend([
            {"role": "user", "content": "I've been learning Python programming", "timestamp": "2024-01-01T11:00:00Z"},
            {"role": "assistant", "content": "That's exciting! What aspect interests you most?", "timestamp": "2024-01-01T11:00:05Z"},
            {"role": "user", "content": "I'm working on a machine learning project", "timestamp": "2024-01-01T11:05:00Z"}
        ])
        
        mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
            "content": "Building on our earlier discussion about Python, machine learning is such a powerful field!",
            "context_utilized": ["python_programming", "machine_learning_interest"]
        })
        
        result = await response_generator.generate_response(
            user_input="Can you help me with data preprocessing?",
            user_context=sample_user_context
        )
        
        # Verify conversation context usage
        assert "context_utilized" in result
        assert "python" in result["content"].lower()
        assert "machine learning" in result["content"].lower()

    async def test_response_quality_validation(self, response_generator, sample_user_context, mock_dependencies):
        """Test response quality validation and improvement."""
        # Test low-quality response handling
        mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
            "content": "Ok.",
            "confidence": 0.3  # Low confidence
        })
        
        # Mock quality validator
        with patch.object(response_generator, '_validate_response_quality') as mock_validator:
            mock_validator.return_value = {
                "quality_score": 0.4,  # Below threshold
                "issues": ["too_short", "lacks_emotional_depth"],
                "improvements": ["add_empathy", "ask_follow_up"]
            }
            
            # Mock regeneration with improvements
            mock_dependencies['llm_client'].generate_response.side_effect = [
                {"content": "Ok.", "confidence": 0.3},  # First low-quality attempt
                {"content": "I understand that can be challenging. How are you feeling about it?", "confidence": 0.85}  # Improved
            ]
            
            result = await response_generator.generate_response(
                user_input="I had a difficult conversation with my friend",
                user_context=sample_user_context
            )
            
            # Verify quality improvement process
            assert len(result["content"]) > 20  # Not just "Ok."
            assert "challenging" in result["content"].lower()
            assert result["quality_score"] > 0.7

    async def test_conversation_stage_adaptation(self, response_generator, sample_user_context, mock_dependencies):
        """Test response adaptation based on conversation stage."""
        stage_scenarios = [
            {
                "stage": "initial_meeting",
                "expected_elements": ["introduction", "getting_to_know", "curiosity"]
            },
            {
                "stage": "building_connection",
                "expected_elements": ["shared_interests", "deeper_questions", "empathy"]
            },
            {
                "stage": "developing_trust",
                "expected_elements": ["vulnerability", "support", "understanding"]
            }
        ]
        
        for scenario in stage_scenarios:
            sample_user_context.session_context["conversation_stage"] = scenario["stage"]
            
            mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
                "content": f"Response appropriate for {scenario['stage']} with {', '.join(scenario['expected_elements'])}",
                "stage_elements": scenario["expected_elements"]
            })
            
            result = await response_generator.generate_response(
                user_input="Tell me more about yourself",
                user_context=sample_user_context
            )
            
            # Verify stage-appropriate content
            assert "stage_adaptation" in result
            for element in scenario["expected_elements"]:
                assert element in result["content"].lower()

    async def test_error_handling_and_fallbacks(self, response_generator, sample_user_context, mock_dependencies):
        """Test error handling and fallback mechanisms."""
        # Test LLM service failure
        mock_dependencies['llm_client'].generate_response = AsyncMock(
            side_effect=Exception("LLM service unavailable")
        )
        
        result = await response_generator.generate_response(
            user_input="Hello there!",
            user_context=sample_user_context
        )
        
        # Verify fallback response
        assert result is not None
        assert "content" in result
        assert len(result["content"]) > 0
        assert result["fallback_used"] is True
        assert "I'm experiencing some technical difficulties" in result["content"]

    async def test_response_personalization_depth(self, response_generator, sample_user_context, mock_dependencies):
        """Test depth of response personalization."""
        # Setup rich user context
        sample_user_context.affinity["emotional_connection"] = 85.0
        sample_user_context.conversation_history.extend([
            {"role": "user", "content": "I love stargazing", "timestamp": "2024-01-01T09:00:00Z"},
            {"role": "user", "content": "My favorite season is autumn", "timestamp": "2024-01-01T09:30:00Z"}
        ])
        
        mock_dependencies['memory_system'].retrieve_relevant_memories.return_value = [
            {"content": "User enjoys astronomy and space topics", "relevance_score": 0.95},
            {"content": "User feels most peaceful in nature", "relevance_score": 0.88}
        ]
        
        mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
            "content": "I remember how much you love stargazing! This autumn evening would be perfect for it. The crisp air makes the stars seem so much brighter.",
            "personalization_elements": ["memory_reference", "seasonal_preference", "hobby_acknowledgment"]
        })
        
        result = await response_generator.generate_response(
            user_input="It's such a beautiful night",
            user_context=sample_user_context
        )
        
        # Verify deep personalization
        assert "personalization_depth" in result
        assert result["personalization_depth"] > 0.8
        assert "stargazing" in result["content"].lower()
        assert "autumn" in result["content"].lower()

    async def test_concurrent_response_generation(self, response_generator, sample_user_context, mock_dependencies):
        """Test handling of concurrent response generation requests."""
        # Setup mock for concurrent calls
        call_count = 0
        
        async def mock_generate_with_delay(*args, **kwargs):
            nonlocal call_count
            call_count += 1
            await asyncio.sleep(0.1)  # Simulate processing time
            return {
                "content": f"Response {call_count}",
                "request_id": call_count
            }
        
        mock_dependencies['llm_client'].generate_response = mock_generate_with_delay
        
        # Generate multiple concurrent requests
        tasks = []
        for i in range(5):
            task = response_generator.generate_response(
                user_input=f"Message {i}",
                user_context=sample_user_context
            )
            tasks.append(task)
        
        results = await asyncio.gather(*tasks)
        
        # Verify all requests completed successfully
        assert len(results) == 5
        for i, result in enumerate(results):
            assert result is not None
            assert "content" in result
            assert f"Response {i+1}" in result["content"]

    async def test_response_caching_mechanism(self, response_generator, sample_user_context, mock_dependencies):
        """Test response caching for similar inputs."""
        # Enable caching for test
        response_generator._enable_caching = True
        
        mock_dependencies['llm_client'].generate_response = AsyncMock(return_value={
            "content": "This is a cached response about weather",
            "cached": False
        })
        
        # First request
        result1 = await response_generator.generate_response(
            user_input="How's the weather today?",
            user_context=sample_user_context
        )
        
        # Similar request should use cache
        result2 = await response_generator.generate_response(
            user_input="What's the weather like today?",
            user_context=sample_user_context
        )
        
        # Verify caching behavior
        assert result1["content"] == result2["content"]
        assert mock_dependencies['llm_client'].generate_response.call_count == 1  # Only called once

    async def test_response_streaming_capability(self, response_generator, sample_user_context, mock_dependencies):
        """Test streaming response generation capability."""
        # Mock streaming response
        async def mock_stream_response(*args, **kwargs):
            chunks = [
                {"chunk": "I'm thinking about", "complete": False},
                {"chunk": " your question and", "complete": False},
                {"chunk": " here's what I believe...", "complete": True}
            ]
            for chunk in chunks:
                yield chunk
        
        mock_dependencies['llm_client'].stream_response = mock_stream_response
        
        # Test streaming
        stream = response_generator.generate_response_stream(
            user_input="What do you think about life?",
            user_context=sample_user_context
        )
        
        chunks = []
        async for chunk in stream:
            chunks.append(chunk)
        
        # Verify streaming functionality
        assert len(chunks) == 3
        assert not chunks[0]["complete"]
        assert not chunks[1]["complete"]
        assert chunks[2]["complete"]
        
        # Verify complete message reconstruction
        complete_message = "".join([chunk["chunk"] for chunk in chunks])
        assert "thinking about your question" in complete_message