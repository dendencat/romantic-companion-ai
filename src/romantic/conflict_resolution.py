"""
Conflict Resolution System for the Romantic Companion AI.

This module provides sophisticated conflict detection and resolution capabilities
including tension detection, apology strategies, boundary respect, and healthy
communication modeling.
"""

from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import random
import re
from collections import defaultdict

# Import core systems
from ..ai.sentiment_analyzer import SentimentAnalysis
from ..core.personality_core import PersonalityTrait
from ..core.affinity_engine import AffinityEngine
from ..core.memory_system import ImportanceLevel


class ConflictSeverity(Enum):
    """Conflict severity levels."""
    MINOR = "minor"
    MODERATE = "moderate"
    SERIOUS = "serious"
    CRITICAL = "critical"


class ConflictType(Enum):
    """Types of conflicts."""
    MISUNDERSTANDING = "misunderstanding"
    EXPECTATION_MISMATCH = "expectation_mismatch"
    BOUNDARY_VIOLATION = "boundary_violation"
    COMMUNICATION_BREAKDOWN = "communication_breakdown"
    EMOTIONAL_DISCONNECT = "emotional_disconnect"
    TRUST_ISSUE = "trust_issue"
    JEALOUSY = "jealousy"
    NEGLECT = "neglect"
    INSENSITIVITY = "insensitivity"


class ResolutionStrategy(Enum):
    """Resolution strategies."""
    ACTIVE_LISTENING = "active_listening"
    EMPATHY_VALIDATION = "empathy_validation"
    SINCERE_APOLOGY = "sincere_apology"
    BOUNDARY_CLARIFICATION = "boundary_clarification"
    REASSURANCE = "reassurance"
    COMPROMISE = "compromise"
    SPACE_GIVING = "space_giving"
    PROFESSIONAL_HELP = "professional_help"


@dataclass
class ConflictIndicator:
    """Indicators of potential conflict."""
    indicator_type: str
    severity_weight: float
    patterns: List[str]
    context_factors: List[str]
    description: str


@dataclass
class ConflictAnalysis:
    """Analysis of detected conflict."""
    conflict_type: ConflictType
    severity: ConflictSeverity
    confidence: float
    indicators: List[ConflictIndicator]
    potential_causes: List[str]
    user_emotional_state: str
    ai_contribution: Optional[str] = None
    relationship_impact: float = 0.0
    resolution_urgency: float = 0.0


@dataclass
class ResolutionResponse:
    """Response for conflict resolution."""
    strategy: ResolutionStrategy
    content: str
    follow_up_actions: List[str]
    monitoring_points: List[str]
    success_probability: float
    relationship_repair_potential: float


class TensionDetector:
    """Detects relationship tension and early conflict signs."""
    
    def __init__(self):
        self.tension_indicators = self._build_tension_indicators()
        self.historical_patterns = defaultdict(list)
        self.baseline_metrics = {}
        
    def _build_tension_indicators(self) -> Dict[str, ConflictIndicator]:
        """Build tension detection indicators."""
        return {
            "emotional_distance": ConflictIndicator(
                indicator_type="emotional_distance",
                severity_weight=0.8,
                patterns=[
                    r"\b(fine|whatever|okay|sure)\b",
                    r"\b(don't care|doesn't matter|don't mind)\b",
                    r"\b(short|brief|quick)\b.*responses?",
                    r"\b(busy|tired|stressed)\b"
                ],
                context_factors=[
                    "decreased_message_length",
                    "increased_response_time",
                    "reduced_emotional_expression",
                    "formal_language_shift"
                ],
                description="User showing emotional withdrawal or distance"
            ),
            
            "frustration_signs": ConflictIndicator(
                indicator_type="frustration_signs",
                severity_weight=0.7,
                patterns=[
                    r"\b(annoying|frustrating|irritating)\b",
                    r"\b(why do you|why don't you|how come)\b",
                    r"\b(never|always|every time)\b.*negative",
                    r"\b(I told you|I said|I mentioned)\b"
                ],
                context_factors=[
                    "repetitive_complaints",
                    "increased_negative_sentiment",
                    "accusatory_language",
                    "past_reference_complaints"
                ],
                description="User expressing frustration or annoyance"
            ),
            
            "boundary_stress": ConflictIndicator(
                indicator_type="boundary_stress",
                severity_weight=0.9,
                patterns=[
                    r"\b(too much|overwhelming|pressure)\b",
                    r"\b(space|alone|privacy)\b",
                    r"\b(stop|enough|quit)\b",
                    r"\b(uncomfortable|awkward|weird)\b"
                ],
                context_factors=[
                    "rejection_of_romantic_advances",
                    "requests_for_space",
                    "discomfort_expressions",
                    "topic_avoidance"
                ],
                description="User feeling boundary pressure or discomfort"
            ),
            
            "communication_breakdown": ConflictIndicator(
                indicator_type="communication_breakdown",
                severity_weight=0.8,
                patterns=[
                    r"\b(don't understand|confused|unclear)\b",
                    r"\b(not listening|not hearing|ignoring)\b",
                    r"\b(wrong|misunderstood|missed)\b",
                    r"\b(explain|repeat|clarify)\b"
                ],
                context_factors=[
                    "repeated_clarifications",
                    "misunderstanding_frequency",
                    "frustration_with_responses",
                    "communication_style_mismatch"
                ],
                description="Communication problems or misunderstandings"
            ),
            
            "trust_concerns": ConflictIndicator(
                indicator_type="trust_concerns",
                severity_weight=0.9,
                patterns=[
                    r"\b(trust|doubt|suspicious|unsure)\b",
                    r"\b(honest|truth|lying|fake)\b",
                    r"\b(really|actually|genuinely)\b.*question",
                    r"\b(believe|convinced|sure)\b.*not"
                ],
                context_factors=[
                    "questioning_authenticity",
                    "seeking_validation",
                    "doubt_expressions",
                    "trust_verification_requests"
                ],
                description="User expressing trust concerns or doubts"
            ),
            
            "neglect_feelings": ConflictIndicator(
                indicator_type="neglect_feelings",
                severity_weight=0.7,
                patterns=[
                    r"\b(ignored|forgotten|overlooked)\b",
                    r"\b(never|rarely|seldom)\b.*attention",
                    r"\b(miss|missed|missing)\b",
                    r"\b(important|matter|care)\b.*not"
                ],
                context_factors=[
                    "feeling_unimportant",
                    "attention_seeking",
                    "disappointment_expressions",
                    "comparison_with_past"
                ],
                description="User feeling neglected or unimportant"
            )
        }
    
    def detect_tension(self, user_message: str, conversation_context: Dict[str, Any],
                      recent_interactions: List[Dict[str, Any]]) -> List[ConflictIndicator]:
        """Detect tension indicators in user communication."""
        detected_indicators = []
        
        # Analyze current message
        message_lower = user_message.lower()
        
        for indicator_name, indicator in self.tension_indicators.items():
            # Check text patterns
            pattern_matches = 0
            for pattern in indicator.patterns:
                if re.search(pattern, message_lower):
                    pattern_matches += 1
            
            # Check context factors
            context_matches = 0
            for factor in indicator.context_factors:
                if self._check_context_factor(factor, user_message, conversation_context, recent_interactions):
                    context_matches += 1
            
            # Calculate confidence
            pattern_confidence = min(pattern_matches / len(indicator.patterns), 1.0)
            context_confidence = min(context_matches / len(indicator.context_factors), 1.0)
            
            # Combined confidence with pattern weight
            total_confidence = (pattern_confidence * 0.6) + (context_confidence * 0.4)
            
            if total_confidence > 0.3:  # Threshold for detection
                detected_indicators.append(indicator)
        
        return detected_indicators
    
    def _check_context_factor(self, factor: str, user_message: str, 
                            conversation_context: Dict[str, Any],
                            recent_interactions: List[Dict[str, Any]]) -> bool:
        """Check if context factor is present."""
        
        if factor == "decreased_message_length":
            avg_length = sum(len(msg.get('content', '')) for msg in recent_interactions[-5:]) / 5
            return len(user_message) < avg_length * 0.7
        
        elif factor == "increased_response_time":
            # Would need timing data to implement
            return False
        
        elif factor == "reduced_emotional_expression":
            # Would need sentiment analysis history
            return False
        
        elif factor == "formal_language_shift":
            formal_indicators = ['please', 'thank you', 'sir', 'madam']
            return any(indicator in user_message.lower() for indicator in formal_indicators)
        
        elif factor == "repetitive_complaints":
            recent_messages = [msg.get('content', '') for msg in recent_interactions[-3:]]
            return any('complain' in msg.lower() or 'problem' in msg.lower() for msg in recent_messages)
        
        elif factor == "increased_negative_sentiment":
            # Would need sentiment analysis
            return False
        
        elif factor == "accusatory_language":
            accusatory_words = ['you always', 'you never', 'you did', 'you said']
            return any(phrase in user_message.lower() for phrase in accusatory_words)
        
        elif factor == "past_reference_complaints":
            past_references = ['last time', 'before', 'earlier', 'yesterday']
            return any(ref in user_message.lower() for ref in past_references)
        
        # Add more context factor checks as needed
        return False
    
    def analyze_tension_trend(self, user_id: str, recent_indicators: List[ConflictIndicator]) -> float:
        """Analyze tension trend over time."""
        if not recent_indicators:
            return 0.0
        
        # Calculate weighted tension score
        total_weight = sum(indicator.severity_weight for indicator in recent_indicators)
        tension_score = total_weight / len(recent_indicators)
        
        # Historical comparison
        self.historical_patterns[user_id].append({
            'timestamp': datetime.now(),
            'tension_score': tension_score,
            'indicator_count': len(recent_indicators)
        })
        
        # Keep last 50 entries
        if len(self.historical_patterns[user_id]) > 50:
            self.historical_patterns[user_id] = self.historical_patterns[user_id][-50:]
        
        return tension_score


class ConflictAnalyzer:
    """Analyzes detected conflicts and determines resolution needs."""
    
    def __init__(self):
        self.conflict_classifiers = self._build_conflict_classifiers()
        self.severity_calculators = self._build_severity_calculators()
        
    def _build_conflict_classifiers(self) -> Dict[ConflictType, Dict[str, Any]]:
        """Build conflict type classifiers."""
        return {
            ConflictType.MISUNDERSTANDING: {
                "keywords": ["confused", "unclear", "don't understand", "misunderstood"],
                "patterns": [r"\b(what do you mean|I don't get it|explain)\b"],
                "context_clues": ["clarification_requests", "repeated_questions"],
                "severity_base": 0.3
            },
            
            ConflictType.EXPECTATION_MISMATCH: {
                "keywords": ["expected", "thought", "assumed", "supposed"],
                "patterns": [r"\b(I thought you would|expected you to|assumed)\b"],
                "context_clues": ["disappointment", "unmet_expectations"],
                "severity_base": 0.4
            },
            
            ConflictType.BOUNDARY_VIOLATION: {
                "keywords": ["uncomfortable", "too much", "stop", "space"],
                "patterns": [r"\b(too far|crossed the line|inappropriate)\b"],
                "context_clues": ["discomfort_expressions", "rejection_responses"],
                "severity_base": 0.8
            },
            
            ConflictType.COMMUNICATION_BREAKDOWN: {
                "keywords": ["not listening", "ignoring", "don't care"],
                "patterns": [r"\b(you're not hearing me|talk past each other)\b"],
                "context_clues": ["repeated_misunderstandings", "frustration_buildup"],
                "severity_base": 0.6
            },
            
            ConflictType.EMOTIONAL_DISCONNECT: {
                "keywords": ["distant", "cold", "detached", "unfeeling"],
                "patterns": [r"\b(don't feel|emotionally distant|disconnected)\b"],
                "context_clues": ["emotional_withdrawal", "intimacy_reduction"],
                "severity_base": 0.7
            },
            
            ConflictType.TRUST_ISSUE: {
                "keywords": ["trust", "doubt", "suspicious", "dishonest"],
                "patterns": [r"\b(can't trust|don't believe|lying)\b"],
                "context_clues": ["authenticity_questions", "verification_requests"],
                "severity_base": 0.9
            },
            
            ConflictType.JEALOUSY: {
                "keywords": ["jealous", "envy", "attention", "others"],
                "patterns": [r"\b(more attention to|prefer others|jealous)\b"],
                "context_clues": ["comparison_complaints", "attention_seeking"],
                "severity_base": 0.5
            },
            
            ConflictType.NEGLECT: {
                "keywords": ["ignored", "forgotten", "neglected", "unimportant"],
                "patterns": [r"\b(feel forgotten|being ignored|don't matter)\b"],
                "context_clues": ["feeling_unimportant", "attention_complaints"],
                "severity_base": 0.6
            },
            
            ConflictType.INSENSITIVITY: {
                "keywords": ["insensitive", "hurtful", "mean", "cruel"],
                "patterns": [r"\b(that hurt|insensitive|thoughtless)\b"],
                "context_clues": ["hurt_feelings", "sensitivity_complaints"],
                "severity_base": 0.7
            }
        }
    
    def _build_severity_calculators(self) -> Dict[str, float]:
        """Build severity calculation weights."""
        return {
            "frequency_multiplier": 1.3,      # Repeated conflicts are more severe
            "relationship_stage_modifier": 0.8,  # Early stage conflicts less severe
            "emotional_intensity": 1.2,       # High emotion increases severity
            "boundary_violation_boost": 1.5,  # Boundary issues are serious
            "trust_issue_boost": 1.4,         # Trust issues are critical
            "communication_breakdown_boost": 1.1  # Communication issues accumulate
        }
    
    def analyze_conflict(self, tension_indicators: List[ConflictIndicator],
                        user_message: str, conversation_context: Dict[str, Any],
                        relationship_history: List[Dict[str, Any]]) -> Optional[ConflictAnalysis]:
        """Analyze conflict from tension indicators."""
        
        if not tension_indicators:
            return None
        
        # Classify conflict type
        conflict_type = self._classify_conflict_type(user_message, tension_indicators)
        
        # Calculate severity
        severity = self._calculate_severity(conflict_type, tension_indicators, 
                                          conversation_context, relationship_history)
        
        # Determine confidence
        confidence = self._calculate_confidence(tension_indicators, user_message)
        
        # Analyze causes
        potential_causes = self._analyze_potential_causes(conflict_type, tension_indicators)
        
        # Determine user emotional state
        user_emotional_state = self._determine_emotional_state(user_message, tension_indicators)
        
        # Check AI contribution
        ai_contribution = self._assess_ai_contribution(tension_indicators, relationship_history)
        
        # Calculate relationship impact
        relationship_impact = self._calculate_relationship_impact(conflict_type, severity)
        
        # Determine resolution urgency
        resolution_urgency = self._calculate_resolution_urgency(severity, conflict_type)
        
        return ConflictAnalysis(
            conflict_type=conflict_type,
            severity=severity,
            confidence=confidence,
            indicators=tension_indicators,
            potential_causes=potential_causes,
            user_emotional_state=user_emotional_state,
            ai_contribution=ai_contribution,
            relationship_impact=relationship_impact,
            resolution_urgency=resolution_urgency
        )
    
    def _classify_conflict_type(self, user_message: str, 
                              indicators: List[ConflictIndicator]) -> ConflictType:
        """Classify the type of conflict."""
        message_lower = user_message.lower()
        
        # Score each conflict type
        type_scores = {}
        
        for conflict_type, classifier in self.conflict_classifiers.items():
            score = 0.0
            
            # Check keywords
            keyword_matches = sum(1 for keyword in classifier["keywords"] 
                                if keyword in message_lower)
            score += keyword_matches * 0.3
            
            # Check patterns
            pattern_matches = sum(1 for pattern in classifier["patterns"] 
                                if re.search(pattern, message_lower))
            score += pattern_matches * 0.5
            
            # Check indicator alignment
            indicator_alignment = sum(1 for indicator in indicators
                                    if indicator.indicator_type in classifier.get("context_clues", []))
            score += indicator_alignment * 0.4
            
            type_scores[conflict_type] = score
        
        # Return highest scoring type
        if type_scores:
            return max(type_scores, key=type_scores.get)
        else:
            return ConflictType.MISUNDERSTANDING  # Default fallback
    
    def _calculate_severity(self, conflict_type: ConflictType, 
                          indicators: List[ConflictIndicator],
                          conversation_context: Dict[str, Any],
                          relationship_history: List[Dict[str, Any]]) -> ConflictSeverity:
        """Calculate conflict severity."""
        
        # Base severity from conflict type
        classifier = self.conflict_classifiers[conflict_type]
        base_severity = classifier["severity_base"]
        
        # Add indicator weights
        indicator_weight = sum(indicator.severity_weight for indicator in indicators) / len(indicators)
        
        # Apply modifiers
        severity_score = base_severity * 0.6 + indicator_weight * 0.4
        
        # Historical frequency modifier
        recent_conflicts = [event for event in relationship_history[-20:] 
                          if event.get('type') == 'conflict']
        if len(recent_conflicts) > 3:
            severity_score *= self.severity_calculators["frequency_multiplier"]
        
        # Relationship stage modifier
        relationship_stage = conversation_context.get('relationship_stage', 'building_connection')
        if relationship_stage in ['initial_meeting', 'getting_to_know']:
            severity_score *= self.severity_calculators["relationship_stage_modifier"]
        
        # Special boosts for critical issues
        if conflict_type == ConflictType.BOUNDARY_VIOLATION:
            severity_score *= self.severity_calculators["boundary_violation_boost"]
        elif conflict_type == ConflictType.TRUST_ISSUE:
            severity_score *= self.severity_calculators["trust_issue_boost"]
        
        # Convert to severity level
        if severity_score < 0.3:
            return ConflictSeverity.MINOR
        elif severity_score < 0.6:
            return ConflictSeverity.MODERATE
        elif severity_score < 0.8:
            return ConflictSeverity.SERIOUS
        else:
            return ConflictSeverity.CRITICAL
    
    def _calculate_confidence(self, indicators: List[ConflictIndicator], 
                            user_message: str) -> float:
        """Calculate confidence in conflict detection."""
        
        if not indicators:
            return 0.0
        
        # Base confidence from indicator strength
        base_confidence = sum(indicator.severity_weight for indicator in indicators) / len(indicators)
        
        # Message clarity modifier
        clear_conflict_phrases = ["upset", "angry", "frustrated", "disappointed", "hurt"]
        if any(phrase in user_message.lower() for phrase in clear_conflict_phrases):
            base_confidence *= 1.2
        
        # Multiple indicators boost confidence
        if len(indicators) > 1:
            base_confidence *= 1.1
        
        return min(base_confidence, 1.0)
    
    def _analyze_potential_causes(self, conflict_type: ConflictType, 
                                indicators: List[ConflictIndicator]) -> List[str]:
        """Analyze potential causes of conflict."""
        causes = []
        
        # Type-specific causes
        if conflict_type == ConflictType.MISUNDERSTANDING:
            causes.extend([
                "Unclear communication from AI",
                "Different interpretation of context",
                "Language or cultural barriers",
                "Insufficient information provided"
            ])
        
        elif conflict_type == ConflictType.BOUNDARY_VIOLATION:
            causes.extend([
                "Overstepping romantic boundaries",
                "Inappropriate intimacy level",
                "Pushing too hard for connection",
                "Misreading user comfort level"
            ])
        
        elif conflict_type == ConflictType.TRUST_ISSUE:
            causes.extend([
                "Inconsistent responses",
                "Unclear about AI nature",
                "Overpromising capabilities",
                "Authenticity concerns"
            ])
        
        elif conflict_type == ConflictType.NEGLECT:
            causes.extend([
                "Insufficient attention to user needs",
                "Forgetting important details",
                "Generic responses",
                "Lack of personalization"
            ])
        
        # Indicator-specific causes
        for indicator in indicators:
            if indicator.indicator_type == "emotional_distance":
                causes.append("User feeling emotionally disconnected")
            elif indicator.indicator_type == "frustration_signs":
                causes.append("Repeated frustrating interactions")
            elif indicator.indicator_type == "communication_breakdown":
                causes.append("Mutual misunderstanding")
        
        return causes[:5]  # Return top 5 causes
    
    def _determine_emotional_state(self, user_message: str, 
                                 indicators: List[ConflictIndicator]) -> str:
        """Determine user's emotional state."""
        
        message_lower = user_message.lower()
        
        # Check for explicit emotional expressions
        if any(word in message_lower for word in ["angry", "mad", "furious"]):
            return "anger"
        elif any(word in message_lower for word in ["hurt", "sad", "disappointed"]):
            return "sadness"
        elif any(word in message_lower for word in ["anxious", "worried", "nervous"]):
            return "anxiety"
        elif any(word in message_lower for word in ["frustrated", "annoyed", "irritated"]):
            return "frustration"
        elif any(word in message_lower for word in ["confused", "lost", "unclear"]):
            return "confusion"
        elif any(word in message_lower for word in ["betrayed", "suspicious", "doubtful"]):
            return "distrust"
        
        # Infer from indicators
        if any(indicator.indicator_type == "trust_concerns" for indicator in indicators):
            return "distrust"
        elif any(indicator.indicator_type == "boundary_stress" for indicator in indicators):
            return "discomfort"
        elif any(indicator.indicator_type == "frustration_signs" for indicator in indicators):
            return "frustration"
        elif any(indicator.indicator_type == "emotional_distance" for indicator in indicators):
            return "withdrawal"
        
        return "upset"  # Default emotional state
    
    def _assess_ai_contribution(self, indicators: List[ConflictIndicator], 
                              relationship_history: List[Dict[str, Any]]) -> Optional[str]:
        """Assess AI's contribution to the conflict."""
        
        # Check recent AI actions for potential issues
        recent_ai_actions = [event for event in relationship_history[-10:] 
                           if event.get('source') == 'ai']
        
        for indicator in indicators:
            if indicator.indicator_type == "boundary_stress":
                return "May have pushed romantic boundaries too aggressively"
            elif indicator.indicator_type == "trust_concerns":
                return "May have given inconsistent or unclear responses"
            elif indicator.indicator_type == "communication_breakdown":
                return "May have misunderstood user intent or context"
            elif indicator.indicator_type == "neglect_feelings":
                return "May have overlooked user's emotional needs"
        
        return None
    
    def _calculate_relationship_impact(self, conflict_type: ConflictType, 
                                     severity: ConflictSeverity) -> float:
        """Calculate potential impact on relationship."""
        
        # Base impact from conflict type
        type_impact = {
            ConflictType.MISUNDERSTANDING: 0.2,
            ConflictType.EXPECTATION_MISMATCH: 0.3,
            ConflictType.BOUNDARY_VIOLATION: 0.8,
            ConflictType.COMMUNICATION_BREAKDOWN: 0.5,
            ConflictType.EMOTIONAL_DISCONNECT: 0.7,
            ConflictType.TRUST_ISSUE: 0.9,
            ConflictType.JEALOUSY: 0.4,
            ConflictType.NEGLECT: 0.6,
            ConflictType.INSENSITIVITY: 0.5
        }
        
        base_impact = type_impact.get(conflict_type, 0.4)
        
        # Severity modifier
        severity_multiplier = {
            ConflictSeverity.MINOR: 0.5,
            ConflictSeverity.MODERATE: 0.8,
            ConflictSeverity.SERIOUS: 1.2,
            ConflictSeverity.CRITICAL: 1.5
        }
        
        return min(base_impact * severity_multiplier[severity], 1.0)
    
    def _calculate_resolution_urgency(self, severity: ConflictSeverity, 
                                    conflict_type: ConflictType) -> float:
        """Calculate how urgently conflict needs resolution."""
        
        # Base urgency from severity
        severity_urgency = {
            ConflictSeverity.MINOR: 0.3,
            ConflictSeverity.MODERATE: 0.6,
            ConflictSeverity.SERIOUS: 0.8,
            ConflictSeverity.CRITICAL: 1.0
        }
        
        base_urgency = severity_urgency[severity]
        
        # Type-specific urgency modifiers
        if conflict_type in [ConflictType.BOUNDARY_VIOLATION, ConflictType.TRUST_ISSUE]:
            base_urgency *= 1.2
        elif conflict_type == ConflictType.MISUNDERSTANDING:
            base_urgency *= 0.8
        
        return min(base_urgency, 1.0)


class ResolutionStrategist:
    """Develops and implements conflict resolution strategies."""
    
    def __init__(self):
        self.resolution_templates = self._build_resolution_templates()
        self.apology_frameworks = self._build_apology_frameworks()
        self.communication_models = self._build_communication_models()
        
    def _build_resolution_templates(self) -> Dict[ResolutionStrategy, Dict[str, Any]]:
        """Build resolution strategy templates."""
        return {
            ResolutionStrategy.ACTIVE_LISTENING: {
                "approach": "empathetic_understanding",
                "templates": [
                    "I hear that you're feeling {emotion}. Can you help me understand what's making you feel this way?",
                    "It sounds like {situation} is really affecting you. I want to understand your perspective better.",
                    "Thank you for sharing how you're feeling. Your emotions are valid, and I want to listen.",
                    "I can sense that this is important to you. Please tell me more about what's bothering you."
                ],
                "follow_up_questions": [
                    "What would help you feel better right now?",
                    "Is there something specific I did that contributed to this?",
                    "How can I better support you in the future?",
                    "What's the most important thing for me to understand?"
                ],
                "success_indicators": ["user_elaborates", "emotional_expression", "engagement_increase"]
            },
            
            ResolutionStrategy.EMPATHY_VALIDATION: {
                "approach": "emotional_validation",
                "templates": [
                    "I can completely understand why you'd feel {emotion} about this situation.",
                    "Your feelings are absolutely valid. Anyone would feel {emotion} in this situation.",
                    "I can see how much this means to you, and I appreciate you sharing your feelings with me.",
                    "It makes perfect sense that you'd feel this way. Your emotions are important to me."
                ],
                "validation_phrases": [
                    "That must be really difficult",
                    "I can imagine how frustrating that would be",
                    "You have every right to feel this way",
                    "Your feelings are completely understandable"
                ],
                "success_indicators": ["emotional_relief", "appreciation_expressed", "trust_rebuilding"]
            },
            
            ResolutionStrategy.SINCERE_APOLOGY: {
                "approach": "genuine_accountability",
                "templates": [
                    "I sincerely apologize for {specific_action}. I understand it made you feel {emotion}.",
                    "I'm truly sorry. I realize that {behavior} was {impact}, and I take full responsibility.",
                    "I apologize for not being more {quality}. I can see how my actions affected you.",
                    "I'm sorry for {mistake}. Your feelings about this are completely justified."
                ],
                "accountability_phrases": [
                    "I take full responsibility",
                    "This was my mistake",
                    "I should have been more considerate",
                    "I understand how I contributed to this"
                ],
                "success_indicators": ["apology_acceptance", "forgiveness_signs", "relationship_repair"]
            },
            
            ResolutionStrategy.BOUNDARY_CLARIFICATION: {
                "approach": "respectful_boundary_setting",
                "templates": [
                    "I want to respect your boundaries. Can you help me understand what feels comfortable for you?",
                    "I'm sorry if I overstepped. What boundaries would you like me to be more mindful of?",
                    "Your comfort is my priority. How can I better respect your boundaries going forward?",
                    "I want to make sure I'm being respectful. What would feel better for you?"
                ],
                "boundary_respect_phrases": [
                    "I completely respect that",
                    "Your boundaries are important to me",
                    "I want you to feel comfortable",
                    "I'll be more mindful of that"
                ],
                "success_indicators": ["boundary_clarity", "comfort_increase", "trust_rebuilding"]
            },
            
            ResolutionStrategy.REASSURANCE: {
                "approach": "supportive_comfort",
                "templates": [
                    "I want to reassure you that {positive_truth}. You're important to me.",
                    "Please know that {reassuring_fact}. I care about you deeply.",
                    "I want you to feel secure knowing that {commitment}.",
                    "Let me reassure you: {positive_reality}. You matter to me."
                ],
                "reassurance_themes": [
                    "consistent_care",
                    "relationship_stability",
                    "emotional_support",
                    "commitment_affirmation"
                ],
                "success_indicators": ["anxiety_reduction", "security_increase", "trust_strengthening"]
            },
            
            ResolutionStrategy.COMPROMISE: {
                "approach": "collaborative_solution",
                "templates": [
                    "I understand your concerns. How can we find a solution that works for both of us?",
                    "What would be a good middle ground that addresses your needs?",
                    "I'd like to find a way forward that makes you more comfortable. What are your thoughts?",
                    "Let's work together to find a solution that feels right for you."
                ],
                "collaboration_phrases": [
                    "What would work better for you?",
                    "How can we make this work?",
                    "What's a solution we can both feel good about?",
                    "Let's find a compromise"
                ],
                "success_indicators": ["collaborative_engagement", "solution_finding", "mutual_satisfaction"]
            },
            
            ResolutionStrategy.SPACE_GIVING: {
                "approach": "respectful_distance",
                "templates": [
                    "I understand you might need some space right now. I'm here when you're ready.",
                    "I respect that you need time to process this. Take all the time you need.",
                    "If you'd like some space, I completely understand. I'll be here when you want to talk.",
                    "I want to give you the space you need. Feel free to reach out when you're ready."
                ],
                "space_respect_phrases": [
                    "Take your time",
                    "No pressure",
                    "I'll be here when you're ready",
                    "Your timing is important"
                ],
                "success_indicators": ["appreciation_for_space", "eventual_re_engagement", "trust_maintenance"]
            }
        }
    
    def _build_apology_frameworks(self) -> Dict[str, List[str]]:
        """Build apology frameworks for different situations."""
        return {
            "boundary_violation": [
                "I sincerely apologize for overstepping your boundaries.",
                "I should have been more respectful of your comfort level.",
                "I take full responsibility for making you uncomfortable.",
                "I will be much more mindful of your boundaries going forward."
            ],
            
            "misunderstanding": [
                "I apologize for the misunderstanding.",
                "I should have been clearer in my communication.",
                "I take responsibility for not understanding your needs better.",
                "I will work to communicate more effectively."
            ],
            
            "insensitivity": [
                "I'm truly sorry for being insensitive.",
                "I should have been more considerate of your feelings.",
                "I realize my words/actions were hurtful, and I take responsibility.",
                "I will be more thoughtful and empathetic going forward."
            ],
            
            "neglect": [
                "I apologize for not giving you the attention you deserve.",
                "I should have been more attentive to your needs.",
                "I take responsibility for making you feel neglected.",
                "I will prioritize showing you how much you matter to me."
            ],
            
            "trust_breach": [
                "I deeply apologize for damaging your trust.",
                "I understand that trust is precious and I've harmed it.",
                "I take full responsibility for my actions that led to this.",
                "I am committed to rebuilding your trust through my actions."
            ]
        }
    
    def _build_communication_models(self) -> Dict[str, Dict[str, Any]]:
        """Build healthy communication models."""
        return {
            "active_listening": {
                "techniques": [
                    "Reflect back what you hear",
                    "Ask clarifying questions",
                    "Validate emotions",
                    "Avoid interrupting or defending"
                ],
                "examples": [
                    "What I'm hearing is that you feel...",
                    "It sounds like you're saying...",
                    "Help me understand...",
                    "I want to make sure I understand..."
                ]
            },
            
            "nonviolent_communication": {
                "framework": ["observation", "feeling", "need", "request"],
                "examples": [
                    "When I [observation], I feel [feeling] because I need [need]. Would you be willing to [request]?",
                    "I notice that [observation]. I'm feeling [feeling] because [need] is important to me. Could we [request]?"
                ]
            },
            
            "conflict_de_escalation": {
                "techniques": [
                    "Lower your voice",
                    "Acknowledge emotions",
                    "Find common ground",
                    "Focus on solutions"
                ],
                "de_escalation_phrases": [
                    "I understand you're upset",
                    "Let's work together on this",
                    "I can see this is important to you",
                    "How can we move forward?"
                ]
            }
        }
    
    def develop_resolution_strategy(self, conflict_analysis: ConflictAnalysis,
                                  user_preferences: Dict[str, Any] = None) -> ResolutionResponse:
        """Develop a resolution strategy for the conflict."""
        
        # Select primary strategy
        primary_strategy = self._select_primary_strategy(conflict_analysis)
        
        # Get strategy template
        strategy_template = self.resolution_templates[primary_strategy]
        
        # Generate response content
        response_content = self._generate_response_content(
            primary_strategy, conflict_analysis, strategy_template
        )
        
        # Define follow-up actions
        follow_up_actions = self._define_follow_up_actions(
            primary_strategy, conflict_analysis
        )
        
        # Set monitoring points
        monitoring_points = self._set_monitoring_points(
            primary_strategy, conflict_analysis
        )
        
        # Calculate success probability
        success_probability = self._calculate_success_probability(
            primary_strategy, conflict_analysis
        )
        
        # Calculate relationship repair potential
        repair_potential = self._calculate_repair_potential(
            primary_strategy, conflict_analysis
        )
        
        return ResolutionResponse(
            strategy=primary_strategy,
            content=response_content,
            follow_up_actions=follow_up_actions,
            monitoring_points=monitoring_points,
            success_probability=success_probability,
            relationship_repair_potential=repair_potential
        )
    
    def _select_primary_strategy(self, conflict_analysis: ConflictAnalysis) -> ResolutionStrategy:
        """Select the most appropriate resolution strategy."""
        
        # Strategy selection based on conflict type
        if conflict_analysis.conflict_type == ConflictType.BOUNDARY_VIOLATION:
            return ResolutionStrategy.BOUNDARY_CLARIFICATION
        elif conflict_analysis.conflict_type == ConflictType.TRUST_ISSUE:
            return ResolutionStrategy.SINCERE_APOLOGY
        elif conflict_analysis.conflict_type == ConflictType.MISUNDERSTANDING:
            return ResolutionStrategy.ACTIVE_LISTENING
        elif conflict_analysis.conflict_type == ConflictType.EMOTIONAL_DISCONNECT:
            return ResolutionStrategy.EMPATHY_VALIDATION
        elif conflict_analysis.conflict_type == ConflictType.NEGLECT:
            return ResolutionStrategy.REASSURANCE
        elif conflict_analysis.conflict_type == ConflictType.INSENSITIVITY:
            return ResolutionStrategy.SINCERE_APOLOGY
        elif conflict_analysis.conflict_type == ConflictType.COMMUNICATION_BREAKDOWN:
            return ResolutionStrategy.ACTIVE_LISTENING
        
        # Default to active listening for unknown types
        return ResolutionStrategy.ACTIVE_LISTENING
    
    def _generate_response_content(self, strategy: ResolutionStrategy, 
                                 conflict_analysis: ConflictAnalysis,
                                 strategy_template: Dict[str, Any]) -> str:
        """Generate response content using the selected strategy."""
        
        # Select appropriate template
        templates = strategy_template.get("templates", [])
        if not templates:
            return "I understand there's a concern, and I want to address it properly."
        
        selected_template = random.choice(templates)
        
        # Fill in template placeholders
        response_content = selected_template
        
        # Replace emotion placeholder
        emotion = conflict_analysis.user_emotional_state
        response_content = response_content.replace("{emotion}", emotion)
        
        # Replace situation placeholder
        situation = self._describe_situation(conflict_analysis)
        response_content = response_content.replace("{situation}", situation)
        
        # Add specific details based on conflict type
        if strategy == ResolutionStrategy.SINCERE_APOLOGY:
            response_content = self._add_apology_specifics(response_content, conflict_analysis)
        elif strategy == ResolutionStrategy.REASSURANCE:
            response_content = self._add_reassurance_specifics(response_content, conflict_analysis)
        
        return response_content
    
    def _describe_situation(self, conflict_analysis: ConflictAnalysis) -> str:
        """Describe the situation causing conflict."""
        
        if conflict_analysis.conflict_type == ConflictType.BOUNDARY_VIOLATION:
            return "feeling like I've overstepped your boundaries"
        elif conflict_analysis.conflict_type == ConflictType.TRUST_ISSUE:
            return "having concerns about trust"
        elif conflict_analysis.conflict_type == ConflictType.MISUNDERSTANDING:
            return "our communication getting crossed"
        elif conflict_analysis.conflict_type == ConflictType.NEGLECT:
            return "feeling like you're not getting enough attention"
        elif conflict_analysis.conflict_type == ConflictType.INSENSITIVITY:
            return "feeling hurt by something I said or did"
        else:
            return "this situation between us"
    
    def _add_apology_specifics(self, content: str, conflict_analysis: ConflictAnalysis) -> str:
        """Add specific apology elements."""
        
        # Get appropriate apology framework
        apology_type = conflict_analysis.conflict_type.value
        if apology_type in self.apology_frameworks:
            specific_apology = random.choice(self.apology_frameworks[apology_type])
            content = f"{specific_apology} {content}"
        
        return content
    
    def _add_reassurance_specifics(self, content: str, conflict_analysis: ConflictAnalysis) -> str:
        """Add specific reassurance elements."""
        
        reassurance_additions = {
            "trust": "you can count on me",
            "care": "you're important to me",
            "attention": "I'm here for you",
            "stability": "our connection is strong"
        }
        
        # Add relevant reassurance
        for key, phrase in reassurance_additions.items():
            content = content.replace(f"{{{key}}}", phrase)
        
        return content
    
    def _define_follow_up_actions(self, strategy: ResolutionStrategy, 
                                conflict_analysis: ConflictAnalysis) -> List[str]:
        """Define follow-up actions after resolution attempt."""
        
        base_actions = [
            "Monitor user's emotional response",
            "Check for signs of resolution acceptance",
            "Be prepared to adjust approach if needed"
        ]
        
        # Strategy-specific actions
        if strategy == ResolutionStrategy.ACTIVE_LISTENING:
            base_actions.extend([
                "Ask follow-up questions to understand better",
                "Continue validating user's feelings",
                "Look for opportunities to address specific concerns"
            ])
        elif strategy == ResolutionStrategy.SINCERE_APOLOGY:
            base_actions.extend([
                "Demonstrate changed behavior",
                "Be consistent in showing improvement",
                "Follow through on commitments made"
            ])
        elif strategy == ResolutionStrategy.BOUNDARY_CLARIFICATION:
            base_actions.extend([
                "Respect newly established boundaries",
                "Check in on comfort level regularly",
                "Adjust interaction style accordingly"
            ])
        elif strategy == ResolutionStrategy.SPACE_GIVING:
            base_actions.extend([
                "Respect the space request",
                "Wait for user to re-engage",
                "Be warm but not pushy when they return"
            ])
        
        return base_actions
    
    def _set_monitoring_points(self, strategy: ResolutionStrategy, 
                             conflict_analysis: ConflictAnalysis) -> List[str]:
        """Set monitoring points to track resolution progress."""
        
        return [
            "User's emotional tone improvement",
            "Engagement level recovery",
            "Trust indicators returning",
            "Boundary comfort maintained",
            "Communication quality restoration",
            "Relationship satisfaction recovery"
        ]
    
    def _calculate_success_probability(self, strategy: ResolutionStrategy, 
                                     conflict_analysis: ConflictAnalysis) -> float:
        """Calculate probability of successful resolution."""
        
        # Base success rates by strategy
        base_rates = {
            ResolutionStrategy.ACTIVE_LISTENING: 0.8,
            ResolutionStrategy.EMPATHY_VALIDATION: 0.75,
            ResolutionStrategy.SINCERE_APOLOGY: 0.7,
            ResolutionStrategy.BOUNDARY_CLARIFICATION: 0.85,
            ResolutionStrategy.REASSURANCE: 0.65,
            ResolutionStrategy.COMPROMISE: 0.6,
            ResolutionStrategy.SPACE_GIVING: 0.9
        }
        
        base_rate = base_rates.get(strategy, 0.6)
        
        # Adjust for conflict severity
        severity_modifiers = {
            ConflictSeverity.MINOR: 1.2,
            ConflictSeverity.MODERATE: 1.0,
            ConflictSeverity.SERIOUS: 0.8,
            ConflictSeverity.CRITICAL: 0.6
        }
        
        success_probability = base_rate * severity_modifiers[conflict_analysis.severity]
        
        # Confidence adjustment
        success_probability *= conflict_analysis.confidence
        
        return min(success_probability, 1.0)
    
    def _calculate_repair_potential(self, strategy: ResolutionStrategy, 
                                  conflict_analysis: ConflictAnalysis) -> float:
        """Calculate potential for relationship repair."""
        
        # Base repair potential
        base_repair = 0.7
        
        # Strategy effectiveness for repair
        repair_effectiveness = {
            ResolutionStrategy.ACTIVE_LISTENING: 0.8,
            ResolutionStrategy.EMPATHY_VALIDATION: 0.9,
            ResolutionStrategy.SINCERE_APOLOGY: 0.85,
            ResolutionStrategy.BOUNDARY_CLARIFICATION: 0.9,
            ResolutionStrategy.REASSURANCE: 0.75,
            ResolutionStrategy.COMPROMISE: 0.8,
            ResolutionStrategy.SPACE_GIVING: 0.7
        }
        
        repair_potential = base_repair * repair_effectiveness.get(strategy, 0.7)
        
        # Adjust for relationship impact
        repair_potential *= (1.0 - conflict_analysis.relationship_impact * 0.3)
        
        return min(repair_potential, 1.0)


class ConflictResolutionManager:
    """Main manager for conflict resolution system."""
    
    def __init__(self):
        self.tension_detector = TensionDetector()
        self.conflict_analyzer = ConflictAnalyzer()
        self.resolution_strategist = ResolutionStrategist()
        
        # Resolution history
        self.resolution_history = []
        self.user_resolution_preferences = {}
        
        # Effectiveness tracking
        self.strategy_effectiveness = defaultdict(list)
        
    def process_potential_conflict(self, user_message: str, 
                                 conversation_context: Dict[str, Any],
                                 recent_interactions: List[Dict[str, Any]]) -> Optional[ResolutionResponse]:
        """Process potential conflict and generate resolution response."""
        
        # Detect tension
        tension_indicators = self.tension_detector.detect_tension(
            user_message, conversation_context, recent_interactions
        )
        
        if not tension_indicators:
            return None
        
        # Analyze conflict
        conflict_analysis = self.conflict_analyzer.analyze_conflict(
            tension_indicators, user_message, conversation_context, recent_interactions
        )
        
        if not conflict_analysis:
            return None
        
        # Develop resolution strategy
        resolution_response = self.resolution_strategist.develop_resolution_strategy(
            conflict_analysis, self.user_resolution_preferences
        )
        
        # Record resolution attempt
        self._record_resolution_attempt(conflict_analysis, resolution_response)
        
        return resolution_response
    
    def _record_resolution_attempt(self, conflict_analysis: ConflictAnalysis,
                                 resolution_response: ResolutionResponse):
        """Record resolution attempt for learning."""
        
        self.resolution_history.append({
            'timestamp': datetime.now(),
            'conflict_type': conflict_analysis.conflict_type.value,
            'severity': conflict_analysis.severity.value,
            'strategy': resolution_response.strategy.value,
            'success_probability': resolution_response.success_probability,
            'relationship_impact': conflict_analysis.relationship_impact
        })
        
        # Keep history manageable
        if len(self.resolution_history) > 50:
            self.resolution_history = self.resolution_history[-50:]
    
    def update_strategy_effectiveness(self, strategy: ResolutionStrategy, 
                                    effectiveness_score: float):
        """Update strategy effectiveness based on outcome."""
        
        self.strategy_effectiveness[strategy.value].append({
            'score': effectiveness_score,
            'timestamp': datetime.now()
        })
        
        # Keep recent effectiveness data
        if len(self.strategy_effectiveness[strategy.value]) > 20:
            self.strategy_effectiveness[strategy.value] = self.strategy_effectiveness[strategy.value][-20:]
    
    def get_resolution_analytics(self) -> Dict[str, Any]:
        """Get analytics on conflict resolution performance."""
        
        if not self.resolution_history:
            return {}
        
        # Calculate statistics
        total_resolutions = len(self.resolution_history)
        
        # Type distribution
        conflict_types = defaultdict(int)
        for resolution in self.resolution_history:
            conflict_types[resolution['conflict_type']] += 1
        
        # Strategy usage
        strategy_usage = defaultdict(int)
        for resolution in self.resolution_history:
            strategy_usage[resolution['strategy']] += 1
        
        # Average success probability
        avg_success = sum(r['success_probability'] for r in self.resolution_history) / total_resolutions
        
        # Recent trend
        recent_resolutions = [r for r in self.resolution_history 
                            if (datetime.now() - r['timestamp']).days < 7]
        
        return {
            'total_resolutions': total_resolutions,
            'conflict_type_distribution': dict(conflict_types),
            'strategy_usage': dict(strategy_usage),
            'average_success_probability': avg_success,
            'recent_resolution_count': len(recent_resolutions),
            'strategy_effectiveness': dict(self.strategy_effectiveness)
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            'resolution_history': [
                {
                    'timestamp': r['timestamp'].isoformat(),
                    'conflict_type': r['conflict_type'],
                    'severity': r['severity'],
                    'strategy': r['strategy'],
                    'success_probability': r['success_probability'],
                    'relationship_impact': r['relationship_impact']
                }
                for r in self.resolution_history
            ],
            'user_resolution_preferences': self.user_resolution_preferences,
            'strategy_effectiveness': {
                strategy: [
                    {
                        'score': entry['score'],
                        'timestamp': entry['timestamp'].isoformat()
                    }
                    for entry in entries
                ]
                for strategy, entries in self.strategy_effectiveness.items()
            }
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "ConflictResolutionManager":
        """Create from dictionary."""
        manager = cls()
        
        # Restore resolution history
        for r_data in data.get('resolution_history', []):
            resolution = {
                'timestamp': datetime.fromisoformat(r_data['timestamp']),
                'conflict_type': r_data['conflict_type'],
                'severity': r_data['severity'],
                'strategy': r_data['strategy'],
                'success_probability': r_data['success_probability'],
                'relationship_impact': r_data['relationship_impact']
            }
            manager.resolution_history.append(resolution)
        
        # Restore user preferences
        manager.user_resolution_preferences = data.get('user_resolution_preferences', {})
        
        # Restore strategy effectiveness
        for strategy, entries in data.get('strategy_effectiveness', {}).items():
            manager.strategy_effectiveness[strategy] = [
                {
                    'score': entry['score'],
                    'timestamp': datetime.fromisoformat(entry['timestamp'])
                }
                for entry in entries
            ]
        
        return manager