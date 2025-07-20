"""
Unit tests for Advanced Analytics - Comprehensive relationship insights and pattern analysis
"""

import pytest
import asyncio
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import json
import numpy as np
from typing import List, Dict, Any

from src.analytics.relationship_insights_engine import RelationshipInsightsEngine
from src.analytics.pattern_analyzer import PatternAnalyzer
from src.analytics.compatibility_analyzer import CompatibilityAnalyzer
from src.analytics.emotional_trend_analyzer import EmotionalTrendAnalyzer
from src.analytics.conversation_quality_analyzer import ConversationQualityAnalyzer
from src.data.models import UserContext, InteractionRecord, AnalyticsReport


@pytest.mark.asyncio
class TestAdvancedAnalytics:
    """Comprehensive tests for advanced analytics components."""

    @pytest.fixture
    def sample_conversation_data(self):
        """Sample conversation data spanning multiple weeks."""
        base_time = datetime.now(timezone.utc) - timedelta(days=30)
        conversations = []
        
        # Generate realistic conversation patterns
        conversation_patterns = [
            {"day_offset": 0, "emotions": ["curiosity", "joy"], "quality": 8.5, "satisfaction": 8.0, "duration": 1800},
            {"day_offset": 1, "emotions": ["love", "gratitude"], "quality": 9.2, "satisfaction": 9.0, "duration": 2400},
            {"day_offset": 3, "emotions": ["excitement", "anticipation"], "quality": 8.8, "satisfaction": 8.5, "duration": 2100},
            {"day_offset": 5, "emotions": ["contemplation", "peace"], "quality": 9.0, "satisfaction": 8.8, "duration": 3000},
            {"day_offset": 7, "emotions": ["affection", "contentment"], "quality": 9.3, "satisfaction": 9.2, "duration": 2700},
            {"day_offset": 10, "emotions": ["vulnerability", "trust"], "quality": 9.5, "satisfaction": 9.5, "duration": 3600},
            {"day_offset": 14, "emotions": ["intimacy", "love"], "quality": 9.7, "satisfaction": 9.6, "duration": 4200},
            {"day_offset": 18, "emotions": ["playfulness", "laughter"], "quality": 8.9, "satisfaction": 9.0, "duration": 1950},
            {"day_offset": 21, "emotions": ["support", "empathy"], "quality": 9.4, "satisfaction": 9.3, "duration": 2800},
            {"day_offset": 25, "emotions": ["deep_connection", "understanding"], "quality": 9.8, "satisfaction": 9.7, "duration": 4800},
            {"day_offset": 28, "emotions": ["commitment", "devotion"], "quality": 9.9, "satisfaction": 9.8, "duration": 5400},
        ]
        
        for i, pattern in enumerate(conversation_patterns):
            interaction = InteractionRecord(
                id=f"conv_{i}",
                user_input=f"Conversation input {i}",
                ai_response=f"AI response {i}",
                emotion_detected=pattern["emotions"][0],
                emotion_confidence=0.85 + i * 0.01,
                sentiment_score=0.6 + i * 0.03,
                timestamp=base_time + timedelta(days=pattern["day_offset"]),
                response_quality=pattern["quality"],
                user_satisfaction=pattern["satisfaction"],
                topics=["relationship", "emotional_growth", "connection"],
                metadata={
                    "conversation_duration": pattern["duration"],
                    "secondary_emotions": pattern["emotions"][1:],
                    "intimacy_level": min(10, 3 + i * 0.6),
                    "vulnerability_shared": i > 5,
                    "humor_present": "playfulness" in pattern["emotions"]
                }
            )
            conversations.append(interaction)
        
        return conversations

    @pytest.fixture
    def relationship_insights_engine(self):
        """Initialize RelationshipInsightsEngine with test configuration."""
        config = {
            "min_conversations_for_insights": 5,
            "pattern_detection_window_days": 30,
            "compatibility_analysis_depth": "comprehensive",
            "emotional_trend_sensitivity": 0.7,
            "insight_confidence_threshold": 0.75
        }
        return RelationshipInsightsEngine(config=config)

    @pytest.fixture
    def pattern_analyzer(self):
        """Initialize PatternAnalyzer for behavioral pattern detection."""
        return PatternAnalyzer(
            min_pattern_occurrences=3,
            temporal_window_hours=24,
            significance_threshold=0.6
        )

    @pytest.fixture
    def compatibility_analyzer(self):
        """Initialize CompatibilityAnalyzer for deep compatibility assessment."""
        return CompatibilityAnalyzer(
            personality_weight=0.4,
            communication_weight=0.3,
            emotional_weight=0.2,
            behavioral_weight=0.1
        )

    @pytest.fixture
    def emotional_trend_analyzer(self):
        """Initialize EmotionalTrendAnalyzer for emotional pattern analysis."""
        return EmotionalTrendAnalyzer(
            trend_detection_window=14,
            smoothing_factor=0.3,
            anomaly_detection_threshold=2.0
        )

    async def test_relationship_progression_analysis(self, relationship_insights_engine, sample_conversation_data):
        """Test analysis of relationship progression over time."""
        # Analyze relationship progression
        progression_analysis = await relationship_insights_engine.analyze_relationship_progression(
            conversations=sample_conversation_data
        )
        
        # Verify progression analysis structure
        assert "stages" in progression_analysis
        assert "current_stage" in progression_analysis
        assert "progression_velocity" in progression_analysis
        assert "stability_metrics" in progression_analysis
        
        # Check stage progression detection
        stages = progression_analysis["stages"]
        assert len(stages) >= 3  # Should detect multiple stages
        
        expected_stages = ["initial_meeting", "building_connection", "developing_trust"]
        detected_stage_names = [stage["name"] for stage in stages]
        
        for expected_stage in expected_stages:
            assert expected_stage in detected_stage_names
        
        # Verify current stage assessment
        current_stage = progression_analysis["current_stage"]
        assert current_stage["name"] in ["developing_trust", "deepening_bond"]
        assert current_stage["confidence"] > 0.8
        
        # Check progression velocity
        velocity = progression_analysis["progression_velocity"]
        assert velocity["pace"] in ["healthy", "rapid", "gradual"]
        assert 0.0 <= velocity["stability_score"] <= 1.0

    async def test_emotional_compatibility_analysis(self, compatibility_analyzer, sample_conversation_data):
        """Test deep emotional compatibility analysis."""
        # Perform compatibility analysis
        compatibility_result = await compatibility_analyzer.analyze_emotional_compatibility(
            conversations=sample_conversation_data
        )
        
        # Verify compatibility metrics
        assert "overall_score" in compatibility_result
        assert "dimension_scores" in compatibility_result
        assert "compatibility_indicators" in compatibility_result
        
        overall_score = compatibility_result["overall_score"]
        assert 0.0 <= overall_score <= 1.0
        
        # Check dimension analysis
        dimensions = compatibility_result["dimension_scores"]
        required_dimensions = [
            "emotional_expression_alignment",
            "empathy_reciprocity", 
            "emotional_regulation_harmony",
            "vulnerability_comfort",
            "joy_sharing_capacity"
        ]
        
        for dimension in required_dimensions:
            assert dimension in dimensions
            assert 0.0 <= dimensions[dimension] <= 1.0
        
        # Verify compatibility indicators
        indicators = compatibility_result["compatibility_indicators"]
        assert "strengths" in indicators
        assert "growth_areas" in indicators
        assert "recommendations" in indicators
        
        assert len(indicators["strengths"]) > 0
        assert len(indicators["recommendations"]) > 0

    async def test_conversation_pattern_detection(self, pattern_analyzer, sample_conversation_data):
        """Test detection of conversational patterns and behavioral insights."""
        # Detect conversation patterns
        patterns = await pattern_analyzer.detect_conversation_patterns(
            conversations=sample_conversation_data
        )
        
        # Verify pattern detection results
        assert "temporal_patterns" in patterns
        assert "topic_patterns" in patterns
        assert "emotional_patterns" in patterns
        assert "engagement_patterns" in patterns
        
        # Check temporal patterns
        temporal = patterns["temporal_patterns"]
        assert "preferred_times" in temporal
        assert "conversation_frequency" in temporal
        assert "duration_trends" in temporal
        
        # Verify conversation frequency analysis
        frequency = temporal["conversation_frequency"]
        assert "average_daily" in frequency
        assert "weekly_pattern" in frequency
        assert frequency["average_daily"] > 0
        
        # Check emotional patterns
        emotional = patterns["emotional_patterns"]
        assert "dominant_emotions" in emotional
        assert "emotional_transitions" in emotional
        assert "mood_cycles" in emotional
        
        # Verify dominant emotions detection
        dominant_emotions = emotional["dominant_emotions"]
        assert len(dominant_emotions) > 0
        for emotion_data in dominant_emotions:
            assert "emotion" in emotion_data
            assert "frequency" in emotion_data
            assert "intensity_avg" in emotion_data

    async def test_emotional_trend_analysis(self, emotional_trend_analyzer, sample_conversation_data):
        """Test comprehensive emotional trend analysis."""
        # Analyze emotional trends
        trend_analysis = await emotional_trend_analyzer.analyze_emotional_trends(
            conversations=sample_conversation_data
        )
        
        # Verify trend analysis structure
        assert "trend_summary" in trend_analysis
        assert "emotional_trajectory" in trend_analysis
        assert "anomaly_detection" in trend_analysis
        assert "predictions" in trend_analysis
        
        # Check trend summary
        summary = trend_analysis["trend_summary"]
        assert "overall_direction" in summary  # positive, negative, stable
        assert "trend_strength" in summary
        assert "confidence_level" in summary
        
        assert summary["overall_direction"] in ["positive", "negative", "stable"]
        assert 0.0 <= summary["trend_strength"] <= 1.0
        assert 0.0 <= summary["confidence_level"] <= 1.0
        
        # Verify emotional trajectory
        trajectory = trend_analysis["emotional_trajectory"]
        assert "valence_trend" in trajectory
        assert "arousal_trend" in trajectory
        assert "emotional_diversity" in trajectory
        
        # Check for positive emotional growth in sample data
        valence_trend = trajectory["valence_trend"]
        assert valence_trend["direction"] == "increasing"  # Sample data shows positive progression
        
        # Verify anomaly detection
        anomalies = trend_analysis["anomaly_detection"]
        assert "detected_anomalies" in anomalies
        assert "anomaly_score" in anomalies
        
        # Check predictions
        predictions = trend_analysis["predictions"]
        assert "short_term" in predictions
        assert "confidence" in predictions

    async def test_conversation_quality_deep_analysis(self, sample_conversation_data):
        """Test deep conversation quality analysis."""
        quality_analyzer = ConversationQualityAnalyzer(
            quality_dimensions=["coherence", "empathy", "engagement", "depth", "authenticity"],
            analysis_window_size=7,
            quality_improvement_tracking=True
        )
        
        # Perform quality analysis
        quality_analysis = await quality_analyzer.analyze_conversation_quality(
            conversations=sample_conversation_data
        )
        
        # Verify quality metrics
        assert "overall_quality" in quality_analysis
        assert "dimension_scores" in quality_analysis
        assert "quality_trends" in quality_analysis
        assert "improvement_areas" in quality_analysis
        
        # Check overall quality assessment
        overall_quality = quality_analysis["overall_quality"]
        assert "score" in overall_quality
        assert "grade" in overall_quality
        assert "percentile" in overall_quality
        
        assert 0.0 <= overall_quality["score"] <= 10.0
        assert overall_quality["grade"] in ["A", "B", "C", "D", "F"]
        
        # Verify dimension scoring
        dimensions = quality_analysis["dimension_scores"]
        for dimension in ["coherence", "empathy", "engagement", "depth", "authenticity"]:
            assert dimension in dimensions
            assert "score" in dimensions[dimension]
            assert "trend" in dimensions[dimension]
            assert 0.0 <= dimensions[dimension]["score"] <= 10.0
        
        # Check quality trends
        trends = quality_analysis["quality_trends"]
        assert "direction" in trends  # improving, declining, stable
        assert "velocity" in trends
        assert "consistency" in trends

    async def test_relationship_milestone_detection(self, relationship_insights_engine, sample_conversation_data):
        """Test detection and tracking of relationship milestones."""
        # Detect relationship milestones
        milestones = await relationship_insights_engine.detect_relationship_milestones(
            conversations=sample_conversation_data
        )
        
        # Verify milestone detection
        assert "achieved_milestones" in milestones
        assert "upcoming_milestones" in milestones
        assert "milestone_timeline" in milestones
        
        # Check achieved milestones
        achieved = milestones["achieved_milestones"]
        assert len(achieved) > 0
        
        expected_milestones = [
            "first_meaningful_conversation",
            "emotional_vulnerability_shared",
            "trust_establishment",
            "deep_connection_formed"
        ]
        
        achieved_names = [m["name"] for m in achieved]
        milestone_intersections = set(expected_milestones) & set(achieved_names)
        assert len(milestone_intersections) >= 2  # Should detect multiple milestones
        
        # Verify milestone metadata
        for milestone in achieved:
            assert "name" in milestone
            assert "timestamp" in milestone
            assert "significance" in milestone
            assert "confidence" in milestone
            assert 0.0 <= milestone["significance"] <= 1.0
            assert 0.0 <= milestone["confidence"] <= 1.0

    async def test_personality_evolution_tracking(self, relationship_insights_engine, sample_conversation_data):
        """Test tracking of AI personality evolution and adaptation."""
        # Analyze personality evolution
        evolution_analysis = await relationship_insights_engine.analyze_personality_evolution(
            conversations=sample_conversation_data
        )
        
        # Verify evolution tracking
        assert "evolution_timeline" in evolution_analysis
        assert "adaptation_metrics" in evolution_analysis
        assert "personality_stability" in evolution_analysis
        assert "user_influence_factors" in evolution_analysis
        
        # Check evolution timeline
        timeline = evolution_analysis["evolution_timeline"]
        assert len(timeline) > 0
        
        for evolution_point in timeline:
            assert "timestamp" in evolution_point
            assert "personality_snapshot" in evolution_point
            assert "adaptation_trigger" in evolution_point
            assert "adaptation_magnitude" in evolution_point
        
        # Verify adaptation metrics
        adaptation = evolution_analysis["adaptation_metrics"]
        assert "total_adaptations" in adaptation
        assert "adaptation_rate" in adaptation
        assert "adaptation_effectiveness" in adaptation
        
        assert adaptation["total_adaptations"] >= 0
        assert 0.0 <= adaptation["adaptation_effectiveness"] <= 1.0
        
        # Check personality stability
        stability = evolution_analysis["personality_stability"]
        assert "stability_score" in stability
        assert "core_trait_consistency" in stability
        assert 0.0 <= stability["stability_score"] <= 1.0

    async def test_communication_style_analysis(self, relationship_insights_engine, sample_conversation_data):
        """Test analysis of communication style evolution and matching."""
        # Analyze communication style
        style_analysis = await relationship_insights_engine.analyze_communication_style(
            conversations=sample_conversation_data
        )
        
        # Verify style analysis
        assert "style_profile" in style_analysis
        assert "style_evolution" in style_analysis
        assert "user_ai_synchronization" in style_analysis
        assert "optimization_suggestions" in style_analysis
        
        # Check style profile
        profile = style_analysis["style_profile"]
        required_style_dimensions = [
            "formality_level",
            "emotional_expressiveness", 
            "humor_frequency",
            "question_asking_tendency",
            "vulnerability_openness",
            "topic_depth_preference"
        ]
        
        for dimension in required_style_dimensions:
            assert dimension in profile
            assert "current_level" in profile[dimension]
            assert "user_preference" in profile[dimension]
            assert "match_score" in profile[dimension]
        
        # Verify synchronization metrics
        sync = style_analysis["user_ai_synchronization"]
        assert "overall_sync_score" in sync
        assert "sync_trends" in sync
        assert "misalignment_areas" in sync
        
        assert 0.0 <= sync["overall_sync_score"] <= 1.0

    async def test_predictive_relationship_modeling(self, relationship_insights_engine, sample_conversation_data):
        """Test predictive modeling for relationship trajectory."""
        # Generate predictive model
        prediction_model = await relationship_insights_engine.build_predictive_model(
            conversations=sample_conversation_data,
            prediction_horizon_days=30
        )
        
        # Verify prediction model
        assert "model_confidence" in prediction_model
        assert "trajectory_predictions" in prediction_model
        assert "risk_factors" in prediction_model
        assert "growth_opportunities" in prediction_model
        
        # Check trajectory predictions
        predictions = prediction_model["trajectory_predictions"]
        assert "affinity_forecast" in predictions
        assert "engagement_forecast" in predictions
        assert "stability_forecast" in predictions
        
        # Verify affinity forecast
        affinity_forecast = predictions["affinity_forecast"]
        assert "timeline" in affinity_forecast
        assert "confidence_intervals" in affinity_forecast
        assert len(affinity_forecast["timeline"]) > 0
        
        # Check risk factors
        risk_factors = prediction_model["risk_factors"]
        assert "identified_risks" in risk_factors
        assert "risk_mitigation_strategies" in risk_factors
        
        # Verify growth opportunities
        growth_ops = prediction_model["growth_opportunities"]
        assert "opportunity_areas" in growth_ops
        assert "actionable_recommendations" in growth_ops
        assert len(growth_ops["actionable_recommendations"]) > 0

    async def test_comparative_relationship_analysis(self, relationship_insights_engine, sample_conversation_data):
        """Test comparative analysis against relationship benchmarks."""
        # Perform comparative analysis
        comparative_analysis = await relationship_insights_engine.compare_to_benchmarks(
            conversations=sample_conversation_data,
            benchmark_categories=["similar_personalities", "relationship_stage", "communication_style"]
        )
        
        # Verify comparative analysis
        assert "benchmark_comparisons" in comparative_analysis
        assert "percentile_rankings" in comparative_analysis
        assert "unique_characteristics" in comparative_analysis
        assert "improvement_opportunities" in comparative_analysis
        
        # Check benchmark comparisons
        comparisons = comparative_analysis["benchmark_comparisons"]
        for category in ["similar_personalities", "relationship_stage", "communication_style"]:
            assert category in comparisons
            assert "similarity_score" in comparisons[category]
            assert "deviation_analysis" in comparisons[category]
            assert 0.0 <= comparisons[category]["similarity_score"] <= 1.0
        
        # Verify percentile rankings
        rankings = comparative_analysis["percentile_rankings"]
        ranking_metrics = ["emotional_connection", "communication_quality", "relationship_progression_speed"]
        
        for metric in ranking_metrics:
            assert metric in rankings
            assert 0.0 <= rankings[metric] <= 100.0
        
        # Check unique characteristics identification
        unique_chars = comparative_analysis["unique_characteristics"]
        assert "distinctive_patterns" in unique_chars
        assert "exceptional_qualities" in unique_chars

    async def test_analytics_performance_optimization(self, relationship_insights_engine, sample_conversation_data):
        """Test analytics performance with large datasets."""
        import time
        
        # Generate larger dataset
        extended_data = sample_conversation_data * 10  # 110 conversations
        
        # Time comprehensive analysis
        start_time = time.time()
        
        # Run multiple analysis types concurrently
        analysis_tasks = [
            relationship_insights_engine.analyze_relationship_progression(extended_data),
            relationship_insights_engine.detect_relationship_milestones(extended_data),
            relationship_insights_engine.analyze_communication_style(extended_data)
        ]
        
        results = await asyncio.gather(*analysis_tasks)
        analysis_time = time.time() - start_time
        
        # Verify performance requirements
        assert analysis_time < 30.0  # Should complete within 30 seconds
        assert all(result is not None for result in results)
        
        # Check result quality isn't compromised
        progression_result = results[0]
        assert len(progression_result["stages"]) >= 3
        assert progression_result["progression_velocity"]["stability_score"] > 0.5

    async def test_real_time_analytics_updates(self, relationship_insights_engine):
        """Test real-time analytics updates as new conversations arrive."""
        # Initialize with baseline data
        baseline_conversations = [
            InteractionRecord(
                id="baseline_1",
                user_input="Hello, how are you?",
                ai_response="I'm doing well, thank you!",
                emotion_detected="cheerfulness",
                emotion_confidence=0.8,
                sentiment_score=0.6,
                timestamp=datetime.now(timezone.utc) - timedelta(hours=2),
                response_quality=8.0,
                user_satisfaction=8.0
            )
        ]
        
        # Get baseline analytics
        baseline_analytics = await relationship_insights_engine.analyze_relationship_progression(
            conversations=baseline_conversations
        )
        
        # Add new conversation with high emotional content
        new_conversation = InteractionRecord(
            id="new_emotional",
            user_input="I want to share something deeply personal with you",
            ai_response="I'm honored that you trust me with your feelings",
            emotion_detected="vulnerability",
            emotion_confidence=0.95,
            sentiment_score=0.8,
            timestamp=datetime.now(timezone.utc),
            response_quality=9.5,
            user_satisfaction=9.5,
            metadata={"intimacy_level": 8, "vulnerability_shared": True}
        )
        
        updated_conversations = baseline_conversations + [new_conversation]
        
        # Get updated analytics
        updated_analytics = await relationship_insights_engine.analyze_relationship_progression(
            conversations=updated_conversations
        )
        
        # Verify analytics updated appropriately
        baseline_stage = baseline_analytics["current_stage"]["name"]
        updated_stage = updated_analytics["current_stage"]["name"]
        
        # Should show progression or deeper connection
        stage_progression = ["initial_meeting", "building_connection", "developing_trust", "deepening_bond"]
        baseline_index = stage_progression.index(baseline_stage) if baseline_stage in stage_progression else 0
        updated_index = stage_progression.index(updated_stage) if updated_stage in stage_progression else 0
        
        assert updated_index >= baseline_index  # Should progress or stay same

    async def test_analytics_data_validation(self, relationship_insights_engine):
        """Test analytics data validation and error handling."""
        # Test with invalid data
        invalid_conversations = [
            InteractionRecord(
                id="invalid_1",
                user_input="",  # Empty input
                ai_response="Response to empty input",
                emotion_detected="unknown_emotion",  # Invalid emotion
                emotion_confidence=1.5,  # Invalid confidence > 1.0
                sentiment_score=-2.0,  # Invalid sentiment score
                timestamp=datetime.now(timezone.utc),
                response_quality=15.0,  # Invalid quality > 10.0
                user_satisfaction=12.0  # Invalid satisfaction > 10.0
            )
        ]
        
        # Test validation and correction
        validation_result = await relationship_insights_engine.validate_conversation_data(
            conversations=invalid_conversations
        )
        
        assert validation_result["valid"] is False
        assert len(validation_result["errors"]) > 0
        assert "corrections_applied" in validation_result
        
        # Test with corrected data
        corrected_conversations = validation_result["corrected_data"]
        corrected_conv = corrected_conversations[0]
        
        assert 0.0 <= corrected_conv.emotion_confidence <= 1.0
        assert -1.0 <= corrected_conv.sentiment_score <= 1.0
        assert 0.0 <= corrected_conv.response_quality <= 10.0
        assert 0.0 <= corrected_conv.user_satisfaction <= 10.0

    async def test_custom_analytics_pipeline(self, relationship_insights_engine, sample_conversation_data):
        """Test custom analytics pipeline configuration."""
        # Configure custom pipeline
        custom_pipeline = {
            "stages": [
                {"name": "data_preprocessing", "enabled": True, "config": {"normalize_scores": True}},
                {"name": "pattern_detection", "enabled": True, "config": {"sensitivity": 0.8}},
                {"name": "trend_analysis", "enabled": True, "config": {"window_size": 14}},
                {"name": "predictive_modeling", "enabled": True, "config": {"horizon_days": 21}},
                {"name": "insight_generation", "enabled": True, "config": {"min_confidence": 0.7}}
            ],
            "output_format": "comprehensive"
        }
        
        # Run custom pipeline
        pipeline_result = await relationship_insights_engine.run_custom_pipeline(
            conversations=sample_conversation_data,
            pipeline_config=custom_pipeline
        )
        
        # Verify pipeline execution
        assert "pipeline_stages" in pipeline_result
        assert "final_insights" in pipeline_result
        assert "execution_metadata" in pipeline_result
        
        # Check each stage executed
        stages = pipeline_result["pipeline_stages"]
        expected_stages = ["data_preprocessing", "pattern_detection", "trend_analysis", "predictive_modeling", "insight_generation"]
        
        for stage_name in expected_stages:
            assert stage_name in stages
            assert stages[stage_name]["status"] == "completed"
            assert "output" in stages[stage_name]
        
        # Verify final insights quality
        insights = pipeline_result["final_insights"]
        assert "relationship_health_score" in insights
        assert "key_insights" in insights
        assert "actionable_recommendations" in insights
        
        assert 0.0 <= insights["relationship_health_score"] <= 1.0
        assert len(insights["key_insights"]) > 0
        assert len(insights["actionable_recommendations"]) > 0