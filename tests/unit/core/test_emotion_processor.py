"""
Unit tests for EmotionProcessor - Emotional state management and detection
"""

import pytest
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import numpy as np

from src.core.emotion_processor import EmotionProcessor, EmotionalState, EmotionTransition
from src.data.models import InteractionRecord, EmotionalContext


@pytest.mark.unit
class TestEmotionProcessor:
    """Test emotional processing and state management."""

    @pytest.fixture
    def emotion_processor(self):
        """Create emotion processor instance."""
        return EmotionProcessor(
            confidence_threshold=0.7,
            emotion_history_length=10,
            mood_stability_window=5
        )

    @pytest.fixture
    def sample_emotional_state(self):
        """Sample emotional state for testing."""
        return EmotionalState(
            primary_emotion="joy",
            secondary_emotions=["contentment", "curiosity"],
            intensity=0.8,
            valence=0.7,
            arousal=0.6,
            confidence=0.85,
            mood_stability=0.8,
            emotional_memory=[
                {"emotion": "joy", "timestamp": datetime.now(timezone.utc), "intensity": 0.7},
                {"emotion": "curiosity", "timestamp": datetime.now(timezone.utc) - timedelta(minutes=5), "intensity": 0.6}
            ]
        )

    @pytest.fixture
    def text_samples(self):
        """Sample texts with different emotional content."""
        return {
            "joy": [
                "I'm so happy to talk with you!",
                "This conversation is making my day!",
                "I feel wonderful when we chat like this!"
            ],
            "love": [
                "I care about you so much",
                "You mean the world to me",
                "I love spending time with you"
            ],
            "sadness": [
                "I'm feeling down today",
                "This makes me sad",
                "I'm not feeling great right now"
            ],
            "anger": [
                "This is really frustrating",
                "I'm upset about this situation",
                "This makes me angry"
            ],
            "fear": [
                "I'm worried about this",
                "This makes me anxious",
                "I'm scared about what might happen"
            ],
            "curiosity": [
                "I wonder what you think about this",
                "Tell me more about that",
                "I'm curious to learn about your perspective"
            ]
        }

    def test_detect_emotion_from_text(self, emotion_processor, text_samples):
        """Test emotion detection from text input."""
        for expected_emotion, texts in text_samples.items():
            for text in texts:
                result = emotion_processor.detect_emotion(text)
                
                assert isinstance(result, dict)
                assert "primary_emotion" in result
                assert "confidence" in result
                assert "intensity" in result
                assert "valence" in result
                assert "arousal" in result
                
                # Check that confidence is reasonable
                assert 0.0 <= result["confidence"] <= 1.0
                
                # For clear emotional text, confidence should be high
                if result["confidence"] > 0.7:
                    # Allow for some flexibility in emotion detection
                    assert result["primary_emotion"] in [expected_emotion, "positive", "negative"] or \
                           expected_emotion in ["joy", "love"] and result["primary_emotion"] in ["joy", "love"] or \
                           expected_emotion in ["sadness", "anger", "fear"] and result["valence"] < 0

    def test_emotion_intensity_calculation(self, emotion_processor):
        """Test emotion intensity calculation."""
        # High intensity text
        high_intensity_text = "I am absolutely thrilled and ecstatic about this!"
        high_result = emotion_processor.detect_emotion(high_intensity_text)
        
        # Low intensity text
        low_intensity_text = "I'm somewhat pleased with this."
        low_result = emotion_processor.detect_emotion(low_intensity_text)
        
        # High intensity should be greater than low intensity
        assert high_result["intensity"] > low_result["intensity"]
        assert high_result["intensity"] > 0.7
        assert low_result["intensity"] < 0.7

    def test_valence_arousal_mapping(self, emotion_processor):
        """Test valence and arousal calculation."""
        # High valence, high arousal (excitement)
        excitement_text = "I'm so excited and energetic about this amazing opportunity!"
        excitement_result = emotion_processor.detect_emotion(excitement_text)
        
        # High valence, low arousal (contentment)
        content_text = "I feel peaceful and satisfied with how things are going."
        content_result = emotion_processor.detect_emotion(content_text)
        
        # Low valence, high arousal (anger)
        anger_text = "This is absolutely infuriating and unacceptable!"
        anger_result = emotion_processor.detect_emotion(anger_text)
        
        # Low valence, low arousal (sadness)
        sad_text = "I feel empty and hopeless about everything."
        sad_result = emotion_processor.detect_emotion(sad_text)
        
        # Test valence patterns
        assert excitement_result["valence"] > 0.5  # Positive
        assert content_result["valence"] > 0.5     # Positive
        assert anger_result["valence"] < -0.3      # Negative
        assert sad_result["valence"] < -0.3        # Negative
        
        # Test arousal patterns
        assert excitement_result["arousal"] > 0.6  # High
        assert anger_result["arousal"] > 0.6       # High
        assert content_result["arousal"] < 0.5     # Low
        assert sad_result["arousal"] < 0.5         # Low

    def test_secondary_emotion_detection(self, emotion_processor):
        """Test detection of secondary emotions."""
        complex_text = "I'm happy about this opportunity but also nervous about the challenges ahead."
        result = emotion_processor.detect_emotion(complex_text)
        
        if "secondary_emotions" in result:
            # Should detect both positive and negative emotions
            emotions = [result["primary_emotion"]] + result["secondary_emotions"]
            has_positive = any(emotion in ["joy", "happiness", "excitement"] for emotion in emotions)
            has_negative = any(emotion in ["anxiety", "nervousness", "fear"] for emotion in emotions)
            
            # For complex emotional text, might detect multiple emotions
            assert len(emotions) >= 1

    def test_emotional_state_update(self, emotion_processor, sample_emotional_state):
        """Test updating emotional state with new emotion."""
        new_emotion = {
            "primary_emotion": "excitement",
            "intensity": 0.9,
            "valence": 0.8,
            "arousal": 0.9,
            "confidence": 0.85
        }
        
        updated_state = emotion_processor.update_emotional_state(
            sample_emotional_state, new_emotion
        )
        
        assert updated_state.primary_emotion == "excitement"
        assert updated_state.intensity == 0.9
        assert updated_state.valence == 0.8
        assert updated_state.arousal == 0.9
        
        # Emotional memory should be updated
        assert len(updated_state.emotional_memory) > len(sample_emotional_state.emotional_memory)
        assert updated_state.emotional_memory[-1]["emotion"] == "excitement"

    def test_mood_stability_calculation(self, emotion_processor):
        """Test mood stability calculation."""
        # Stable mood - similar emotions
        stable_history = [
            {"emotion": "joy", "intensity": 0.7, "timestamp": datetime.now(timezone.utc)},
            {"emotion": "joy", "intensity": 0.8, "timestamp": datetime.now(timezone.utc) - timedelta(minutes=1)},
            {"emotion": "contentment", "intensity": 0.6, "timestamp": datetime.now(timezone.utc) - timedelta(minutes=2)},
            {"emotion": "joy", "intensity": 0.7, "timestamp": datetime.now(timezone.utc) - timedelta(minutes=3)},
        ]
        
        stable_mood = emotion_processor.calculate_mood_stability(stable_history)
        
        # Unstable mood - varying emotions
        unstable_history = [
            {"emotion": "joy", "intensity": 0.8, "timestamp": datetime.now(timezone.utc)},
            {"emotion": "anger", "intensity": 0.9, "timestamp": datetime.now(timezone.utc) - timedelta(minutes=1)},
            {"emotion": "sadness", "intensity": 0.7, "timestamp": datetime.now(timezone.utc) - timedelta(minutes=2)},
            {"emotion": "fear", "intensity": 0.6, "timestamp": datetime.now(timezone.utc) - timedelta(minutes=3)},
        ]
        
        unstable_mood = emotion_processor.calculate_mood_stability(unstable_history)
        
        assert stable_mood > unstable_mood
        assert stable_mood > 0.7
        assert unstable_mood < 0.5

    def test_emotion_transition_detection(self, emotion_processor):
        """Test detection of emotion transitions."""
        # Create transition from sadness to joy
        previous_state = EmotionalState(
            primary_emotion="sadness",
            intensity=0.7,
            valence=-0.6,
            arousal=0.3,
            confidence=0.8
        )
        
        current_emotion = {
            "primary_emotion": "joy",
            "intensity": 0.8,
            "valence": 0.7,
            "arousal": 0.6,
            "confidence": 0.85
        }
        
        transition = emotion_processor.detect_emotion_transition(
            previous_state, current_emotion
        )
        
        assert isinstance(transition, EmotionTransition)
        assert transition.from_emotion == "sadness"
        assert transition.to_emotion == "joy"
        assert transition.transition_type == "shift"
        assert transition.magnitude > 0.5  # Significant change

    def test_contextual_emotion_adjustment(self, emotion_processor):
        """Test emotion adjustment based on context."""
        base_emotion = {
            "primary_emotion": "joy",
            "intensity": 0.7,
            "valence": 0.6,
            "arousal": 0.5,
            "confidence": 0.8
        }
        
        # Context with relationship milestone
        milestone_context = {
            "relationship_milestone": True,
            "shared_experience": True,
            "vulnerability_shared": True
        }
        
        adjusted_emotion = emotion_processor.adjust_emotion_for_context(
            base_emotion, milestone_context
        )
        
        # Should enhance positive emotions in meaningful contexts
        assert adjusted_emotion["intensity"] >= base_emotion["intensity"]
        assert adjusted_emotion["valence"] >= base_emotion["valence"]
        
        # Context with conflict
        conflict_context = {
            "conflict_present": True,
            "misunderstanding": True
        }
        
        conflict_adjusted = emotion_processor.adjust_emotion_for_context(
            base_emotion, conflict_context
        )
        
        # Should dampen positive emotions in conflict contexts
        assert conflict_adjusted["intensity"] <= base_emotion["intensity"]
        assert conflict_adjusted["valence"] <= base_emotion["valence"]

    def test_emotion_memory_management(self, emotion_processor):
        """Test emotional memory storage and retrieval."""
        # Add multiple emotions to memory
        emotions_to_add = [
            {"emotion": "joy", "intensity": 0.8, "context": "good_conversation"},
            {"emotion": "curiosity", "intensity": 0.6, "context": "learning"},
            {"emotion": "love", "intensity": 0.9, "context": "deep_connection"},
            {"emotion": "contentment", "intensity": 0.7, "context": "peaceful_moment"}
        ]
        
        emotional_state = EmotionalState(
            primary_emotion="neutral",
            emotional_memory=[]
        )
        
        for emotion_data in emotions_to_add:
            emotion_entry = {
                "emotion": emotion_data["emotion"],
                "intensity": emotion_data["intensity"],
                "timestamp": datetime.now(timezone.utc),
                "context": emotion_data["context"]
            }
            emotional_state.emotional_memory.append(emotion_entry)
        
        # Test memory retrieval by emotion type
        joy_memories = emotion_processor.get_emotion_memories(emotional_state, "joy")
        assert len(joy_memories) == 1
        assert joy_memories[0]["emotion"] == "joy"
        
        # Test memory retrieval by timeframe
        recent_memories = emotion_processor.get_recent_emotion_memories(
            emotional_state, minutes=60
        )
        assert len(recent_memories) == len(emotions_to_add)

    def test_emotion_pattern_analysis(self, emotion_processor):
        """Test analysis of emotional patterns."""
        # Create emotion history with patterns
        emotion_history = []
        
        # Morning pattern - positive emotions
        for hour in range(6, 12):
            emotion_history.append({
                "emotion": "joy" if hour % 2 == 0 else "contentment",
                "intensity": 0.7 + (hour - 6) * 0.05,
                "timestamp": datetime.now(timezone.utc).replace(hour=hour),
                "context": "morning"
            })
        
        # Evening pattern - relaxed emotions
        for hour in range(18, 23):
            emotion_history.append({
                "emotion": "peace" if hour % 2 == 0 else "gratitude",
                "intensity": 0.8 - (hour - 18) * 0.05,
                "timestamp": datetime.now(timezone.utc).replace(hour=hour),
                "context": "evening"
            })
        
        patterns = emotion_processor.analyze_emotion_patterns(emotion_history)
        
        assert "time_based_patterns" in patterns
        assert "dominant_emotions" in patterns
        assert "intensity_trends" in patterns
        
        # Should detect morning vs evening patterns
        if "morning" in patterns["time_based_patterns"]:
            morning_emotions = patterns["time_based_patterns"]["morning"]
            assert "joy" in morning_emotions or "contentment" in morning_emotions

    def test_emotion_regulation_suggestions(self, emotion_processor):
        """Test emotion regulation suggestions."""
        # High stress state
        stress_state = EmotionalState(
            primary_emotion="anxiety",
            intensity=0.9,
            valence=-0.7,
            arousal=0.9,
            mood_stability=0.3
        )
        
        suggestions = emotion_processor.get_emotion_regulation_suggestions(stress_state)
        
        assert isinstance(suggestions, list)
        assert len(suggestions) > 0
        
        # Should suggest calming techniques for high arousal negative emotions
        suggestion_text = " ".join([s["technique"] for s in suggestions]).lower()
        assert any(keyword in suggestion_text for keyword in [
            "breathe", "calm", "relax", "peaceful", "slow"
        ])
        
        # Low energy state
        low_energy_state = EmotionalState(
            primary_emotion="sadness",
            intensity=0.6,
            valence=-0.5,
            arousal=0.2,
            mood_stability=0.4
        )
        
        energy_suggestions = emotion_processor.get_emotion_regulation_suggestions(low_energy_state)
        
        # Should suggest energizing techniques for low arousal states
        energy_text = " ".join([s["technique"] for s in energy_suggestions]).lower()
        assert any(keyword in energy_text for keyword in [
            "activity", "movement", "engage", "stimulating"
        ])

    def test_emotional_compatibility_assessment(self, emotion_processor):
        """Test emotional compatibility between user and AI."""
        user_emotional_profile = {
            "dominant_emotions": ["joy", "curiosity", "contentment"],
            "intensity_preference": 0.7,
            "arousal_preference": 0.5,
            "emotional_expressiveness": 0.8
        }
        
        ai_emotional_profile = {
            "dominant_emotions": ["empathy", "supportiveness", "joy"],
            "intensity_range": (0.3, 0.9),
            "arousal_adaptation": True,
            "emotional_responsiveness": 0.9
        }
        
        compatibility = emotion_processor.assess_emotional_compatibility(
            user_emotional_profile, ai_emotional_profile
        )
        
        assert 0.0 <= compatibility <= 1.0
        
        # Should be high compatibility for complementary profiles
        assert compatibility > 0.6

    def test_emotion_confidence_calibration(self, emotion_processor):
        """Test emotion detection confidence calibration."""
        # Clear, unambiguous emotional text
        clear_text = "I am absolutely delighted and overjoyed!"
        clear_result = emotion_processor.detect_emotion(clear_text)
        
        # Ambiguous emotional text
        ambiguous_text = "Well, I suppose it's okay."
        ambiguous_result = emotion_processor.detect_emotion(ambiguous_text)
        
        # Clear text should have higher confidence
        assert clear_result["confidence"] > ambiguous_result["confidence"]
        assert clear_result["confidence"] > 0.7
        assert ambiguous_result["confidence"] < 0.6

    @pytest.mark.parametrize("emotion,expected_valence_range,expected_arousal_range", [
        ("joy", (0.3, 1.0), (0.3, 0.8)),
        ("love", (0.5, 1.0), (0.2, 0.7)),
        ("anger", (-1.0, -0.3), (0.6, 1.0)),
        ("sadness", (-1.0, -0.3), (0.0, 0.4)),
        ("fear", (-0.8, -0.2), (0.5, 1.0)),
        ("surprise", (-0.2, 0.8), (0.6, 1.0)),
        ("disgust", (-1.0, -0.4), (0.3, 0.7)),
        ("curiosity", (0.0, 0.6), (0.4, 0.8))
    ])
    def test_emotion_valence_arousal_ranges(self, emotion_processor, emotion, expected_valence_range, expected_arousal_range):
        """Test that emotions fall within expected valence and arousal ranges."""
        # Create text that should trigger the specific emotion
        emotion_texts = {
            "joy": "I'm so happy and delighted!",
            "love": "I love you deeply and completely",
            "anger": "This makes me furious and outraged!",
            "sadness": "I feel so sad and heartbroken",
            "fear": "I'm terrified and scared",
            "surprise": "Wow, that's completely unexpected!",
            "disgust": "That's absolutely revolting",
            "curiosity": "I'm really curious to know more"
        }
        
        if emotion in emotion_texts:
            result = emotion_processor.detect_emotion(emotion_texts[emotion])
            
            valence_min, valence_max = expected_valence_range
            arousal_min, arousal_max = expected_arousal_range
            
            # Allow some tolerance for emotion detection variations
            if result["confidence"] > 0.6:
                assert valence_min - 0.2 <= result["valence"] <= valence_max + 0.2
                assert arousal_min - 0.2 <= result["arousal"] <= arousal_max + 0.2