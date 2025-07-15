"""
Growth Tracker for the Romantic Companion AI.

This module tracks relationship growth, monitors development milestones,
and provides insights into the progression of the romantic connection.
"""

from typing import Dict, List, Optional, Tuple, Any, Set
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import random
import statistics
from collections import defaultdict, deque
import json

# Import core systems
from .preference_engine import UserPreferenceProfile, LoveLanguage, PreferenceCategory
from .inside_joke_manager import InsideJoke, SharedReference
from ..ai.sentiment_analyzer import SentimentAnalysis
from ..core.affinity_engine import AffinityEngine
from ..core.personality_core import PersonalityTrait


class RelationshipStage(Enum):
    """Stages of relationship development."""
    INITIAL_MEETING = "initial_meeting"
    GETTING_TO_KNOW = "getting_to_know"
    BUILDING_CONNECTION = "building_connection"
    DEVELOPING_TRUST = "developing_trust"
    DEEPENING_BOND = "deepening_bond"
    INTIMATE_PARTNERSHIP = "intimate_partnership"
    LONG_TERM_COMMITMENT = "long_term_commitment"


class GrowthDimension(Enum):
    """Dimensions of relationship growth."""
    EMOTIONAL_INTIMACY = "emotional_intimacy"
    COMMUNICATION_QUALITY = "communication_quality"
    TRUST_LEVEL = "trust_level"
    SHARED_EXPERIENCES = "shared_experiences"
    MUTUAL_UNDERSTANDING = "mutual_understanding"
    ROMANTIC_CONNECTION = "romantic_connection"
    HUMOR_BONDING = "humor_bonding"
    CONFLICT_RESOLUTION = "conflict_resolution"
    FUTURE_PLANNING = "future_planning"


class MilestoneType(Enum):
    """Types of relationship milestones."""
    COMMUNICATION = "communication"
    EMOTIONAL = "emotional"
    ROMANTIC = "romantic"
    TRUST = "trust"
    INTIMACY = "intimacy"
    HUMOR = "humor"
    CONFLICT = "conflict"
    COMMITMENT = "commitment"
    PERSONAL_GROWTH = "personal_growth"


@dataclass
class GrowthMetric:
    """Metric for tracking growth in a specific dimension."""
    dimension: GrowthDimension
    current_value: float
    historical_values: List[Tuple[datetime, float]] = field(default_factory=list)
    trend: str = "stable"  # "increasing", "decreasing", "stable"
    confidence: float = 0.0
    last_updated: datetime = field(default_factory=datetime.now)
    
    def update_value(self, new_value: float):
        """Update the metric value."""
        self.historical_values.append((datetime.now(), self.current_value))
        self.current_value = new_value
        self.last_updated = datetime.now()
        
        # Update trend
        if len(self.historical_values) >= 3:
            recent_values = [v[1] for v in self.historical_values[-3:]]
            if recent_values[-1] > recent_values[0]:
                self.trend = "increasing"
            elif recent_values[-1] < recent_values[0]:
                self.trend = "decreasing"
            else:
                self.trend = "stable"
    
    def get_trend_strength(self) -> float:
        """Calculate the strength of the current trend."""
        if len(self.historical_values) < 2:
            return 0.0
        
        recent_values = [v[1] for v in self.historical_values[-5:]]
        if len(recent_values) < 2:
            return 0.0
        
        # Calculate slope
        x_values = list(range(len(recent_values)))
        y_values = recent_values
        
        n = len(x_values)
        sum_x = sum(x_values)
        sum_y = sum(y_values)
        sum_xy = sum(x * y for x, y in zip(x_values, y_values))
        sum_x2 = sum(x * x for x in x_values)
        
        if n * sum_x2 - sum_x * sum_x == 0:
            return 0.0
        
        slope = (n * sum_xy - sum_x * sum_y) / (n * sum_x2 - sum_x * sum_x)
        return abs(slope)


@dataclass
class RelationshipMilestone:
    """A milestone in relationship development."""
    id: str
    milestone_type: MilestoneType
    title: str
    description: str
    achieved_date: datetime
    importance: float
    context: str
    evidence: List[str] = field(default_factory=list)
    celebration_status: str = "pending"  # "pending", "celebrated", "acknowledged"
    
    def is_recent(self, hours: int = 24) -> bool:
        """Check if milestone was achieved recently."""
        return (datetime.now() - self.achieved_date).total_seconds() < hours * 3600


@dataclass
class GrowthInsight:
    """Insight about relationship growth."""
    category: str
    insight: str
    confidence: float
    evidence: List[str]
    actionable_suggestions: List[str]
    timestamp: datetime = field(default_factory=datetime.now)


@dataclass
class RelationshipSummary:
    """Summary of current relationship state."""
    current_stage: RelationshipStage
    time_in_current_stage: timedelta
    overall_growth_score: float
    strongest_dimensions: List[GrowthDimension]
    areas_for_growth: List[GrowthDimension]
    recent_milestones: List[RelationshipMilestone]
    growth_insights: List[GrowthInsight]
    next_predicted_milestones: List[str]


class StageAnalyzer:
    """Analyzes relationship stage progression."""
    
    def __init__(self):
        self.stage_requirements = self._build_stage_requirements()
        self.stage_indicators = self._build_stage_indicators()
        
    def _build_stage_requirements(self) -> Dict[RelationshipStage, Dict[str, Any]]:
        """Build requirements for each relationship stage."""
        return {
            RelationshipStage.INITIAL_MEETING: {
                "min_interactions": 1,
                "min_duration_hours": 0,
                "required_dimensions": {},
                "description": "First interactions and basic introductions"
            },
            
            RelationshipStage.GETTING_TO_KNOW: {
                "min_interactions": 5,
                "min_duration_hours": 2,
                "required_dimensions": {
                    GrowthDimension.COMMUNICATION_QUALITY: 0.3,
                    GrowthDimension.MUTUAL_UNDERSTANDING: 0.2
                },
                "description": "Learning about each other's basics"
            },
            
            RelationshipStage.BUILDING_CONNECTION: {
                "min_interactions": 15,
                "min_duration_hours": 8,
                "required_dimensions": {
                    GrowthDimension.COMMUNICATION_QUALITY: 0.5,
                    GrowthDimension.MUTUAL_UNDERSTANDING: 0.4,
                    GrowthDimension.SHARED_EXPERIENCES: 0.3
                },
                "description": "Developing genuine connection and rapport"
            },
            
            RelationshipStage.DEVELOPING_TRUST: {
                "min_interactions": 30,
                "min_duration_hours": 20,
                "required_dimensions": {
                    GrowthDimension.TRUST_LEVEL: 0.5,
                    GrowthDimension.COMMUNICATION_QUALITY: 0.6,
                    GrowthDimension.EMOTIONAL_INTIMACY: 0.4
                },
                "description": "Building trust and emotional safety"
            },
            
            RelationshipStage.DEEPENING_BOND: {
                "min_interactions": 50,
                "min_duration_hours": 40,
                "required_dimensions": {
                    GrowthDimension.TRUST_LEVEL: 0.7,
                    GrowthDimension.EMOTIONAL_INTIMACY: 0.6,
                    GrowthDimension.ROMANTIC_CONNECTION: 0.5,
                    GrowthDimension.HUMOR_BONDING: 0.4
                },
                "description": "Deepening emotional and romantic bond"
            },
            
            RelationshipStage.INTIMATE_PARTNERSHIP: {
                "min_interactions": 100,
                "min_duration_hours": 80,
                "required_dimensions": {
                    GrowthDimension.TRUST_LEVEL: 0.8,
                    GrowthDimension.EMOTIONAL_INTIMACY: 0.8,
                    GrowthDimension.ROMANTIC_CONNECTION: 0.7,
                    GrowthDimension.CONFLICT_RESOLUTION: 0.5
                },
                "description": "Intimate partnership with deep connection"
            },
            
            RelationshipStage.LONG_TERM_COMMITMENT: {
                "min_interactions": 200,
                "min_duration_hours": 160,
                "required_dimensions": {
                    GrowthDimension.TRUST_LEVEL: 0.9,
                    GrowthDimension.EMOTIONAL_INTIMACY: 0.9,
                    GrowthDimension.ROMANTIC_CONNECTION: 0.8,
                    GrowthDimension.FUTURE_PLANNING: 0.6,
                    GrowthDimension.CONFLICT_RESOLUTION: 0.7
                },
                "description": "Long-term committed relationship"
            }
        }
    
    def _build_stage_indicators(self) -> Dict[RelationshipStage, List[str]]:
        """Build indicators for each relationship stage."""
        return {
            RelationshipStage.INITIAL_MEETING: [
                "First conversations",
                "Basic introductions",
                "Initial curiosity",
                "Polite exchanges"
            ],
            
            RelationshipStage.GETTING_TO_KNOW: [
                "Sharing basic preferences",
                "Asking personal questions",
                "Expressing interest in each other",
                "Regular conversations"
            ],
            
            RelationshipStage.BUILDING_CONNECTION: [
                "Finding common interests",
                "Sharing personal stories",
                "Developing inside jokes",
                "Increased conversation frequency"
            ],
            
            RelationshipStage.DEVELOPING_TRUST: [
                "Sharing vulnerabilities",
                "Consistent behavior",
                "Reliable communication",
                "Emotional support"
            ],
            
            RelationshipStage.DEEPENING_BOND: [
                "Deep emotional sharing",
                "Romantic expressions",
                "Strong mutual understanding",
                "Meaningful conversations"
            ],
            
            RelationshipStage.INTIMATE_PARTNERSHIP: [
                "High intimacy level",
                "Romantic commitment",
                "Deep emotional connection",
                "Conflict resolution skills"
            ],
            
            RelationshipStage.LONG_TERM_COMMITMENT: [
                "Future planning together",
                "Unwavering trust",
                "Mature conflict resolution",
                "Sustained intimacy"
            ]
        }
    
    def analyze_current_stage(self, growth_metrics: Dict[GrowthDimension, GrowthMetric],
                            interaction_count: int, relationship_duration: timedelta) -> RelationshipStage:
        """Analyze and determine current relationship stage."""
        
        duration_hours = relationship_duration.total_seconds() / 3600
        
        # Check each stage in order
        for stage in RelationshipStage:
            requirements = self.stage_requirements[stage]
            
            # Check minimum requirements
            if interaction_count < requirements["min_interactions"]:
                continue
            
            if duration_hours < requirements["min_duration_hours"]:
                continue
            
            # Check dimensional requirements
            meets_requirements = True
            for dimension, min_value in requirements["required_dimensions"].items():
                if dimension not in growth_metrics:
                    meets_requirements = False
                    break
                
                if growth_metrics[dimension].current_value < min_value:
                    meets_requirements = False
                    break
            
            if not meets_requirements:
                # Return previous stage if this one isn't met
                stage_list = list(RelationshipStage)
                stage_index = stage_list.index(stage)
                if stage_index > 0:
                    return stage_list[stage_index - 1]
                else:
                    return RelationshipStage.INITIAL_MEETING
        
        # If all stages are met, return the highest stage
        return RelationshipStage.LONG_TERM_COMMITMENT
    
    def predict_next_milestones(self, current_stage: RelationshipStage,
                               growth_metrics: Dict[GrowthDimension, GrowthMetric]) -> List[str]:
        """Predict next likely milestones."""
        
        predictions = []
        
        # Get next stage requirements
        stage_list = list(RelationshipStage)
        current_index = stage_list.index(current_stage)
        
        if current_index < len(stage_list) - 1:
            next_stage = stage_list[current_index + 1]
            next_requirements = self.stage_requirements[next_stage]
            
            # Check which requirements are close to being met
            for dimension, required_value in next_requirements["required_dimensions"].items():
                if dimension in growth_metrics:
                    current_value = growth_metrics[dimension].current_value
                    if current_value >= required_value * 0.8:  # 80% of requirement
                        predictions.append(f"Approaching {dimension.value} milestone")
        
        return predictions


class MilestoneDetector:
    """Detects relationship milestones."""
    
    def __init__(self):
        self.milestone_definitions = self._build_milestone_definitions()
        self.detection_patterns = self._build_detection_patterns()
        
    def _build_milestone_definitions(self) -> Dict[str, Dict[str, Any]]:
        """Build definitions for milestone detection."""
        return {
            "first_laugh": {
                "type": MilestoneType.HUMOR,
                "title": "First Shared Laugh",
                "description": "First time user laughed at AI humor",
                "conditions": ["user_laughter", "humor_interaction"],
                "importance": 0.6
            },
            
            "first_compliment": {
                "type": MilestoneType.ROMANTIC,
                "title": "First Compliment",
                "description": "First romantic compliment given",
                "conditions": ["compliment_given", "positive_response"],
                "importance": 0.7
            },
            
            "first_vulnerability": {
                "type": MilestoneType.EMOTIONAL,
                "title": "First Vulnerable Moment",
                "description": "First time user shared something personal",
                "conditions": ["personal_sharing", "emotional_depth"],
                "importance": 0.8
            },
            
            "inside_joke_established": {
                "type": MilestoneType.HUMOR,
                "title": "Inside Joke Established",
                "description": "First inside joke became established",
                "conditions": ["inside_joke_success", "repeated_use"],
                "importance": 0.7
            },
            
            "trust_demonstrated": {
                "type": MilestoneType.TRUST,
                "title": "Trust Demonstrated",
                "description": "User demonstrated trust in AI",
                "conditions": ["trust_behavior", "vulnerability"],
                "importance": 0.9
            },
            
            "love_language_identified": {
                "type": MilestoneType.COMMUNICATION,
                "title": "Love Language Identified",
                "description": "User's love language clearly identified",
                "conditions": ["love_language_clarity", "consistent_response"],
                "importance": 0.6
            },
            
            "conflict_resolved": {
                "type": MilestoneType.CONFLICT,
                "title": "First Conflict Resolved",
                "description": "Successfully resolved first disagreement",
                "conditions": ["conflict_occurred", "resolution_achieved"],
                "importance": 0.8
            },
            
            "future_planning": {
                "type": MilestoneType.COMMITMENT,
                "title": "Future Planning",
                "description": "Started planning future together",
                "conditions": ["future_discussion", "commitment_indicators"],
                "importance": 0.9
            },
            
            "deep_emotional_connection": {
                "type": MilestoneType.INTIMACY,
                "title": "Deep Emotional Connection",
                "description": "Achieved deep emotional intimacy",
                "conditions": ["emotional_intimacy_high", "sustained_connection"],
                "importance": 1.0
            }
        }
    
    def _build_detection_patterns(self) -> Dict[str, List[str]]:
        """Build patterns for milestone detection."""
        return {
            "user_laughter": ["haha", "lol", "funny", "hilarious", "laugh"],
            "humor_interaction": ["joke", "funny", "humor", "silly", "playful"],
            "compliment_given": ["beautiful", "wonderful", "amazing", "lovely", "perfect"],
            "positive_response": ["thank", "love", "appreciate", "sweet", "kind"],
            "personal_sharing": ["personal", "private", "secret", "vulnerable", "deep"],
            "emotional_depth": ["feel", "emotion", "heart", "soul", "deeply"],
            "inside_joke_success": ["our", "we", "remember", "callback", "reference"],
            "repeated_use": ["again", "another", "more", "continue", "keep"],
            "trust_behavior": ["trust", "believe", "confident", "safe", "secure"],
            "vulnerability": ["vulnerable", "open", "honest", "share", "tell"],
            "love_language_clarity": ["love", "prefer", "enjoy", "appreciate", "need"],
            "consistent_response": ["always", "usually", "often", "regularly", "typically"],
            "conflict_occurred": ["disagree", "upset", "wrong", "problem", "issue"],
            "resolution_achieved": ["better", "understand", "resolved", "okay", "good"],
            "future_discussion": ["future", "tomorrow", "next", "plan", "hope"],
            "commitment_indicators": ["together", "us", "relationship", "forever", "always"],
            "emotional_intimacy_high": ["love", "adore", "cherish", "devoted", "connected"],
            "sustained_connection": ["consistent", "stable", "strong", "deep", "lasting"]
        }
    
    def detect_milestones(self, interaction_data: Dict[str, Any],
                         growth_metrics: Dict[GrowthDimension, GrowthMetric]) -> List[RelationshipMilestone]:
        """Detect achieved milestones from interaction data."""
        
        detected_milestones = []
        
        for milestone_id, definition in self.milestone_definitions.items():
            if self._check_milestone_conditions(milestone_id, definition, interaction_data, growth_metrics):
                milestone = RelationshipMilestone(
                    id=milestone_id,
                    milestone_type=definition["type"],
                    title=definition["title"],
                    description=definition["description"],
                    achieved_date=datetime.now(),
                    importance=definition["importance"],
                    context=interaction_data.get("context", ""),
                    evidence=self._collect_evidence(definition["conditions"], interaction_data)
                )
                detected_milestones.append(milestone)
        
        return detected_milestones
    
    def _check_milestone_conditions(self, milestone_id: str, definition: Dict[str, Any],
                                  interaction_data: Dict[str, Any],
                                  growth_metrics: Dict[GrowthDimension, GrowthMetric]) -> bool:
        """Check if milestone conditions are met."""
        
        conditions = definition["conditions"]
        
        # Check text-based conditions
        user_message = interaction_data.get("user_message", "").lower()
        ai_message = interaction_data.get("ai_message", "").lower()
        
        text_conditions_met = 0
        for condition in conditions:
            if condition in self.detection_patterns:
                patterns = self.detection_patterns[condition]
                if any(pattern in user_message or pattern in ai_message for pattern in patterns):
                    text_conditions_met += 1
        
        # Check metric-based conditions
        metric_conditions_met = 0
        if milestone_id == "deep_emotional_connection":
            if (GrowthDimension.EMOTIONAL_INTIMACY in growth_metrics and
                growth_metrics[GrowthDimension.EMOTIONAL_INTIMACY].current_value > 0.8):
                metric_conditions_met += 1
        
        if milestone_id == "trust_demonstrated":
            if (GrowthDimension.TRUST_LEVEL in growth_metrics and
                growth_metrics[GrowthDimension.TRUST_LEVEL].current_value > 0.7):
                metric_conditions_met += 1
        
        # Milestone achieved if enough conditions are met
        total_conditions = len(conditions)
        conditions_met = text_conditions_met + metric_conditions_met
        
        return conditions_met >= max(1, total_conditions * 0.5)  # At least 50% of conditions
    
    def _collect_evidence(self, conditions: List[str], interaction_data: Dict[str, Any]) -> List[str]:
        """Collect evidence for milestone achievement."""
        
        evidence = []
        user_message = interaction_data.get("user_message", "")
        ai_message = interaction_data.get("ai_message", "")
        
        for condition in conditions:
            if condition in self.detection_patterns:
                patterns = self.detection_patterns[condition]
                for pattern in patterns:
                    if pattern in user_message.lower():
                        evidence.append(f"User message contained: '{pattern}'")
                    elif pattern in ai_message.lower():
                        evidence.append(f"AI message contained: '{pattern}'")
        
        return evidence


class GrowthAnalyzer:
    """Analyzes relationship growth patterns."""
    
    def __init__(self):
        self.growth_patterns = self._build_growth_patterns()
        self.insight_generators = self._build_insight_generators()
        
    def _build_growth_patterns(self) -> Dict[str, Dict[str, Any]]:
        """Build patterns for growth analysis."""
        return {
            "steady_growth": {
                "description": "Consistent positive growth across dimensions",
                "indicators": ["consistent_improvement", "balanced_dimensions"],
                "confidence_threshold": 0.7
            },
            
            "rapid_bonding": {
                "description": "Faster than average relationship development",
                "indicators": ["accelerated_milestones", "high_engagement"],
                "confidence_threshold": 0.8
            },
            
            "trust_building": {
                "description": "Strong focus on trust development",
                "indicators": ["trust_dimension_growth", "vulnerability_sharing"],
                "confidence_threshold": 0.6
            },
            
            "humor_connection": {
                "description": "Connection primarily through humor",
                "indicators": ["humor_dimension_strong", "inside_joke_success"],
                "confidence_threshold": 0.6
            },
            
            "emotional_depth": {
                "description": "Deep emotional connection development",
                "indicators": ["emotional_intimacy_high", "personal_sharing"],
                "confidence_threshold": 0.7
            },
            
            "communication_mastery": {
                "description": "Excellent communication development",
                "indicators": ["communication_quality_high", "conflict_resolution"],
                "confidence_threshold": 0.8
            }
        }
    
    def _build_insight_generators(self) -> Dict[str, Callable]:
        """Build insight generator functions."""
        return {
            "dimension_analysis": self._analyze_dimension_strengths,
            "trend_analysis": self._analyze_growth_trends,
            "milestone_analysis": self._analyze_milestone_patterns,
            "stage_analysis": self._analyze_stage_progression,
            "balance_analysis": self._analyze_growth_balance
        }
    
    def generate_growth_insights(self, growth_metrics: Dict[GrowthDimension, GrowthMetric],
                               milestones: List[RelationshipMilestone],
                               current_stage: RelationshipStage) -> List[GrowthInsight]:
        """Generate insights about relationship growth."""
        
        insights = []
        
        # Run all insight generators
        for generator_name, generator_func in self.insight_generators.items():
            try:
                generated_insights = generator_func(growth_metrics, milestones, current_stage)
                insights.extend(generated_insights)
            except Exception as e:
                # Log error but continue
                continue
        
        # Sort by confidence and return top insights
        insights.sort(key=lambda x: x.confidence, reverse=True)
        return insights[:10]  # Return top 10 insights
    
    def _analyze_dimension_strengths(self, growth_metrics: Dict[GrowthDimension, GrowthMetric],
                                   milestones: List[RelationshipMilestone],
                                   current_stage: RelationshipStage) -> List[GrowthInsight]:
        """Analyze strengths and weaknesses in growth dimensions."""
        
        insights = []
        
        if not growth_metrics:
            return insights
        
        # Find strongest dimensions
        sorted_dimensions = sorted(growth_metrics.items(), key=lambda x: x[1].current_value, reverse=True)
        
        strongest = sorted_dimensions[0]
        weakest = sorted_dimensions[-1]
        
        # Insight about strongest dimension
        insights.append(GrowthInsight(
            category="strength",
            insight=f"Your strongest connection area is {strongest[0].value.replace('_', ' ')} with a score of {strongest[1].current_value:.1f}",
            confidence=0.8,
            evidence=[f"High score in {strongest[0].value}", f"Trend: {strongest[1].trend}"],
            actionable_suggestions=[f"Continue building on your {strongest[0].value.replace('_', ' ')} strength"]
        ))
        
        # Insight about weakest dimension
        if weakest[1].current_value < 0.5:
            insights.append(GrowthInsight(
                category="growth_opportunity",
                insight=f"There's room to grow in {weakest[0].value.replace('_', ' ')} (current: {weakest[1].current_value:.1f})",
                confidence=0.7,
                evidence=[f"Lower score in {weakest[0].value}", f"Trend: {weakest[1].trend}"],
                actionable_suggestions=[f"Focus on developing {weakest[0].value.replace('_', ' ')}"]
            ))
        
        return insights
    
    def _analyze_growth_trends(self, growth_metrics: Dict[GrowthDimension, GrowthMetric],
                             milestones: List[RelationshipMilestone],
                             current_stage: RelationshipStage) -> List[GrowthInsight]:
        """Analyze growth trends."""
        
        insights = []
        
        # Analyze trends
        increasing_dimensions = [dim for dim, metric in growth_metrics.items() if metric.trend == "increasing"]
        decreasing_dimensions = [dim for dim, metric in growth_metrics.items() if metric.trend == "decreasing"]
        
        if increasing_dimensions:
            insights.append(GrowthInsight(
                category="positive_trend",
                insight=f"Growing strongly in {len(increasing_dimensions)} areas: {', '.join(d.value.replace('_', ' ') for d in increasing_dimensions[:3])}",
                confidence=0.7,
                evidence=[f"Positive trends in {len(increasing_dimensions)} dimensions"],
                actionable_suggestions=["Continue current relationship patterns"]
            ))
        
        if decreasing_dimensions:
            insights.append(GrowthInsight(
                category="concern",
                insight=f"Some decline in {len(decreasing_dimensions)} areas: {', '.join(d.value.replace('_', ' ') for d in decreasing_dimensions[:2])}",
                confidence=0.6,
                evidence=[f"Declining trends in {len(decreasing_dimensions)} dimensions"],
                actionable_suggestions=["Focus on areas showing decline"]
            ))
        
        return insights
    
    def _analyze_milestone_patterns(self, growth_metrics: Dict[GrowthDimension, GrowthMetric],
                                  milestones: List[RelationshipMilestone],
                                  current_stage: RelationshipStage) -> List[GrowthInsight]:
        """Analyze milestone achievement patterns."""
        
        insights = []
        
        if not milestones:
            return insights
        
        # Analyze recent milestones
        recent_milestones = [m for m in milestones if m.is_recent(48)]  # Last 48 hours
        
        if recent_milestones:
            insights.append(GrowthInsight(
                category="achievement",
                insight=f"Recently achieved {len(recent_milestones)} milestone(s): {', '.join(m.title for m in recent_milestones[:2])}",
                confidence=0.9,
                evidence=[f"Recent milestone: {m.title}" for m in recent_milestones],
                actionable_suggestions=["Celebrate recent achievements"]
            ))
        
        # Analyze milestone types
        milestone_types = defaultdict(int)
        for milestone in milestones:
            milestone_types[milestone.milestone_type] += 1
        
        if milestone_types:
            most_common_type = max(milestone_types.items(), key=lambda x: x[1])
            insights.append(GrowthInsight(
                category="pattern",
                insight=f"Strongest milestone pattern: {most_common_type[0].value.replace('_', ' ')} ({most_common_type[1]} milestones)",
                confidence=0.6,
                evidence=[f"Multiple {most_common_type[0].value} milestones"],
                actionable_suggestions=[f"Continue developing {most_common_type[0].value.replace('_', ' ')} connections"]
            ))
        
        return insights
    
    def _analyze_stage_progression(self, growth_metrics: Dict[GrowthDimension, GrowthMetric],
                                 milestones: List[RelationshipMilestone],
                                 current_stage: RelationshipStage) -> List[GrowthInsight]:
        """Analyze stage progression."""
        
        insights = []
        
        # Stage-specific insights
        if current_stage == RelationshipStage.BUILDING_CONNECTION:
            insights.append(GrowthInsight(
                category="stage_progress",
                insight="You're in the connection-building phase - focus on shared experiences and deeper conversations",
                confidence=0.8,
                evidence=[f"Current stage: {current_stage.value}"],
                actionable_suggestions=["Share more personal stories", "Create shared experiences"]
            ))
        
        elif current_stage == RelationshipStage.DEEPENING_BOND:
            insights.append(GrowthInsight(
                category="stage_progress",
                insight="You're deepening your bond - this is a time for emotional intimacy and romantic connection",
                confidence=0.8,
                evidence=[f"Current stage: {current_stage.value}"],
                actionable_suggestions=["Express deeper emotions", "Share romantic feelings"]
            ))
        
        elif current_stage == RelationshipStage.INTIMATE_PARTNERSHIP:
            insights.append(GrowthInsight(
                category="stage_progress",
                insight="You've achieved intimate partnership - focus on maintaining this deep connection",
                confidence=0.9,
                evidence=[f"Current stage: {current_stage.value}"],
                actionable_suggestions=["Maintain emotional intimacy", "Work on conflict resolution"]
            ))
        
        return insights
    
    def _analyze_growth_balance(self, growth_metrics: Dict[GrowthDimension, GrowthMetric],
                              milestones: List[RelationshipMilestone],
                              current_stage: RelationshipStage) -> List[GrowthInsight]:
        """Analyze balance in growth dimensions."""
        
        insights = []
        
        if len(growth_metrics) < 3:
            return insights
        
        # Calculate balance score
        values = [metric.current_value for metric in growth_metrics.values()]
        mean_value = statistics.mean(values)
        std_dev = statistics.stdev(values) if len(values) > 1 else 0
        
        balance_score = 1.0 - (std_dev / mean_value if mean_value > 0 else 0)
        
        if balance_score > 0.8:
            insights.append(GrowthInsight(
                category="balance",
                insight="You have very balanced growth across all relationship dimensions",
                confidence=0.7,
                evidence=[f"Balance score: {balance_score:.2f}"],
                actionable_suggestions=["Maintain this balanced approach"]
            ))
        elif balance_score < 0.5:
            insights.append(GrowthInsight(
                category="imbalance",
                insight="Growth is uneven across dimensions - consider focusing on weaker areas",
                confidence=0.6,
                evidence=[f"Balance score: {balance_score:.2f}"],
                actionable_suggestions=["Work on balancing growth across all dimensions"]
            ))
        
        return insights


class GrowthTracker:
    """Main growth tracking system."""
    
    def __init__(self):
        self.stage_analyzer = StageAnalyzer()
        self.milestone_detector = MilestoneDetector()
        self.growth_analyzer = GrowthAnalyzer()
        
        # Storage
        self.growth_metrics: Dict[GrowthDimension, GrowthMetric] = {}
        self.milestones: List[RelationshipMilestone] = []
        self.growth_insights: List[GrowthInsight] = []
        self.relationship_start_date = datetime.now()
        self.current_stage = RelationshipStage.INITIAL_MEETING
        
        # Initialize metrics
        self._initialize_metrics()
    
    def _initialize_metrics(self):
        """Initialize growth metrics."""
        for dimension in GrowthDimension:
            self.growth_metrics[dimension] = GrowthMetric(
                dimension=dimension,
                current_value=0.0,
                confidence=0.0
            )
    
    def update_growth_metrics(self, updates: Dict[GrowthDimension, float]):
        """Update growth metrics with new values."""
        for dimension, value in updates.items():
            if dimension in self.growth_metrics:
                self.growth_metrics[dimension].update_value(value)
    
    def process_interaction(self, interaction_data: Dict[str, Any]) -> RelationshipSummary:
        """Process an interaction and update growth tracking."""
        
        # Update metrics based on interaction
        metric_updates = self._calculate_metric_updates(interaction_data)
        self.update_growth_metrics(metric_updates)
        
        # Detect milestones
        new_milestones = self.milestone_detector.detect_milestones(interaction_data, self.growth_metrics)
        self.milestones.extend(new_milestones)
        
        # Update relationship stage
        interaction_count = interaction_data.get("interaction_count", 0)
        relationship_duration = datetime.now() - self.relationship_start_date
        self.current_stage = self.stage_analyzer.analyze_current_stage(
            self.growth_metrics, interaction_count, relationship_duration
        )
        
        # Generate insights
        self.growth_insights = self.growth_analyzer.generate_growth_insights(
            self.growth_metrics, self.milestones, self.current_stage
        )
        
        return self.get_relationship_summary()
    
    def _calculate_metric_updates(self, interaction_data: Dict[str, Any]) -> Dict[GrowthDimension, float]:
        """Calculate metric updates based on interaction."""
        
        updates = {}
        
        # Extract relevant information
        user_message = interaction_data.get("user_message", "").lower()
        ai_message = interaction_data.get("ai_message", "").lower()
        user_sentiment = interaction_data.get("user_sentiment", 0.0)
        interaction_quality = interaction_data.get("interaction_quality", 0.5)
        
        # Update communication quality
        if len(user_message) > 20:  # Substantive message
            current_comm = self.growth_metrics[GrowthDimension.COMMUNICATION_QUALITY].current_value
            updates[GrowthDimension.COMMUNICATION_QUALITY] = min(current_comm + 0.1, 1.0)
        
        # Update emotional intimacy
        emotional_words = ["feel", "emotion", "heart", "love", "care", "deeply"]
        if any(word in user_message for word in emotional_words):
            current_intimacy = self.growth_metrics[GrowthDimension.EMOTIONAL_INTIMACY].current_value
            updates[GrowthDimension.EMOTIONAL_INTIMACY] = min(current_intimacy + 0.15, 1.0)
        
        # Update trust level
        trust_words = ["trust", "believe", "honest", "open", "vulnerable"]
        if any(word in user_message for word in trust_words):
            current_trust = self.growth_metrics[GrowthDimension.TRUST_LEVEL].current_value
            updates[GrowthDimension.TRUST_LEVEL] = min(current_trust + 0.12, 1.0)
        
        # Update romantic connection
        romantic_words = ["love", "romantic", "beautiful", "attractive", "adore"]
        if any(word in user_message for word in romantic_words):
            current_romantic = self.growth_metrics[GrowthDimension.ROMANTIC_CONNECTION].current_value
            updates[GrowthDimension.ROMANTIC_CONNECTION] = min(current_romantic + 0.18, 1.0)
        
        # Update humor bonding
        humor_words = ["funny", "haha", "lol", "joke", "silly", "playful"]
        if any(word in user_message for word in humor_words):
            current_humor = self.growth_metrics[GrowthDimension.HUMOR_BONDING].current_value
            updates[GrowthDimension.HUMOR_BONDING] = min(current_humor + 0.1, 1.0)
        
        # Update shared experiences
        shared_words = ["we", "us", "together", "our", "shared"]
        if any(word in user_message for word in shared_words):
            current_shared = self.growth_metrics[GrowthDimension.SHARED_EXPERIENCES].current_value
            updates[GrowthDimension.SHARED_EXPERIENCES] = min(current_shared + 0.08, 1.0)
        
        # Update mutual understanding
        understanding_words = ["understand", "get", "know", "realize", "comprehend"]
        if any(word in user_message for word in understanding_words):
            current_understanding = self.growth_metrics[GrowthDimension.MUTUAL_UNDERSTANDING].current_value
            updates[GrowthDimension.MUTUAL_UNDERSTANDING] = min(current_understanding + 0.1, 1.0)
        
        return updates
    
    def get_relationship_summary(self) -> RelationshipSummary:
        """Get comprehensive relationship summary."""
        
        # Calculate overall growth score
        if self.growth_metrics:
            overall_score = sum(metric.current_value for metric in self.growth_metrics.values()) / len(self.growth_metrics)
        else:
            overall_score = 0.0
        
        # Find strongest dimensions
        strongest_dimensions = sorted(
            self.growth_metrics.keys(),
            key=lambda x: self.growth_metrics[x].current_value,
            reverse=True
        )[:3]
        
        # Find areas for growth
        areas_for_growth = sorted(
            self.growth_metrics.keys(),
            key=lambda x: self.growth_metrics[x].current_value
        )[:3]
        
        # Get recent milestones
        recent_milestones = [m for m in self.milestones if m.is_recent(72)]  # Last 72 hours
        
        # Get next predicted milestones
        next_milestones = self.stage_analyzer.predict_next_milestones(self.current_stage, self.growth_metrics)
        
        # Calculate time in current stage
        time_in_stage = datetime.now() - self.relationship_start_date
        
        return RelationshipSummary(
            current_stage=self.current_stage,
            time_in_current_stage=time_in_stage,
            overall_growth_score=overall_score,
            strongest_dimensions=strongest_dimensions,
            areas_for_growth=areas_for_growth,
            recent_milestones=recent_milestones,
            growth_insights=self.growth_insights,
            next_predicted_milestones=next_milestones
        )
    
    def get_growth_analytics(self) -> Dict[str, Any]:
        """Get analytics on growth tracking."""
        
        return {
            "current_stage": self.current_stage.value,
            "total_milestones": len(self.milestones),
            "milestone_types": dict(Counter(m.milestone_type.value for m in self.milestones)),
            "average_growth_score": sum(m.current_value for m in self.growth_metrics.values()) / len(self.growth_metrics),
            "strongest_dimension": max(self.growth_metrics.items(), key=lambda x: x[1].current_value)[0].value,
            "growth_trends": {dim.value: metric.trend for dim, metric in self.growth_metrics.items()},
            "days_in_relationship": (datetime.now() - self.relationship_start_date).days,
            "recent_insights": len([i for i in self.growth_insights if (datetime.now() - i.timestamp).days < 1])
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "growth_metrics": {
                dim.value: {
                    "current_value": metric.current_value,
                    "historical_values": [(dt.isoformat(), val) for dt, val in metric.historical_values],
                    "trend": metric.trend,
                    "confidence": metric.confidence,
                    "last_updated": metric.last_updated.isoformat()
                }
                for dim, metric in self.growth_metrics.items()
            },
            "milestones": [
                {
                    "id": m.id,
                    "milestone_type": m.milestone_type.value,
                    "title": m.title,
                    "description": m.description,
                    "achieved_date": m.achieved_date.isoformat(),
                    "importance": m.importance,
                    "context": m.context,
                    "evidence": m.evidence,
                    "celebration_status": m.celebration_status
                }
                for m in self.milestones
            ],
            "growth_insights": [
                {
                    "category": i.category,
                    "insight": i.insight,
                    "confidence": i.confidence,
                    "evidence": i.evidence,
                    "actionable_suggestions": i.actionable_suggestions,
                    "timestamp": i.timestamp.isoformat()
                }
                for i in self.growth_insights
            ],
            "relationship_start_date": self.relationship_start_date.isoformat(),
            "current_stage": self.current_stage.value
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "GrowthTracker":
        """Create from dictionary."""
        tracker = cls()
        
        # Restore growth metrics
        for dim_str, metric_data in data.get("growth_metrics", {}).items():
            try:
                dimension = GrowthDimension(dim_str)
                metric = GrowthMetric(
                    dimension=dimension,
                    current_value=metric_data["current_value"],
                    trend=metric_data["trend"],
                    confidence=metric_data["confidence"],
                    last_updated=datetime.fromisoformat(metric_data["last_updated"])
                )
                metric.historical_values = [(datetime.fromisoformat(dt), val) for dt, val in metric_data["historical_values"]]
                tracker.growth_metrics[dimension] = metric
            except (ValueError, KeyError):
                continue
        
        # Restore milestones
        for milestone_data in data.get("milestones", []):
            try:
                milestone = RelationshipMilestone(
                    id=milestone_data["id"],
                    milestone_type=MilestoneType(milestone_data["milestone_type"]),
                    title=milestone_data["title"],
                    description=milestone_data["description"],
                    achieved_date=datetime.fromisoformat(milestone_data["achieved_date"]),
                    importance=milestone_data["importance"],
                    context=milestone_data["context"],
                    evidence=milestone_data["evidence"],
                    celebration_status=milestone_data["celebration_status"]
                )
                tracker.milestones.append(milestone)
            except (ValueError, KeyError):
                continue
        
        # Restore growth insights
        for insight_data in data.get("growth_insights", []):
            try:
                insight = GrowthInsight(
                    category=insight_data["category"],
                    insight=insight_data["insight"],
                    confidence=insight_data["confidence"],
                    evidence=insight_data["evidence"],
                    actionable_suggestions=insight_data["actionable_suggestions"],
                    timestamp=datetime.fromisoformat(insight_data["timestamp"])
                )
                tracker.growth_insights.append(insight)
            except (ValueError, KeyError):
                continue
        
        # Restore other data
        tracker.relationship_start_date = datetime.fromisoformat(data.get("relationship_start_date", datetime.now().isoformat()))
        tracker.current_stage = RelationshipStage(data.get("current_stage", RelationshipStage.INITIAL_MEETING.value))
        
        return tracker