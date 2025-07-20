"""
Unit tests for AffinityEngine - Multi-dimensional relationship tracking
"""

import pytest
from unittest.mock import Mock, patch
from datetime import datetime, timezone, timedelta
import math

from src.core.affinity_engine import AffinityEngine, AffinityState, AffinityChange
from src.data.models import InteractionRecord, UserContext


@pytest.mark.unit
class TestAffinityEngine:
    """Test the affinity calculation and relationship tracking engine."""

    @pytest.fixture
    def affinity_engine(self):
        """Create affinity engine instance."""
        return AffinityEngine()

    @pytest.fixture
    def base_affinity_state(self):
        """Base affinity state for testing."""
        return AffinityState(
            emotional_connection=75.0,
            trust_level=80.0,
            intimacy=70.0,
            compatibility=85.0,
            attraction=75.0,
            commitment=70.0,
            shared_experiences=10,
            conflict_resolution=80.0
        )

    @pytest.fixture
    def positive_interaction(self):
        """Positive interaction record."""
        return InteractionRecord(
            id="interaction_1",
            user_input="I really appreciate how understanding you are",
            ai_response="Thank you! That means a lot to me. I care about you deeply.",
            emotion_detected="gratitude",
            emotion_confidence=0.9,
            sentiment_score=0.8,
            timestamp=datetime.now(timezone.utc),
            context_factors={
                "vulnerability_shared": True,
                "emotional_support_given": True,
                "deep_topic": True
            },
            response_quality=9.2,
            user_satisfaction=9.0
        )

    @pytest.fixture
    def negative_interaction(self):
        """Negative interaction record."""
        return InteractionRecord(
            id="interaction_2",
            user_input="I feel like you don't really understand me",
            ai_response="I'm sorry you feel that way. Let me try to understand better.",
            emotion_detected="disappointment",
            emotion_confidence=0.85,
            sentiment_score=-0.6,
            timestamp=datetime.now(timezone.utc),
            context_factors={
                "misunderstanding": True,
                "emotional_distance": True,
                "conflict_present": True
            },
            response_quality=5.5,
            user_satisfaction=4.0
        )

    def test_calculate_affinity_change_positive(self, affinity_engine, positive_interaction):
        """Test affinity calculation for positive interaction."""
        change = affinity_engine.calculate_affinity_change(positive_interaction)
        
        assert isinstance(change, AffinityChange)
        assert change.emotional_connection > 0
        assert change.trust_level > 0
        assert change.intimacy > 0
        assert change.overall_impact > 0
        
        # Positive interaction should increase most dimensions
        assert change.emotional_connection >= 1.0
        assert change.trust_level >= 0.5
        assert change.intimacy >= 0.5

    def test_calculate_affinity_change_negative(self, affinity_engine, negative_interaction):
        """Test affinity calculation for negative interaction."""
        change = affinity_engine.calculate_affinity_change(negative_interaction)
        
        assert isinstance(change, AffinityChange)
        assert change.emotional_connection < 0
        assert change.trust_level < 0
        assert change.overall_impact < 0
        
        # Negative interaction should decrease emotional connection and trust
        assert change.emotional_connection <= -1.0
        assert change.trust_level <= -0.5

    def test_apply_affinity_change(self, affinity_engine, base_affinity_state):
        """Test applying affinity changes to current state."""
        change = AffinityChange(
            emotional_connection=3.0,
            trust_level=2.0,
            intimacy=1.5,
            compatibility=0.5,
            attraction=1.0,
            commitment=0.8,
            shared_experiences=1,
            conflict_resolution=1.2
        )
        
        new_state = affinity_engine.apply_affinity_change(base_affinity_state, change)
        
        assert new_state.emotional_connection == 78.0  # 75 + 3
        assert new_state.trust_level == 82.0  # 80 + 2
        assert new_state.intimacy == 71.5  # 70 + 1.5
        assert new_state.shared_experiences == 11  # 10 + 1

    def test_affinity_bounds_enforcement(self, affinity_engine, base_affinity_state):
        """Test that affinity values stay within bounds."""
        # Test upper bound
        large_change = AffinityChange(
            emotional_connection=50.0,
            trust_level=40.0,
            intimacy=60.0,
            compatibility=30.0,
            attraction=50.0,
            commitment=70.0,
            shared_experiences=0,
            conflict_resolution=40.0
        )
        
        new_state = affinity_engine.apply_affinity_change(base_affinity_state, large_change)
        
        assert new_state.emotional_connection <= 100.0
        assert new_state.trust_level <= 100.0
        assert new_state.intimacy <= 100.0
        assert new_state.compatibility <= 100.0
        
        # Test lower bound
        base_affinity_state.emotional_connection = 5.0
        base_affinity_state.trust_level = 3.0
        
        negative_change = AffinityChange(
            emotional_connection=-20.0,
            trust_level=-15.0,
            intimacy=-10.0,
            compatibility=-5.0,
            attraction=-10.0,
            commitment=-8.0,
            shared_experiences=0,
            conflict_resolution=-5.0
        )
        
        new_state = affinity_engine.apply_affinity_change(base_affinity_state, negative_change)
        
        assert new_state.emotional_connection >= 0.0
        assert new_state.trust_level >= 0.0
        assert new_state.intimacy >= 0.0

    def test_emotion_impact_mapping(self, affinity_engine):
        """Test emotion to affinity impact mapping."""
        emotions_and_expected_impacts = [
            ("love", {"emotional_connection": "high", "intimacy": "high", "attraction": "high"}),
            ("gratitude", {"emotional_connection": "medium", "trust_level": "medium"}),
            ("joy", {"emotional_connection": "medium", "compatibility": "medium"}),
            ("anger", {"emotional_connection": "negative", "conflict_resolution": "negative"}),
            ("disappointment", {"trust_level": "negative", "emotional_connection": "negative"}),
            ("curiosity", {"compatibility": "positive", "emotional_connection": "small_positive"})
        ]
        
        for emotion, expected_impacts in emotions_and_expected_impacts:
            interaction = InteractionRecord(
                id="test",
                user_input="test",
                ai_response="test",
                emotion_detected=emotion,
                emotion_confidence=0.8,
                sentiment_score=0.5 if "negative" not in str(expected_impacts) else -0.5,
                timestamp=datetime.now(timezone.utc),
                response_quality=7.0,
                user_satisfaction=7.0
            )
            
            change = affinity_engine.calculate_affinity_change(interaction)
            
            # Verify the change aligns with expected impacts
            if "emotional_connection" in expected_impacts:
                if "high" in expected_impacts["emotional_connection"]:
                    assert change.emotional_connection >= 2.0
                elif "negative" in expected_impacts["emotional_connection"]:
                    assert change.emotional_connection < 0

    def test_context_factor_modifiers(self, affinity_engine):
        """Test how context factors modify affinity changes."""
        base_interaction = InteractionRecord(
            id="test",
            user_input="test input",
            ai_response="test response",
            emotion_detected="joy",
            emotion_confidence=0.8,
            sentiment_score=0.7,
            timestamp=datetime.now(timezone.utc),
            response_quality=7.0,
            user_satisfaction=7.0,
            context_factors={}
        )
        
        # Test vulnerability sharing bonus
        vulnerable_interaction = base_interaction.copy()
        vulnerable_interaction.context_factors = {"vulnerability_shared": True}
        
        base_change = affinity_engine.calculate_affinity_change(base_interaction)
        vulnerable_change = affinity_engine.calculate_affinity_change(vulnerable_interaction)
        
        assert vulnerable_change.emotional_connection > base_change.emotional_connection
        assert vulnerable_change.trust_level > base_change.trust_level
        assert vulnerable_change.intimacy > base_change.intimacy
        
        # Test conflict penalty
        conflict_interaction = base_interaction.copy()
        conflict_interaction.context_factors = {"conflict_present": True}
        conflict_interaction.sentiment_score = -0.3
        
        conflict_change = affinity_engine.calculate_affinity_change(conflict_interaction)
        
        assert conflict_change.emotional_connection < base_change.emotional_connection
        assert conflict_change.conflict_resolution < 0

    def test_time_decay_factor(self, affinity_engine, base_affinity_state):
        """Test time-based affinity decay."""
        # Recent interaction should have full impact
        recent_interaction = InteractionRecord(
            id="recent",
            user_input="test",
            ai_response="test",
            emotion_detected="joy",
            emotion_confidence=0.8,
            sentiment_score=0.7,
            timestamp=datetime.now(timezone.utc),
            response_quality=7.0,
            user_satisfaction=7.0
        )
        
        # Old interaction should have reduced impact
        old_interaction = recent_interaction.copy()
        old_interaction.timestamp = datetime.now(timezone.utc) - timedelta(days=30)
        old_interaction.id = "old"
        
        recent_change = affinity_engine.calculate_affinity_change(recent_interaction)
        old_change = affinity_engine.calculate_affinity_change(old_interaction)
        
        # Old interactions should have less impact
        assert abs(old_change.emotional_connection) < abs(recent_change.emotional_connection)
        assert abs(old_change.trust_level) < abs(recent_change.trust_level)

    def test_quality_and_satisfaction_modifiers(self, affinity_engine):
        """Test how response quality and user satisfaction affect affinity."""
        high_quality_interaction = InteractionRecord(
            id="high_quality",
            user_input="test",
            ai_response="test",
            emotion_detected="joy",
            emotion_confidence=0.8,
            sentiment_score=0.7,
            timestamp=datetime.now(timezone.utc),
            response_quality=9.5,  # High quality
            user_satisfaction=9.2  # High satisfaction
        )
        
        low_quality_interaction = high_quality_interaction.copy()
        low_quality_interaction.id = "low_quality"
        low_quality_interaction.response_quality = 4.0  # Low quality
        low_quality_interaction.user_satisfaction = 3.5  # Low satisfaction
        
        high_change = affinity_engine.calculate_affinity_change(high_quality_interaction)
        low_change = affinity_engine.calculate_affinity_change(low_quality_interaction)
        
        # High quality should result in greater positive changes
        assert high_change.emotional_connection > low_change.emotional_connection
        assert high_change.trust_level > low_change.trust_level
        assert high_change.overall_impact > low_change.overall_impact

    def test_shared_experiences_tracking(self, affinity_engine, base_affinity_state):
        """Test tracking of shared experiences."""
        # Create interaction with shared experience
        shared_experience_interaction = InteractionRecord(
            id="shared",
            user_input="Let's plan a virtual movie night",
            ai_response="That sounds wonderful! I'd love to share that experience with you.",
            emotion_detected="excitement",
            emotion_confidence=0.8,
            sentiment_score=0.8,
            timestamp=datetime.now(timezone.utc),
            context_factors={"shared_activity": True, "future_planning": True},
            response_quality=8.5,
            user_satisfaction=8.8
        )
        
        change = affinity_engine.calculate_affinity_change(shared_experience_interaction)
        new_state = affinity_engine.apply_affinity_change(base_affinity_state, change)
        
        # Shared experiences should increment and boost other dimensions
        assert new_state.shared_experiences > base_affinity_state.shared_experiences
        assert change.emotional_connection > 0
        assert change.commitment > 0

    def test_relationship_stage_progression(self, affinity_engine, base_affinity_state):
        """Test automatic relationship stage progression based on affinity."""
        # Test initial stage
        initial_stage = affinity_engine.determine_relationship_stage(base_affinity_state)
        
        # Simulate high affinity state
        high_affinity_state = AffinityState(
            emotional_connection=95.0,
            trust_level=92.0,
            intimacy=88.0,
            compatibility=90.0,
            attraction=85.0,
            commitment=90.0,
            shared_experiences=25,
            conflict_resolution=88.0
        )
        
        advanced_stage = affinity_engine.determine_relationship_stage(high_affinity_state)
        
        # Should progress to more advanced stage
        stage_levels = {
            "initial_meeting": 1,
            "getting_to_know": 2,
            "building_connection": 3,
            "developing_trust": 4,
            "deepening_bond": 5,
            "intimate_partnership": 6,
            "long_term_commitment": 7
        }
        
        assert stage_levels[advanced_stage] > stage_levels[initial_stage]

    def test_compatibility_calculation(self, affinity_engine):
        """Test compatibility calculation between personalities."""
        user_personality = {
            "extraversion": 0.7,
            "agreeableness": 0.8,
            "conscientiousness": 0.6,
            "neuroticism": 0.3,
            "openness": 0.9
        }
        
        ai_personality = {
            "extraversion": 0.8,
            "agreeableness": 0.9,
            "conscientiousness": 0.7,
            "neuroticism": 0.2,
            "openness": 0.8
        }
        
        compatibility = affinity_engine.calculate_personality_compatibility(
            user_personality, ai_personality
        )
        
        assert 0.0 <= compatibility <= 1.0
        assert compatibility > 0.7  # Should be high compatibility
        
        # Test with very different personalities
        opposite_personality = {
            "extraversion": 0.2,
            "agreeableness": 0.3,
            "conscientiousness": 0.4,
            "neuroticism": 0.8,
            "openness": 0.2
        }
        
        low_compatibility = affinity_engine.calculate_personality_compatibility(
            user_personality, opposite_personality
        )
        
        assert low_compatibility < compatibility

    def test_affinity_momentum(self, affinity_engine, base_affinity_state):
        """Test affinity momentum effects."""
        # Simulate series of positive interactions
        positive_changes = [
            AffinityChange(emotional_connection=2.0, trust_level=1.5, intimacy=1.0),
            AffinityChange(emotional_connection=2.2, trust_level=1.8, intimacy=1.2),
            AffinityChange(emotional_connection=2.5, trust_level=2.0, intimacy=1.5)
        ]
        
        current_state = base_affinity_state
        
        for change in positive_changes:
            current_state = affinity_engine.apply_affinity_change(current_state, change)
        
        # Calculate momentum boost for next interaction
        momentum_factor = affinity_engine.calculate_momentum_factor(positive_changes)
        
        assert momentum_factor > 1.0  # Positive momentum should boost future changes
        assert momentum_factor <= 1.5  # But should be capped

    def test_conflict_resolution_mechanics(self, affinity_engine, base_affinity_state):
        """Test conflict resolution and recovery."""
        # Create conflict interaction
        conflict_interaction = InteractionRecord(
            id="conflict",
            user_input="I'm frustrated with your response",
            ai_response="I understand your frustration. Let me address your concerns.",
            emotion_detected="frustration",
            emotion_confidence=0.9,
            sentiment_score=-0.6,
            timestamp=datetime.now(timezone.utc),
            context_factors={"conflict_present": True},
            response_quality=5.0,
            user_satisfaction=4.0
        )
        
        conflict_change = affinity_engine.calculate_affinity_change(conflict_interaction)
        state_after_conflict = affinity_engine.apply_affinity_change(base_affinity_state, conflict_change)
        
        # Conflict should decrease affinity
        assert state_after_conflict.emotional_connection < base_affinity_state.emotional_connection
        assert state_after_conflict.trust_level < base_affinity_state.trust_level
        
        # Create resolution interaction
        resolution_interaction = InteractionRecord(
            id="resolution",
            user_input="Thank you for understanding and working through this with me",
            ai_response="I'm so glad we could resolve this together. Your feelings matter to me.",
            emotion_detected="relief",
            emotion_confidence=0.8,
            sentiment_score=0.7,
            timestamp=datetime.now(timezone.utc),
            context_factors={"conflict_resolution": True, "emotional_support_given": True},
            response_quality=8.5,
            user_satisfaction=8.2
        )
        
        resolution_change = affinity_engine.calculate_affinity_change(resolution_interaction)
        final_state = affinity_engine.apply_affinity_change(state_after_conflict, resolution_change)
        
        # Resolution should provide recovery bonus
        assert final_state.conflict_resolution > state_after_conflict.conflict_resolution
        assert resolution_change.emotional_connection > 0
        assert resolution_change.trust_level > 0
        
        # Successful conflict resolution should boost overall relationship strength
        assert final_state.emotional_connection > state_after_conflict.emotional_connection