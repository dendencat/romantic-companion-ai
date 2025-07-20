"""
Unit tests for Personality Adaptation System - Dynamic personality evolution and learning
"""

import pytest
import asyncio
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import json
import numpy as np
from typing import List, Dict, Any

from src.personality.personality_adapter import PersonalityAdapter
from src.personality.trait_evolution_engine import TraitEvolutionEngine
from src.personality.compatibility_matcher import CompatibilityMatcher
from src.personality.behavioral_pattern_learner import BehavioralPatternLearner
from src.data.models import PersonalityProfile, InteractionRecord, UserContext


@pytest.mark.asyncio
class TestPersonalityAdaptation:
    """Comprehensive tests for personality adaptation and evolution."""

    @pytest.fixture
    def base_personality(self):
        """Base AI personality profile for testing."""
        return PersonalityProfile(
            id="base_ai_personality",
            name="Romantic Companion AI",
            traits={
                "extraversion": 70,
                "agreeableness": 85,
                "conscientiousness": 75,
                "neuroticism": 25,
                "openness": 80
            },
            preferences={
                "communication_style": "warm",
                "topic_interests": ["relationships", "personal_growth", "creativity"],
                "humor_style": "gentle",
                "intimacy_level": "moderate",
                "emotional_expressiveness": "high",
                "empathy_level": "very_high"
            },
            adaptation_rules={
                "learning_rate": 0.1,
                "adaptation_threshold": 0.05,
                "max_personality_shift": 15,
                "adaptation_momentum": 0.3,
                "stability_factor": 0.7,
                "user_influence_weight": 0.6
            },
            version="1.0.0",
            created_at=datetime.now(timezone.utc),
            last_updated=datetime.now(timezone.utc)
        )

    @pytest.fixture
    def user_personality_profile(self):
        """Sample user personality profile for compatibility testing."""
        return {
            "big_five_traits": {
                "extraversion": 60,
                "agreeableness": 90,
                "conscientiousness": 80,
                "neuroticism": 35,
                "openness": 95
            },
            "communication_preferences": {
                "directness": "moderate",
                "emotional_depth": "high",
                "intellectual_stimulation": "very_high",
                "humor_appreciation": "sophisticated",
                "intimacy_comfort": "high"
            },
            "behavioral_patterns": {
                "conversation_initiation": "balanced",
                "vulnerability_sharing": "gradual",
                "conflict_resolution": "collaborative",
                "affection_expression": "verbal_and_physical",
                "growth_orientation": "high"
            },
            "detected_through_interactions": True,
            "confidence_level": 0.83
        }

    @pytest.fixture
    def interaction_history(self):
        """Sample interaction history showing personality influence."""
        base_time = datetime.now(timezone.utc) - timedelta(days=20)
        interactions = []
        
        # Progressive interactions showing user preferences
        interaction_patterns = [
            # Early interactions - user testing boundaries
            {"day": 0, "user_style": "formal", "ai_response_quality": 7.0, "user_satisfaction": 6.5, "feedback": "too_formal"},
            {"day": 1, "user_style": "casual", "ai_response_quality": 8.0, "user_satisfaction": 7.5, "feedback": "better"},
            {"day": 2, "user_style": "intellectual", "ai_response_quality": 8.5, "user_satisfaction": 8.2, "feedback": "engaging"},
            
            # Mid-period - preference establishment
            {"day": 5, "user_style": "philosophical", "ai_response_quality": 9.0, "user_satisfaction": 8.8, "feedback": "perfect"},
            {"day": 7, "user_style": "emotional", "ai_response_quality": 9.2, "user_satisfaction": 9.0, "feedback": "understood"},
            {"day": 10, "user_style": "vulnerable", "ai_response_quality": 9.5, "user_satisfaction": 9.3, "feedback": "supportive"},
            
            # Recent interactions - established dynamic
            {"day": 15, "user_style": "playful", "ai_response_quality": 9.0, "user_satisfaction": 8.9, "feedback": "delightful"},
            {"day": 17, "user_style": "contemplative", "ai_response_quality": 9.4, "user_satisfaction": 9.2, "feedback": "insightful"},
            {"day": 19, "user_style": "intimate", "ai_response_quality": 9.7, "user_satisfaction": 9.5, "feedback": "perfect_connection"}
        ]
        
        for i, pattern in enumerate(interaction_patterns):
            interaction = InteractionRecord(
                id=f"adapt_interaction_{i}",
                user_input=f"User message in {pattern['user_style']} style",
                ai_response=f"AI response adapted to {pattern['user_style']} style",
                emotion_detected=self._get_emotion_for_style(pattern['user_style']),
                emotion_confidence=0.8 + i * 0.02,
                sentiment_score=0.5 + i * 0.05,
                timestamp=base_time + timedelta(days=pattern['day']),
                response_quality=pattern['ai_response_quality'],
                user_satisfaction=pattern['user_satisfaction'],
                topics=[pattern['user_style'], "adaptation", "learning"],
                metadata={
                    "user_communication_style": pattern['user_style'],
                    "adaptation_feedback": pattern['feedback'],
                    "personality_influence": True,
                    "learning_indicator": i > 2
                }
            )
            interactions.append(interaction)
        
        return interactions

    def _get_emotion_for_style(self, style):
        """Map communication style to likely emotion."""
        style_emotion_map = {
            "formal": "respect",
            "casual": "comfort",
            "intellectual": "curiosity",
            "philosophical": "contemplation",
            "emotional": "vulnerability",
            "vulnerable": "trust",
            "playful": "joy",
            "contemplative": "peace",
            "intimate": "love"
        }
        return style_emotion_map.get(style, "neutral")

    @pytest.fixture
    def personality_adapter(self, base_personality):
        """Initialize PersonalityAdapter with test configuration."""
        config = {
            "adaptation_sensitivity": 0.7,
            "learning_window_size": 10,
            "personality_stability_threshold": 0.8,
            "user_feedback_weight": 0.8,
            "interaction_quality_weight": 0.6,
            "temporal_decay_factor": 0.9
        }
        return PersonalityAdapter(base_personality=base_personality, config=config)

    @pytest.fixture
    def trait_evolution_engine(self):
        """Initialize TraitEvolutionEngine for personality trait learning."""
        return TraitEvolutionEngine(
            evolution_rate=0.05,
            stability_constraints={
                "max_trait_change_per_day": 5,
                "core_trait_protection": 0.3,
                "consistency_enforcement": 0.8
            },
            learning_parameters={
                "feedback_sensitivity": 0.7,
                "interaction_weight": 0.6,
                "temporal_smoothing": 0.4
            }
        )

    @pytest.fixture
    def compatibility_matcher(self):
        """Initialize CompatibilityMatcher for personality compatibility analysis."""
        return CompatibilityMatcher(
            matching_weights={
                "trait_similarity": 0.3,
                "trait_complementarity": 0.4,
                "communication_alignment": 0.3
            },
            compatibility_thresholds={
                "excellent": 0.85,
                "good": 0.70,
                "moderate": 0.55,
                "needs_work": 0.40
            }
        )

    @pytest.fixture
    def behavioral_pattern_learner(self):
        """Initialize BehavioralPatternLearner for learning user preferences."""
        return BehavioralPatternLearner(
            pattern_detection_window=14,
            pattern_confidence_threshold=0.6,
            learning_reinforcement_factor=0.8,
            pattern_stability_requirement=3
        )

    async def test_basic_personality_adaptation(self, personality_adapter, interaction_history):
        """Test basic personality adaptation based on user interactions."""
        # Get initial personality state
        initial_personality = personality_adapter.get_current_personality()
        initial_traits = initial_personality.traits.copy()
        
        # Process interaction history for adaptation
        adaptation_result = await personality_adapter.adapt_from_interactions(
            interactions=interaction_history
        )
        
        # Verify adaptation occurred
        assert adaptation_result["adaptation_applied"] is True
        assert adaptation_result["adaptation_magnitude"] > 0.0
        assert "trait_changes" in adaptation_result
        assert "confidence" in adaptation_result
        
        # Get adapted personality
        adapted_personality = personality_adapter.get_current_personality()
        adapted_traits = adapted_personality.traits
        
        # Verify trait changes
        trait_changes = adaptation_result["trait_changes"]
        for trait, change in trait_changes.items():
            if abs(change) > 0.01:  # Significant change
                expected_new_value = initial_traits[trait] + change
                assert abs(adapted_traits[trait] - expected_new_value) < 1.0
        
        # Verify adaptation direction makes sense
        # User showed preference for intellectual/philosophical content
        assert adapted_traits["openness"] >= initial_traits["openness"]
        
        # User gave positive feedback for emotional/vulnerable interactions
        assert adapted_traits["agreeableness"] >= initial_traits["agreeableness"]

    async def test_trait_evolution_with_feedback(self, trait_evolution_engine, interaction_history):
        """Test trait evolution based on interaction feedback."""
        # Define initial trait values
        initial_traits = {
            "extraversion": 70,
            "agreeableness": 85,
            "conscientiousness": 75,
            "neuroticism": 25,
            "openness": 80
        }
        
        # Extract feedback patterns from interaction history
        feedback_patterns = []
        for interaction in interaction_history:
            feedback = interaction.metadata.get("adaptation_feedback", "neutral")
            user_style = interaction.metadata.get("user_communication_style", "neutral")
            
            feedback_patterns.append({
                "feedback": feedback,
                "user_style": user_style,
                "satisfaction": interaction.user_satisfaction,
                "quality": interaction.response_quality,
                "timestamp": interaction.timestamp
            })
        
        # Apply trait evolution
        evolved_traits = await trait_evolution_engine.evolve_traits(
            current_traits=initial_traits,
            feedback_patterns=feedback_patterns
        )
        
        # Verify evolution results
        assert isinstance(evolved_traits, dict)
        assert len(evolved_traits) == len(initial_traits)
        
        # Check that all trait values remain within valid bounds
        for trait, value in evolved_traits.items():
            assert 0 <= value <= 100
        
        # Verify evolution direction based on feedback
        # Positive feedback for intellectual/philosophical content should increase openness
        assert evolved_traits["openness"] >= initial_traits["openness"]
        
        # High satisfaction with emotional interactions should maintain/increase agreeableness
        assert evolved_traits["agreeableness"] >= initial_traits["agreeableness"] - 2  # Allow small variance

    async def test_personality_compatibility_analysis(self, compatibility_matcher, base_personality, user_personality_profile):
        """Test personality compatibility analysis between AI and user."""
        # Analyze compatibility
        compatibility_result = await compatibility_matcher.analyze_compatibility(
            ai_personality=base_personality,
            user_personality=user_personality_profile
        )
        
        # Verify compatibility analysis structure
        assert "overall_compatibility" in compatibility_result
        assert "dimension_scores" in compatibility_result
        assert "compatibility_insights" in compatibility_result
        assert "optimization_suggestions" in compatibility_result
        
        # Check overall compatibility score
        overall_score = compatibility_result["overall_compatibility"]
        assert 0.0 <= overall_score <= 1.0
        
        # Verify dimension analysis
        dimensions = compatibility_result["dimension_scores"]
        expected_dimensions = [
            "trait_alignment",
            "communication_compatibility",
            "emotional_harmony",
            "growth_potential",
            "conflict_resolution_compatibility"
        ]
        
        for dimension in expected_dimensions:
            assert dimension in dimensions
            assert 0.0 <= dimensions[dimension] <= 1.0
        
        # Check insights quality
        insights = compatibility_result["compatibility_insights"]
        assert "strengths" in insights
        assert "challenges" in insights
        assert "growth_areas" in insights
        
        assert len(insights["strengths"]) > 0
        assert isinstance(insights["strengths"][0], str)

    async def test_behavioral_pattern_learning(self, behavioral_pattern_learner, interaction_history):
        """Test learning of user behavioral patterns for adaptation."""
        # Learn patterns from interaction history
        learned_patterns = await behavioral_pattern_learner.learn_patterns(
            interactions=interaction_history
        )
        
        # Verify pattern learning results
        assert "communication_patterns" in learned_patterns
        assert "emotional_patterns" in learned_patterns
        assert "engagement_patterns" in learned_patterns
        assert "preference_patterns" in learned_patterns
        
        # Check communication patterns
        comm_patterns = learned_patterns["communication_patterns"]
        assert "preferred_styles" in comm_patterns
        assert "style_satisfaction_mapping" in comm_patterns
        
        # Verify that intellectual/philosophical styles are detected as preferred
        preferred_styles = comm_patterns["preferred_styles"]
        high_satisfaction_styles = [
            style for style, score in preferred_styles.items() 
            if score > 0.8
        ]
        assert "philosophical" in high_satisfaction_styles or "intellectual" in high_satisfaction_styles
        
        # Check emotional patterns
        emotional_patterns = learned_patterns["emotional_patterns"]
        assert "preferred_emotional_depth" in emotional_patterns
        assert "vulnerability_comfort_level" in emotional_patterns
        
        # Verify engagement patterns
        engagement_patterns = learned_patterns["engagement_patterns"]
        assert "optimal_interaction_frequency" in engagement_patterns
        assert "conversation_length_preference" in engagement_patterns

    async def test_adaptive_response_style_generation(self, personality_adapter, user_personality_profile):
        """Test generation of adaptive response styles based on user personality."""
        # Generate adaptive response style
        response_style = await personality_adapter.generate_adaptive_response_style(
            user_personality=user_personality_profile,
            conversation_context={
                "stage": "building_connection",
                "recent_emotions": ["curiosity", "appreciation"],
                "topic_category": "philosophical"
            }
        )
        
        # Verify response style structure
        assert "communication_adjustments" in response_style
        assert "emotional_tone" in response_style
        assert "vocabulary_level" in response_style
        assert "response_length_preference" in response_style
        assert "humor_integration" in response_style
        
        # Check communication adjustments
        adjustments = response_style["communication_adjustments"]
        assert "formality_level" in adjustments
        assert "intellectual_depth" in adjustments
        assert "emotional_expressiveness" in adjustments
        
        # Verify adjustments match user profile
        # User has high openness and intellectual stimulation preference
        assert adjustments["intellectual_depth"] in ["high", "very_high"]
        
        # User has high emotional depth preference
        assert adjustments["emotional_expressiveness"] in ["high", "very_high"]

    async def test_personality_adaptation_momentum(self, personality_adapter, interaction_history):
        """Test personality adaptation momentum and stability mechanisms."""
        # Process interactions in batches to test momentum
        batch_size = 3
        adaptation_results = []
        
        for i in range(0, len(interaction_history), batch_size):
            batch = interaction_history[i:i+batch_size]
            result = await personality_adapter.adapt_from_interactions(
                interactions=batch,
                preserve_momentum=True
            )
            adaptation_results.append(result)
        
        # Verify momentum effects
        adaptation_magnitudes = [r["adaptation_magnitude"] for r in adaptation_results]
        
        # Later adaptations should show momentum (increasing or stabilizing magnitude)
        # but within stability constraints
        for i in range(1, len(adaptation_magnitudes)):
            magnitude_change = adaptation_magnitudes[i] - adaptation_magnitudes[i-1]
            # Should not exceed maximum change rate
            assert abs(magnitude_change) < 0.5  # Reasonable momentum constraint
        
        # Check that personality changes maintain consistency
        personality_snapshots = []
        for result in adaptation_results:
            personality_snapshots.append(personality_adapter.get_current_personality())
        
        # Verify trait consistency over time
        for trait in ["extraversion", "agreeableness", "conscientiousness", "neuroticism", "openness"]:
            trait_values = [p.traits[trait] for p in personality_snapshots]
            trait_variance = np.var(trait_values)
            # Variance should be reasonable (not too erratic)
            assert trait_variance < 50  # Reasonable stability constraint

    async def test_user_influence_weight_calibration(self, personality_adapter, interaction_history):
        """Test calibration of user influence weights based on relationship stage."""
        # Test different relationship stages
        relationship_stages = [
            {"stage": "initial_meeting", "expected_influence": "low"},
            {"stage": "building_connection", "expected_influence": "medium"},
            {"stage": "developing_trust", "expected_influence": "high"},
            {"stage": "deepening_bond", "expected_influence": "very_high"}
        ]
        
        for stage_info in relationship_stages:
            # Set relationship context
            relationship_context = {
                "current_stage": stage_info["stage"],
                "trust_level": {"initial_meeting": 30, "building_connection": 60, "developing_trust": 80, "deepening_bond": 95}[stage_info["stage"]],
                "emotional_connection": {"initial_meeting": 25, "building_connection": 55, "developing_trust": 75, "deepening_bond": 90}[stage_info["stage"]]
            }
            
            # Adapt personality with stage context
            adaptation_result = await personality_adapter.adapt_with_relationship_context(
                interactions=interaction_history[-3:],  # Recent interactions
                relationship_context=relationship_context
            )
            
            # Verify influence calibration
            influence_weight = adaptation_result["user_influence_weight"]
            
            if stage_info["expected_influence"] == "low":
                assert influence_weight < 0.4
            elif stage_info["expected_influence"] == "medium":
                assert 0.4 <= influence_weight < 0.7
            elif stage_info["expected_influence"] == "high":
                assert 0.7 <= influence_weight < 0.9
            elif stage_info["expected_influence"] == "very_high":
                assert influence_weight >= 0.9

    async def test_personality_conflict_resolution(self, personality_adapter, base_personality):
        """Test personality adaptation when facing conflicting user preferences."""
        # Create conflicting interaction scenarios
        conflicting_interactions = [
            # User appreciates both formal and casual styles
            InteractionRecord(
                id="conflict_1",
                user_input="I appreciate your professional approach",
                ai_response="Thank you for the feedback",
                emotion_detected="appreciation",
                emotion_confidence=0.8,
                sentiment_score=0.7,
                timestamp=datetime.now(timezone.utc) - timedelta(days=2),
                response_quality=8.5,
                user_satisfaction=8.0,
                metadata={"preferred_style": "formal", "feedback": "positive"}
            ),
            InteractionRecord(
                id="conflict_2", 
                user_input="I love when you're more relaxed and casual",
                ai_response="I'm glad you enjoy our casual conversations!",
                emotion_detected="appreciation",
                emotion_confidence=0.8,
                sentiment_score=0.8,
                timestamp=datetime.now(timezone.utc) - timedelta(days=1),
                response_quality=9.0,
                user_satisfaction=8.8,
                metadata={"preferred_style": "casual", "feedback": "positive"}
            )
        ]
        
        # Process conflicting feedback
        adaptation_result = await personality_adapter.resolve_conflicting_preferences(
            conflicting_interactions=conflicting_interactions
        )
        
        # Verify conflict resolution
        assert "conflict_detected" in adaptation_result
        assert "resolution_strategy" in adaptation_result
        assert "balanced_adaptation" in adaptation_result
        
        assert adaptation_result["conflict_detected"] is True
        
        # Check resolution strategy
        strategy = adaptation_result["resolution_strategy"]
        assert strategy in ["balance", "context_dependent", "user_choice", "temporal_preference"]
        
        # Verify balanced adaptation maintains flexibility
        balanced_adaptation = adaptation_result["balanced_adaptation"]
        assert "style_flexibility" in balanced_adaptation
        assert balanced_adaptation["style_flexibility"] > 0.7  # Should increase flexibility

    async def test_long_term_personality_evolution(self, personality_adapter, trait_evolution_engine):
        """Test long-term personality evolution patterns and stability."""
        # Simulate long-term interaction history (6 months)
        long_term_interactions = []
        base_time = datetime.now(timezone.utc) - timedelta(days=180)
        
        # Generate progressive interaction pattern over time
        for week in range(24):  # 24 weeks
            week_start = base_time + timedelta(weeks=week)
            
            # Gradual user preference evolution
            user_openness_trend = min(100, 70 + week * 1.2)  # User becomes more open over time
            satisfaction_trend = min(10, 6.0 + week * 0.15)  # Satisfaction improves
            
            for day in range(3):  # 3 interactions per week
                interaction = InteractionRecord(
                    id=f"longterm_{week}_{day}",
                    user_input=f"Week {week} conversation {day}",
                    ai_response=f"AI response for week {week}",
                    emotion_detected="contentment" if week > 12 else "curiosity",
                    emotion_confidence=0.7 + week * 0.01,
                    sentiment_score=0.4 + week * 0.02,
                    timestamp=week_start + timedelta(days=day),
                    response_quality=min(10, 6.5 + week * 0.12),
                    user_satisfaction=satisfaction_trend,
                    metadata={
                        "week_number": week,
                        "user_openness_level": user_openness_trend,
                        "relationship_depth": min(10, week * 0.4)
                    }
                )
                long_term_interactions.append(interaction)
        
        # Process long-term evolution
        evolution_result = await trait_evolution_engine.analyze_long_term_evolution(
            interactions=long_term_interactions,
            analysis_window_weeks=24
        )
        
        # Verify long-term evolution analysis
        assert "evolution_timeline" in evolution_result
        assert "trait_stability_analysis" in evolution_result
        assert "adaptation_effectiveness" in evolution_result
        assert "personality_growth_metrics" in evolution_result
        
        # Check evolution timeline
        timeline = evolution_result["evolution_timeline"]
        assert len(timeline) > 0
        
        # Verify trait stability
        stability_analysis = evolution_result["trait_stability_analysis"]
        for trait in ["extraversion", "agreeableness", "conscientiousness", "neuroticism", "openness"]:
            assert trait in stability_analysis
            assert "stability_score" in stability_analysis[trait]
            assert "evolution_direction" in stability_analysis[trait]
            
            # All traits should maintain reasonable stability (not erratic)
            assert stability_analysis[trait]["stability_score"] > 0.5
        
        # Check adaptation effectiveness
        effectiveness = evolution_result["adaptation_effectiveness"]
        assert "overall_effectiveness" in effectiveness
        assert "user_satisfaction_correlation" in effectiveness
        
        # Should show positive correlation between adaptation and satisfaction
        assert effectiveness["user_satisfaction_correlation"] > 0.3

    async def test_personality_adaptation_edge_cases(self, personality_adapter):
        """Test personality adaptation edge cases and error handling."""
        # Test with empty interaction history
        empty_result = await personality_adapter.adapt_from_interactions(interactions=[])
        assert empty_result["adaptation_applied"] is False
        assert "insufficient_data" in empty_result["reason"]
        
        # Test with contradictory extreme feedback
        extreme_interactions = [
            InteractionRecord(
                id="extreme_negative",
                user_input="I hate this conversation style",
                ai_response="I understand your frustration",
                emotion_detected="anger",
                emotion_confidence=0.95,
                sentiment_score=-0.9,
                timestamp=datetime.now(timezone.utc),
                response_quality=2.0,
                user_satisfaction=1.0,
                metadata={"feedback": "extremely_negative"}
            ),
            InteractionRecord(
                id="extreme_positive", 
                user_input="This is absolutely perfect!",
                ai_response="I'm thrilled you're enjoying our conversation",
                emotion_detected="ecstasy",
                emotion_confidence=0.95,
                sentiment_score=0.95,
                timestamp=datetime.now(timezone.utc) + timedelta(minutes=5),
                response_quality=10.0,
                user_satisfaction=10.0,
                metadata={"feedback": "extremely_positive"}
            )
        ]
        
        # Process extreme feedback
        extreme_result = await personality_adapter.adapt_from_interactions(
            interactions=extreme_interactions
        )
        
        # Verify graceful handling of extremes
        assert extreme_result["adaptation_applied"] is True
        assert "conflict_resolution_applied" in extreme_result
        assert abs(extreme_result["adaptation_magnitude"]) < 0.8  # Should be moderated
        
        # Test with invalid personality values
        invalid_personality = PersonalityProfile(
            id="invalid_test",
            name="Invalid Personality",
            traits={
                "extraversion": 150,  # Invalid: > 100
                "agreeableness": -20,  # Invalid: < 0
                "conscientiousness": 75,
                "neuroticism": 25,
                "openness": 80
            },
            preferences={},
            adaptation_rules={},
            version="1.0.0",
            created_at=datetime.now(timezone.utc),
            last_updated=datetime.now(timezone.utc)
        )
        
        # Test validation and correction
        validation_result = await personality_adapter.validate_and_correct_personality(
            personality=invalid_personality
        )
        
        assert validation_result["valid"] is False
        assert "corrections_applied" in validation_result
        
        corrected_personality = validation_result["corrected_personality"]
        assert 0 <= corrected_personality.traits["extraversion"] <= 100
        assert 0 <= corrected_personality.traits["agreeableness"] <= 100

    async def test_personality_adaptation_performance(self, personality_adapter, trait_evolution_engine):
        """Test personality adaptation performance with large datasets."""
        import time
        
        # Generate large interaction dataset
        large_interaction_set = []
        for i in range(500):  # 500 interactions
            interaction = InteractionRecord(
                id=f"perf_test_{i}",
                user_input=f"Performance test message {i}",
                ai_response=f"AI response {i}",
                emotion_detected="neutral",
                emotion_confidence=0.7,
                sentiment_score=0.5,
                timestamp=datetime.now(timezone.utc) - timedelta(hours=i),
                response_quality=7.0 + (i % 3),
                user_satisfaction=7.0 + (i % 4) * 0.5,
                metadata={"test_data": True}
            )
            large_interaction_set.append(interaction)
        
        # Test adaptation performance
        start_time = time.time()
        adaptation_result = await personality_adapter.adapt_from_interactions(
            interactions=large_interaction_set
        )
        adaptation_time = time.time() - start_time
        
        # Verify performance requirements
        assert adaptation_time < 10.0  # Should complete within 10 seconds
        assert adaptation_result["adaptation_applied"] is True
        
        # Test trait evolution performance
        start_time = time.time()
        evolution_result = await trait_evolution_engine.evolve_traits(
            current_traits={"extraversion": 70, "agreeableness": 85, "conscientiousness": 75, "neuroticism": 25, "openness": 80},
            feedback_patterns=[
                {"feedback": "positive", "satisfaction": 8.0, "timestamp": datetime.now(timezone.utc)}
                for _ in range(100)
            ]
        )
        evolution_time = time.time() - start_time
        
        assert evolution_time < 5.0  # Should complete within 5 seconds
        assert isinstance(evolution_result, dict)
        assert len(evolution_result) == 5  # All traits should be present