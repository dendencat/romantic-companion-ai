"""
Advanced User Preference Learning Engine for the Romantic Companion AI.

This module provides sophisticated preference learning capabilities including
love language detection, communication style adaptation, and rapid preference
adaptation based on user interactions and feedback.
"""

from typing import Dict, List, Optional, Tuple, Any, Set
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import random
import re
from collections import defaultdict, Counter
import json

# Import core systems
from ..ai.sentiment_analyzer import SentimentAnalysis
from ..core.personality_core import PersonalityTrait
from ..core.affinity_engine import AffinityEngine
from ..core.memory_system import ImportanceLevel


class LoveLanguage(Enum):
    """The five love languages."""
    WORDS_OF_AFFIRMATION = "words_of_affirmation"
    QUALITY_TIME = "quality_time"
    PHYSICAL_TOUCH = "physical_touch"
    ACTS_OF_SERVICE = "acts_of_service"
    RECEIVING_GIFTS = "receiving_gifts"


class CommunicationStyle(Enum):
    """Communication style preferences."""
    DIRECT = "direct"
    GENTLE = "gentle"
    PLAYFUL = "playful"
    FORMAL = "formal"
    CASUAL = "casual"
    ROMANTIC = "romantic"
    INTELLECTUAL = "intellectual"
    EMOTIONAL = "emotional"


class PreferenceCategory(Enum):
    """Categories of user preferences."""
    COMMUNICATION = "communication"
    ROMANTIC = "romantic"
    TOPICS = "topics"
    HUMOR = "humor"
    SUPPORT = "support"
    INTERACTION = "interaction"
    EMOTIONAL = "emotional"
    ACTIVITIES = "activities"


@dataclass
class PreferenceIndicator:
    """Indicator of user preference."""
    category: PreferenceCategory
    preference_item: str
    strength: float
    evidence: List[str]
    confidence: float
    timestamp: datetime
    interaction_count: int = 0


@dataclass
class LoveLanguageScore:
    """Score for a love language."""
    language: LoveLanguage
    score: float
    confidence: float
    indicators: List[str]
    recent_evidence: List[str]


@dataclass
class UserPreferenceProfile:
    """Complete user preference profile."""
    user_id: str
    primary_love_language: Optional[LoveLanguage] = None
    secondary_love_language: Optional[LoveLanguage] = None
    communication_style: CommunicationStyle = CommunicationStyle.CASUAL
    preferences: Dict[PreferenceCategory, Dict[str, float]] = field(default_factory=dict)
    dislikes: Dict[PreferenceCategory, Dict[str, float]] = field(default_factory=dict)
    learning_rate: float = 0.1
    adaptation_threshold: float = 0.6
    last_updated: datetime = field(default_factory=datetime.now)
    total_interactions: int = 0
    
    def __post_init__(self):
        """Initialize preference dictionaries."""
        for category in PreferenceCategory:
            if category not in self.preferences:
                self.preferences[category] = {}
            if category not in self.dislikes:
                self.dislikes[category] = {}


class LoveLanguageDetector:
    """Detects user's love language from interactions."""
    
    def __init__(self):
        self.language_indicators = self._build_language_indicators()
        self.detection_patterns = self._build_detection_patterns()
        
    def _build_language_indicators(self) -> Dict[LoveLanguage, Dict[str, Any]]:
        """Build love language detection indicators."""
        return {
            LoveLanguage.WORDS_OF_AFFIRMATION: {
                "positive_keywords": [
                    "compliment", "praise", "appreciate", "admire", "love hearing",
                    "sweet", "kind words", "encouragement", "validation", "affirm"
                ],
                "request_patterns": [
                    r"\b(tell me|say|compliment|praise)\b",
                    r"\b(love to hear|like when you say|appreciate when)\b",
                    r"\b(your words|what you said|how you put it)\b"
                ],
                "positive_responses": [
                    "thank you for saying", "love hearing that", "makes me feel good",
                    "appreciate that", "that means a lot"
                ],
                "topic_preferences": ["compliments", "encouragement", "affirmations"],
                "interaction_signals": [
                    "responds_well_to_compliments",
                    "seeks_verbal_validation",
                    "enjoys_encouraging_words"
                ]
            },
            
            LoveLanguage.QUALITY_TIME: {
                "positive_keywords": [
                    "time together", "talk", "conversation", "listen", "attention",
                    "focus", "present", "here", "together", "undivided"
                ],
                "request_patterns": [
                    r"\b(spend time|talk more|longer conversation)\b",
                    r"\b(focus on|attention|be present)\b",
                    r"\b(together|connect|bond)\b"
                ],
                "positive_responses": [
                    "love talking with you", "enjoy our conversations", "feel connected",
                    "this time together", "being present"
                ],
                "topic_preferences": ["deep conversations", "quality time", "connection"],
                "interaction_signals": [
                    "prefers_longer_conversations",
                    "values_active_listening",
                    "seeks_undivided_attention"
                ]
            },
            
            LoveLanguage.PHYSICAL_TOUCH: {
                "positive_keywords": [
                    "touch", "hug", "hold", "close", "warm", "comfort",
                    "embrace", "physical", "cuddle", "affection"
                ],
                "request_patterns": [
                    r"\b(hug|hold|touch|close)\b",
                    r"\b(physical|comfort|warmth)\b",
                    r"\b(embrace|cuddle|snuggle)\b"
                ],
                "positive_responses": [
                    "love physical affection", "touch means a lot", "feel close",
                    "comforting touch", "physical comfort"
                ],
                "topic_preferences": ["physical affection", "comfort", "closeness"],
                "interaction_signals": [
                    "mentions_physical_comfort",
                    "values_physical_presence",
                    "seeks_comfort_through_touch"
                ]
            },
            
            LoveLanguage.ACTS_OF_SERVICE: {
                "positive_keywords": [
                    "help", "do", "action", "support", "assist", "service",
                    "take care", "handle", "manage", "solve"
                ],
                "request_patterns": [
                    r"\b(help me|do for me|take care of)\b",
                    r"\b(support|assist|handle)\b",
                    r"\b(actions|what you do|helping)\b"
                ],
                "positive_responses": [
                    "appreciate your help", "love what you do", "helpful actions",
                    "grateful for support", "actions matter"
                ],
                "topic_preferences": ["helpful actions", "support", "problem-solving"],
                "interaction_signals": [
                    "appreciates_helpful_actions",
                    "values_practical_support",
                    "prefers_action_over_words"
                ]
            },
            
            LoveLanguage.RECEIVING_GIFTS: {
                "positive_keywords": [
                    "gift", "present", "surprise", "thoughtful", "remember",
                    "special", "token", "memento", "keepsake"
                ],
                "request_patterns": [
                    r"\b(gift|present|surprise)\b",
                    r"\b(remember|thoughtful|special)\b",
                    r"\b(token|memento|keepsake)\b"
                ],
                "positive_responses": [
                    "love gifts", "thoughtful presents", "special surprises",
                    "appreciate gifts", "meaningful tokens"
                ],
                "topic_preferences": ["gift ideas", "thoughtful gestures", "surprises"],
                "interaction_signals": [
                    "appreciates_thoughtful_gifts",
                    "values_symbolic_gestures",
                    "remembers_special_items"
                ]
            }
        }
    
    def _build_detection_patterns(self) -> Dict[str, List[str]]:
        """Build patterns for love language detection."""
        return {
            "enthusiasm_indicators": [
                "love", "adore", "amazing", "wonderful", "perfect",
                "exactly", "yes!", "absolutely", "definitely"
            ],
            "appreciation_expressions": [
                "thank you", "appreciate", "grateful", "means a lot",
                "touches my heart", "makes me feel", "love it"
            ],
            "request_indicators": [
                "would love", "could you", "would you", "I'd like",
                "hope you", "wish you", "want you to"
            ]
        }
    
    def detect_love_language(self, user_messages: List[str], 
                           interaction_history: List[Dict[str, Any]]) -> List[LoveLanguageScore]:
        """Detect user's love language from interactions."""
        
        language_scores = {language: 0.0 for language in LoveLanguage}
        language_evidence = {language: [] for language in LoveLanguage}
        
        # Analyze messages for love language indicators
        for message in user_messages:
            message_lower = message.lower()
            
            for language, indicators in self.language_indicators.items():
                score = 0.0
                evidence = []
                
                # Check positive keywords
                keyword_matches = sum(1 for keyword in indicators["positive_keywords"] 
                                    if keyword in message_lower)
                if keyword_matches > 0:
                    score += keyword_matches * 0.3
                    evidence.append(f"Keywords: {keyword_matches} matches")
                
                # Check request patterns
                pattern_matches = sum(1 for pattern in indicators["request_patterns"] 
                                    if re.search(pattern, message_lower))
                if pattern_matches > 0:
                    score += pattern_matches * 0.5
                    evidence.append(f"Request patterns: {pattern_matches} matches")
                
                # Check positive responses
                response_matches = sum(1 for response in indicators["positive_responses"] 
                                     if response in message_lower)
                if response_matches > 0:
                    score += response_matches * 0.4
                    evidence.append(f"Positive responses: {response_matches} matches")
                
                # Check enthusiasm indicators
                enthusiasm_matches = sum(1 for indicator in self.detection_patterns["enthusiasm_indicators"] 
                                       if indicator in message_lower)
                if enthusiasm_matches > 0:
                    score += enthusiasm_matches * 0.2
                    evidence.append(f"Enthusiasm: {enthusiasm_matches} matches")
                
                language_scores[language] += score
                if evidence:
                    language_evidence[language].extend(evidence)
        
        # Analyze interaction history for behavioral patterns
        for interaction in interaction_history:
            interaction_type = interaction.get('type', '')
            user_response = interaction.get('user_response', '')
            
            for language, indicators in self.language_indicators.items():
                # Check interaction signals
                for signal in indicators["interaction_signals"]:
                    if self._check_interaction_signal(signal, interaction):
                        language_scores[language] += 0.3
                        language_evidence[language].append(f"Behavioral signal: {signal}")
        
        # Calculate confidence scores
        language_score_objects = []
        total_score = sum(language_scores.values())
        
        for language, score in language_scores.items():
            if total_score > 0:
                normalized_score = score / total_score
                confidence = min(score / 5.0, 1.0)  # Confidence based on evidence strength
                
                language_score_objects.append(LoveLanguageScore(
                    language=language,
                    score=normalized_score,
                    confidence=confidence,
                    indicators=language_evidence[language][:5],  # Top 5 indicators
                    recent_evidence=language_evidence[language][-3:]  # Recent evidence
                ))
        
        # Sort by score
        language_score_objects.sort(key=lambda x: x.score, reverse=True)
        
        return language_score_objects
    
    def _check_interaction_signal(self, signal: str, interaction: Dict[str, Any]) -> bool:
        """Check if interaction contains a specific behavioral signal."""
        
        user_response = interaction.get('user_response', '').lower()
        interaction_type = interaction.get('type', '')
        
        if signal == "responds_well_to_compliments":
            return (interaction_type == "compliment" and 
                   any(word in user_response for word in ["thank", "love", "appreciate"]))
        
        elif signal == "seeks_verbal_validation":
            return any(phrase in user_response for phrase in 
                      ["tell me", "say", "think about", "opinion"])
        
        elif signal == "enjoys_encouraging_words":
            return (interaction_type == "encouragement" and 
                   any(word in user_response for word in ["helpful", "better", "encouraged"]))
        
        elif signal == "prefers_longer_conversations":
            return len(user_response) > 100 or "more" in user_response
        
        elif signal == "values_active_listening":
            return any(phrase in user_response for phrase in 
                      ["listening", "understand", "hear me", "get it"])
        
        elif signal == "seeks_undivided_attention":
            return any(phrase in user_response for phrase in 
                      ["focus", "attention", "present", "here"])
        
        elif signal == "mentions_physical_comfort":
            return any(word in user_response for word in 
                      ["hug", "hold", "touch", "close", "warm"])
        
        elif signal == "values_physical_presence":
            return any(phrase in user_response for phrase in 
                      ["be here", "with me", "close", "near"])
        
        elif signal == "appreciates_helpful_actions":
            return any(word in user_response for word in 
                      ["help", "helpful", "support", "assist"])
        
        elif signal == "values_practical_support":
            return any(phrase in user_response for phrase in 
                      ["solve", "handle", "take care", "manage"])
        
        elif signal == "appreciates_thoughtful_gifts":
            return any(word in user_response for word in 
                      ["gift", "present", "surprise", "thoughtful"])
        
        elif signal == "values_symbolic_gestures":
            return any(word in user_response for word in 
                      ["token", "memento", "remember", "special"])
        
        return False


class CommunicationStyleAnalyzer:
    """Analyzes and adapts to user's communication style."""
    
    def __init__(self):
        self.style_indicators = self._build_style_indicators()
        self.adaptation_strategies = self._build_adaptation_strategies()
        
    def _build_style_indicators(self) -> Dict[CommunicationStyle, Dict[str, Any]]:
        """Build communication style indicators."""
        return {
            CommunicationStyle.DIRECT: {
                "language_patterns": [
                    "short sentences", "imperative mood", "clear statements",
                    "minimal pleasantries", "straightforward questions"
                ],
                "keywords": [
                    "directly", "straight", "simply", "clearly", "exactly",
                    "specifically", "precisely", "bottom line"
                ],
                "sentence_structure": ["short", "declarative", "active_voice"],
                "tone_indicators": ["assertive", "confident", "no_fluff"]
            },
            
            CommunicationStyle.GENTLE: {
                "language_patterns": [
                    "soft language", "qualifiers", "suggestions",
                    "polite requests", "considerate phrasing"
                ],
                "keywords": [
                    "maybe", "perhaps", "might", "could", "would",
                    "gentle", "soft", "kindly", "please"
                ],
                "sentence_structure": ["qualified", "conditional", "polite"],
                "tone_indicators": ["soft", "considerate", "non_confrontational"]
            },
            
            CommunicationStyle.PLAYFUL: {
                "language_patterns": [
                    "humor", "teasing", "wordplay", "casual expressions",
                    "playful questions", "fun interactions"
                ],
                "keywords": [
                    "fun", "playful", "silly", "tease", "joke",
                    "funny", "amusing", "entertaining", "witty"
                ],
                "sentence_structure": ["varied", "creative", "expressive"],
                "tone_indicators": ["lighthearted", "fun", "creative"]
            },
            
            CommunicationStyle.FORMAL: {
                "language_patterns": [
                    "proper grammar", "complete sentences", "formal vocabulary",
                    "structured responses", "professional tone"
                ],
                "keywords": [
                    "formal", "proper", "appropriate", "correct",
                    "professional", "structured", "organized"
                ],
                "sentence_structure": ["complete", "complex", "grammatically_correct"],
                "tone_indicators": ["professional", "structured", "proper"]
            },
            
            CommunicationStyle.CASUAL: {
                "language_patterns": [
                    "contractions", "informal language", "colloquialisms",
                    "relaxed grammar", "conversational tone"
                ],
                "keywords": [
                    "casual", "relaxed", "informal", "easy", "chill",
                    "laid_back", "comfortable", "natural"
                ],
                "sentence_structure": ["informal", "conversational", "relaxed"],
                "tone_indicators": ["relaxed", "comfortable", "natural"]
            },
            
            CommunicationStyle.ROMANTIC: {
                "language_patterns": [
                    "emotional language", "romantic vocabulary", "intimate tone",
                    "affectionate expressions", "loving phrases"
                ],
                "keywords": [
                    "romantic", "love", "affection", "intimate", "tender",
                    "sweet", "darling", "beautiful", "passionate"
                ],
                "sentence_structure": ["emotional", "expressive", "intimate"],
                "tone_indicators": ["loving", "affectionate", "romantic"]
            },
            
            CommunicationStyle.INTELLECTUAL: {
                "language_patterns": [
                    "complex vocabulary", "analytical thinking", "abstract concepts",
                    "logical structure", "thoughtful discourse"
                ],
                "keywords": [
                    "intellectual", "analytical", "thoughtful", "complex",
                    "deep", "philosophical", "logical", "reasoning"
                ],
                "sentence_structure": ["complex", "analytical", "structured"],
                "tone_indicators": ["thoughtful", "analytical", "intellectual"]
            },
            
            CommunicationStyle.EMOTIONAL: {
                "language_patterns": [
                    "emotional expressions", "feeling words", "empathetic language",
                    "personal sharing", "emotional support"
                ],
                "keywords": [
                    "emotional", "feelings", "heart", "soul", "deeply",
                    "emotional", "empathetic", "sensitive", "caring"
                ],
                "sentence_structure": ["emotional", "expressive", "personal"],
                "tone_indicators": ["emotional", "empathetic", "caring"]
            }
        }
    
    def _build_adaptation_strategies(self) -> Dict[CommunicationStyle, Dict[str, Any]]:
        """Build adaptation strategies for each communication style."""
        return {
            CommunicationStyle.DIRECT: {
                "response_adjustments": [
                    "Use shorter sentences",
                    "Be more direct in answers",
                    "Minimize fluff and fillers",
                    "Get to the point quickly"
                ],
                "language_modifications": [
                    "active_voice",
                    "declarative_statements",
                    "minimal_qualifiers",
                    "clear_structure"
                ],
                "avoid": ["excessive_pleasantries", "long_explanations", "meandering"]
            },
            
            CommunicationStyle.GENTLE: {
                "response_adjustments": [
                    "Use softer language",
                    "Include more qualifiers",
                    "Be more considerate in tone",
                    "Offer gentle suggestions"
                ],
                "language_modifications": [
                    "conditional_statements",
                    "polite_requests",
                    "soft_vocabulary",
                    "considerate_phrasing"
                ],
                "avoid": ["harshness", "directness", "confrontation"]
            },
            
            CommunicationStyle.PLAYFUL: {
                "response_adjustments": [
                    "Include more humor",
                    "Use playful language",
                    "Be more creative",
                    "Add fun elements"
                ],
                "language_modifications": [
                    "humorous_expressions",
                    "playful_vocabulary",
                    "creative_phrasing",
                    "fun_interactions"
                ],
                "avoid": ["too_serious", "formal_tone", "rigid_structure"]
            },
            
            CommunicationStyle.FORMAL: {
                "response_adjustments": [
                    "Use proper grammar",
                    "Structure responses clearly",
                    "Maintain professional tone",
                    "Use complete sentences"
                ],
                "language_modifications": [
                    "formal_vocabulary",
                    "complete_sentences",
                    "proper_structure",
                    "grammatical_correctness"
                ],
                "avoid": ["casual_language", "slang", "contractions"]
            },
            
            CommunicationStyle.CASUAL: {
                "response_adjustments": [
                    "Use casual language",
                    "Include contractions",
                    "Be more relaxed",
                    "Use informal expressions"
                ],
                "language_modifications": [
                    "contractions",
                    "informal_vocabulary",
                    "relaxed_grammar",
                    "conversational_tone"
                ],
                "avoid": ["formal_language", "rigid_structure", "overly_proper"]
            },
            
            CommunicationStyle.ROMANTIC: {
                "response_adjustments": [
                    "Use romantic language",
                    "Include emotional expressions",
                    "Be more intimate",
                    "Add affectionate terms"
                ],
                "language_modifications": [
                    "romantic_vocabulary",
                    "emotional_expressions",
                    "intimate_tone",
                    "affectionate_language"
                ],
                "avoid": ["cold_language", "clinical_tone", "impersonal"]
            },
            
            CommunicationStyle.INTELLECTUAL: {
                "response_adjustments": [
                    "Use complex vocabulary",
                    "Include analytical elements",
                    "Be more thoughtful",
                    "Add depth to responses"
                ],
                "language_modifications": [
                    "complex_vocabulary",
                    "analytical_structure",
                    "thoughtful_phrasing",
                    "intellectual_depth"
                ],
                "avoid": ["oversimplification", "shallow_responses", "casual_tone"]
            },
            
            CommunicationStyle.EMOTIONAL: {
                "response_adjustments": [
                    "Use emotional language",
                    "Include feeling words",
                    "Be more empathetic",
                    "Add personal touches"
                ],
                "language_modifications": [
                    "emotional_vocabulary",
                    "empathetic_expressions",
                    "feeling_words",
                    "personal_tone"
                ],
                "avoid": ["cold_responses", "logical_only", "impersonal"]
            }
        }
    
    def analyze_communication_style(self, user_messages: List[str]) -> Dict[CommunicationStyle, float]:
        """Analyze user's communication style from messages."""
        
        style_scores = {style: 0.0 for style in CommunicationStyle}
        
        for message in user_messages:
            message_lower = message.lower()
            
            for style, indicators in self.style_indicators.items():
                score = 0.0
                
                # Check keywords
                keyword_matches = sum(1 for keyword in indicators["keywords"] 
                                    if keyword in message_lower)
                score += keyword_matches * 0.3
                
                # Check sentence structure (simplified analysis)
                if self._analyze_sentence_structure(message, indicators["sentence_structure"]):
                    score += 0.4
                
                # Check tone indicators (simplified analysis)
                if self._analyze_tone_indicators(message, indicators["tone_indicators"]):
                    score += 0.3
                
                style_scores[style] += score
        
        # Normalize scores
        total_score = sum(style_scores.values())
        if total_score > 0:
            style_scores = {style: score / total_score for style, score in style_scores.items()}
        
        return style_scores
    
    def _analyze_sentence_structure(self, message: str, structure_indicators: List[str]) -> bool:
        """Analyze sentence structure (simplified)."""
        
        message_lower = message.lower()
        
        for indicator in structure_indicators:
            if indicator == "short":
                return len(message.split()) < 10
            elif indicator == "declarative":
                return not message.endswith('?')
            elif indicator == "complete":
                return len(message.split()) > 5 and '.' in message
            elif indicator == "informal":
                return "'" in message or any(word in message_lower for word in ["gonna", "wanna", "yeah"])
            elif indicator == "emotional":
                return any(word in message_lower for word in ["feel", "heart", "love", "amazing"])
            elif indicator == "complex":
                return len(message.split()) > 15
        
        return False
    
    def _analyze_tone_indicators(self, message: str, tone_indicators: List[str]) -> bool:
        """Analyze tone indicators (simplified)."""
        
        message_lower = message.lower()
        
        for indicator in tone_indicators:
            if indicator == "assertive":
                return not any(word in message_lower for word in ["maybe", "perhaps", "might"])
            elif indicator == "soft":
                return any(word in message_lower for word in ["please", "maybe", "perhaps"])
            elif indicator == "lighthearted":
                return any(word in message_lower for word in ["haha", "lol", "fun", "silly"])
            elif indicator == "professional":
                return not any(word in message_lower for word in ["gonna", "wanna", "yeah"])
            elif indicator == "romantic":
                return any(word in message_lower for word in ["love", "sweet", "beautiful", "amazing"])
            elif indicator == "thoughtful":
                return any(word in message_lower for word in ["think", "consider", "analyze", "reflect"])
            elif indicator == "emotional":
                return any(word in message_lower for word in ["feel", "heart", "soul", "deeply"])
        
        return False
    
    def get_adaptation_strategy(self, preferred_style: CommunicationStyle) -> Dict[str, Any]:
        """Get adaptation strategy for preferred communication style."""
        return self.adaptation_strategies.get(preferred_style, {})


class PreferenceEngine:
    """Main preference learning engine."""
    
    def __init__(self):
        self.love_language_detector = LoveLanguageDetector()
        self.communication_style_analyzer = CommunicationStyleAnalyzer()
        self.preference_trackers = defaultdict(lambda: defaultdict(float))
        self.dislike_trackers = defaultdict(lambda: defaultdict(float))
        self.learning_history = []
        
    def learn_from_interaction(self, user_id: str, user_message: str, 
                             ai_response: str, user_feedback: Optional[str] = None,
                             interaction_type: str = "general") -> UserPreferenceProfile:
        """Learn preferences from a single interaction."""
        
        # Get existing profile or create new one
        profile = self.get_preference_profile(user_id)
        
        # Update total interactions
        profile.total_interactions += 1
        
        # Learn from user message
        self._learn_from_message(profile, user_message, positive=True)
        
        # Learn from feedback if provided
        if user_feedback:
            self._learn_from_feedback(profile, ai_response, user_feedback)
        
        # Learn from interaction type
        self._learn_from_interaction_type(profile, interaction_type, user_message)
        
        # Update love language detection
        self._update_love_language_detection(profile, user_message, interaction_type)
        
        # Update communication style
        self._update_communication_style(profile, user_message)
        
        # Update learning rate based on interaction count
        self._update_learning_rate(profile)
        
        # Record learning event
        self._record_learning_event(user_id, user_message, ai_response, user_feedback)
        
        profile.last_updated = datetime.now()
        
        return profile
    
    def _learn_from_message(self, profile: UserPreferenceProfile, 
                          message: str, positive: bool = True):
        """Learn preferences from user message content."""
        
        message_lower = message.lower()
        
        # Topic preferences
        topics = self._extract_topics(message)
        for topic in topics:
            if positive:
                profile.preferences[PreferenceCategory.TOPICS][topic] += profile.learning_rate
            else:
                profile.dislikes[PreferenceCategory.TOPICS][topic] += profile.learning_rate
        
        # Emotional preferences
        emotions = self._extract_emotions(message)
        for emotion in emotions:
            if positive:
                profile.preferences[PreferenceCategory.EMOTIONAL][emotion] += profile.learning_rate
            else:
                profile.dislikes[PreferenceCategory.EMOTIONAL][emotion] += profile.learning_rate
        
        # Humor preferences
        humor_indicators = self._extract_humor_indicators(message)
        for humor_type in humor_indicators:
            if positive:
                profile.preferences[PreferenceCategory.HUMOR][humor_type] += profile.learning_rate
            else:
                profile.dislikes[PreferenceCategory.HUMOR][humor_type] += profile.learning_rate
        
        # Interaction preferences
        interaction_preferences = self._extract_interaction_preferences(message)
        for interaction_type in interaction_preferences:
            if positive:
                profile.preferences[PreferenceCategory.INTERACTION][interaction_type] += profile.learning_rate
            else:
                profile.dislikes[PreferenceCategory.INTERACTION][interaction_type] += profile.learning_rate
    
    def _learn_from_feedback(self, profile: UserPreferenceProfile, 
                           ai_response: str, user_feedback: str):
        """Learn from explicit user feedback."""
        
        feedback_lower = user_feedback.lower()
        
        # Determine feedback sentiment
        positive_indicators = ["good", "great", "love", "like", "perfect", "exactly", "yes"]
        negative_indicators = ["no", "don't", "stop", "wrong", "bad", "hate", "dislike"]
        
        is_positive = any(indicator in feedback_lower for indicator in positive_indicators)
        is_negative = any(indicator in feedback_lower for indicator in negative_indicators)
        
        if is_positive:
            # Learn positive preferences from AI response
            self._learn_from_message(profile, ai_response, positive=True)
        elif is_negative:
            # Learn negative preferences from AI response
            self._learn_from_message(profile, ai_response, positive=False)
        
        # Learn specific feedback about communication style
        if "more" in feedback_lower:
            if "romantic" in feedback_lower:
                profile.preferences[PreferenceCategory.COMMUNICATION]["romantic"] += profile.learning_rate * 2
            elif "playful" in feedback_lower:
                profile.preferences[PreferenceCategory.COMMUNICATION]["playful"] += profile.learning_rate * 2
            elif "direct" in feedback_lower:
                profile.preferences[PreferenceCategory.COMMUNICATION]["direct"] += profile.learning_rate * 2
        
        if "less" in feedback_lower:
            if "romantic" in feedback_lower:
                profile.dislikes[PreferenceCategory.COMMUNICATION]["romantic"] += profile.learning_rate * 2
            elif "playful" in feedback_lower:
                profile.dislikes[PreferenceCategory.COMMUNICATION]["playful"] += profile.learning_rate * 2
            elif "direct" in feedback_lower:
                profile.dislikes[PreferenceCategory.COMMUNICATION]["direct"] += profile.learning_rate * 2
    
    def _learn_from_interaction_type(self, profile: UserPreferenceProfile, 
                                   interaction_type: str, user_message: str):
        """Learn preferences from interaction type."""
        
        message_lower = user_message.lower()
        
        # Positive response to interaction type
        positive_responses = ["thank", "love", "great", "perfect", "more", "again"]
        negative_responses = ["stop", "no", "don't", "enough", "less"]
        
        is_positive = any(response in message_lower for response in positive_responses)
        is_negative = any(response in message_lower for response in negative_responses)
        
        if is_positive:
            profile.preferences[PreferenceCategory.INTERACTION][interaction_type] += profile.learning_rate
        elif is_negative:
            profile.dislikes[PreferenceCategory.INTERACTION][interaction_type] += profile.learning_rate
    
    def _update_love_language_detection(self, profile: UserPreferenceProfile, 
                                      message: str, interaction_type: str):
        """Update love language detection based on interaction."""
        
        # This is a simplified version - in practice, you'd accumulate messages
        # and run the full love language detection periodically
        
        message_lower = message.lower()
        
        # Quick indicators for love language preferences
        if any(word in message_lower for word in ["compliment", "praise", "words"]):
            profile.preferences[PreferenceCategory.ROMANTIC]["words_of_affirmation"] += profile.learning_rate
        
        if any(word in message_lower for word in ["time", "talk", "conversation"]):
            profile.preferences[PreferenceCategory.ROMANTIC]["quality_time"] += profile.learning_rate
        
        if any(word in message_lower for word in ["touch", "hug", "close"]):
            profile.preferences[PreferenceCategory.ROMANTIC]["physical_touch"] += profile.learning_rate
        
        if any(word in message_lower for word in ["help", "do", "support"]):
            profile.preferences[PreferenceCategory.ROMANTIC]["acts_of_service"] += profile.learning_rate
        
        if any(word in message_lower for word in ["gift", "present", "surprise"]):
            profile.preferences[PreferenceCategory.ROMANTIC]["receiving_gifts"] += profile.learning_rate
    
    def _update_communication_style(self, profile: UserPreferenceProfile, message: str):
        """Update communication style preferences."""
        
        # Analyze message for communication style indicators
        style_scores = self.communication_style_analyzer.analyze_communication_style([message])
        
        # Update preferences based on user's style
        for style, score in style_scores.items():
            if score > 0.3:  # Threshold for significant style indicator
                profile.preferences[PreferenceCategory.COMMUNICATION][style.value] += score * profile.learning_rate
    
    def _update_learning_rate(self, profile: UserPreferenceProfile):
        """Update learning rate based on interaction count."""
        
        # Decrease learning rate as we get more data (more stable preferences)
        base_rate = 0.1
        decay_factor = 0.995
        min_rate = 0.01
        
        profile.learning_rate = max(
            base_rate * (decay_factor ** profile.total_interactions),
            min_rate
        )
    
    def _extract_topics(self, message: str) -> List[str]:
        """Extract topic preferences from message."""
        
        topics = []
        message_lower = message.lower()
        
        # Define topic categories
        topic_keywords = {
            "work": ["work", "job", "career", "professional"],
            "hobbies": ["hobby", "interest", "passion", "enjoy"],
            "family": ["family", "parents", "siblings", "relatives"],
            "friends": ["friend", "social", "people", "group"],
            "travel": ["travel", "trip", "vacation", "explore"],
            "food": ["food", "eat", "cook", "restaurant"],
            "entertainment": ["movie", "music", "book", "show"],
            "health": ["health", "fitness", "exercise", "wellness"],
            "future": ["future", "plans", "goals", "dreams"],
            "memories": ["memory", "past", "childhood", "remember"]
        }
        
        for topic, keywords in topic_keywords.items():
            if any(keyword in message_lower for keyword in keywords):
                topics.append(topic)
        
        return topics
    
    def _extract_emotions(self, message: str) -> List[str]:
        """Extract emotional preferences from message."""
        
        emotions = []
        message_lower = message.lower()
        
        emotion_keywords = {
            "joy": ["happy", "joy", "excited", "delighted", "cheerful"],
            "love": ["love", "adore", "cherish", "affection", "romantic"],
            "peace": ["calm", "peaceful", "serene", "tranquil", "relaxed"],
            "energy": ["energetic", "vibrant", "dynamic", "lively", "enthusiastic"],
            "comfort": ["comfortable", "cozy", "warm", "secure", "safe"],
            "adventure": ["adventure", "excitement", "thrill", "bold", "daring"],
            "intimacy": ["intimate", "close", "personal", "private", "deep"],
            "playfulness": ["playful", "fun", "silly", "humorous", "witty"]
        }
        
        for emotion, keywords in emotion_keywords.items():
            if any(keyword in message_lower for keyword in keywords):
                emotions.append(emotion)
        
        return emotions
    
    def _extract_humor_indicators(self, message: str) -> List[str]:
        """Extract humor preferences from message."""
        
        humor_types = []
        message_lower = message.lower()
        
        humor_keywords = {
            "witty": ["witty", "clever", "smart", "intelligent"],
            "playful": ["playful", "silly", "fun", "lighthearted"],
            "sarcastic": ["sarcastic", "ironic", "dry", "cynical"],
            "wordplay": ["pun", "wordplay", "clever", "linguistic"],
            "gentle": ["gentle", "kind", "sweet", "wholesome"],
            "teasing": ["tease", "playful", "banter", "flirt"]
        }
        
        for humor_type, keywords in humor_keywords.items():
            if any(keyword in message_lower for keyword in keywords):
                humor_types.append(humor_type)
        
        return humor_types
    
    def _extract_interaction_preferences(self, message: str) -> List[str]:
        """Extract interaction preferences from message."""
        
        interactions = []
        message_lower = message.lower()
        
        interaction_keywords = {
            "deep_conversation": ["deep", "meaningful", "serious", "philosophical"],
            "light_chat": ["light", "casual", "easy", "simple"],
            "emotional_support": ["support", "comfort", "help", "listen"],
            "romantic_interaction": ["romantic", "intimate", "loving", "affectionate"],
            "playful_interaction": ["playful", "fun", "games", "silly"],
            "intellectual_discussion": ["intellectual", "smart", "analytical", "thoughtful"],
            "practical_help": ["practical", "useful", "helpful", "solve"]
        }
        
        for interaction_type, keywords in interaction_keywords.items():
            if any(keyword in message_lower for keyword in keywords):
                interactions.append(interaction_type)
        
        return interactions
    
    def _record_learning_event(self, user_id: str, user_message: str, 
                             ai_response: str, user_feedback: Optional[str]):
        """Record learning event for analysis."""
        
        self.learning_history.append({
            'timestamp': datetime.now(),
            'user_id': user_id,
            'user_message': user_message,
            'ai_response': ai_response,
            'user_feedback': user_feedback,
            'message_length': len(user_message),
            'response_length': len(ai_response)
        })
        
        # Keep history manageable
        if len(self.learning_history) > 100:
            self.learning_history = self.learning_history[-100:]
    
    def get_preference_profile(self, user_id: str) -> UserPreferenceProfile:
        """Get user preference profile."""
        
        # This would typically load from storage
        # For now, create a new profile
        return UserPreferenceProfile(user_id=user_id)
    
    def get_love_language_analysis(self, user_id: str, 
                                 user_messages: List[str],
                                 interaction_history: List[Dict[str, Any]]) -> List[LoveLanguageScore]:
        """Get comprehensive love language analysis."""
        
        return self.love_language_detector.detect_love_language(user_messages, interaction_history)
    
    def get_communication_style_analysis(self, user_messages: List[str]) -> Dict[CommunicationStyle, float]:
        """Get communication style analysis."""
        
        return self.communication_style_analyzer.analyze_communication_style(user_messages)
    
    def get_adaptation_recommendations(self, profile: UserPreferenceProfile) -> Dict[str, Any]:
        """Get adaptation recommendations based on user preferences."""
        
        recommendations = {
            'love_language': profile.primary_love_language,
            'communication_style': profile.communication_style,
            'preferred_topics': [],
            'preferred_interactions': [],
            'avoid_topics': [],
            'avoid_interactions': []
        }
        
        # Get top preferences
        for category, preferences in profile.preferences.items():
            if category == PreferenceCategory.TOPICS:
                recommendations['preferred_topics'] = sorted(
                    preferences.items(), key=lambda x: x[1], reverse=True
                )[:5]
            elif category == PreferenceCategory.INTERACTION:
                recommendations['preferred_interactions'] = sorted(
                    preferences.items(), key=lambda x: x[1], reverse=True
                )[:5]
        
        # Get top dislikes
        for category, dislikes in profile.dislikes.items():
            if category == PreferenceCategory.TOPICS:
                recommendations['avoid_topics'] = sorted(
                    dislikes.items(), key=lambda x: x[1], reverse=True
                )[:5]
            elif category == PreferenceCategory.INTERACTION:
                recommendations['avoid_interactions'] = sorted(
                    dislikes.items(), key=lambda x: x[1], reverse=True
                )[:5]
        
        return recommendations
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            'preference_trackers': dict(self.preference_trackers),
            'dislike_trackers': dict(self.dislike_trackers),
            'learning_history': [
                {
                    'timestamp': event['timestamp'].isoformat(),
                    'user_id': event['user_id'],
                    'user_message': event['user_message'],
                    'ai_response': event['ai_response'],
                    'user_feedback': event['user_feedback'],
                    'message_length': event['message_length'],
                    'response_length': event['response_length']
                }
                for event in self.learning_history
            ]
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "PreferenceEngine":
        """Create from dictionary."""
        engine = cls()
        
        # Restore preference trackers
        engine.preference_trackers = defaultdict(lambda: defaultdict(float))
        for user_id, preferences in data.get('preference_trackers', {}).items():
            for category, prefs in preferences.items():
                engine.preference_trackers[user_id][category] = prefs
        
        # Restore dislike trackers
        engine.dislike_trackers = defaultdict(lambda: defaultdict(float))
        for user_id, dislikes in data.get('dislike_trackers', {}).items():
            for category, dislikes_dict in dislikes.items():
                engine.dislike_trackers[user_id][category] = dislikes_dict
        
        # Restore learning history
        for event_data in data.get('learning_history', []):
            event = {
                'timestamp': datetime.fromisoformat(event_data['timestamp']),
                'user_id': event_data['user_id'],
                'user_message': event_data['user_message'],
                'ai_response': event_data['ai_response'],
                'user_feedback': event_data['user_feedback'],
                'message_length': event_data['message_length'],
                'response_length': event_data['response_length']
            }
            engine.learning_history.append(event)
        
        return engine