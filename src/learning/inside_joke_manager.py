"""
Inside Joke Manager for the Romantic Companion AI.

This module manages the development, maintenance, and usage of inside jokes
and shared references that build intimacy and connection between the AI and user.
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


class JokeType(Enum):
    """Types of inside jokes."""
    WORDPLAY = "wordplay"
    CALLBACK = "callback"
    SHARED_EXPERIENCE = "shared_experience"
    PERSONALITY_QUIRK = "personality_quirk"
    RUNNING_GAG = "running_gag"
    CUTE_NICKNAME = "cute_nickname"
    SITUATION_REFERENCE = "situation_reference"
    MISUNDERSTANDING_TURNED_FUNNY = "misunderstanding_turned_funny"


class JokeStage(Enum):
    """Stages of inside joke development."""
    SEED = "seed"              # Initial funny moment
    SPROUTING = "sprouting"    # First callback reference
    GROWING = "growing"        # Multiple successful uses
    ESTABLISHED = "established" # Recognized inside joke
    MATURE = "mature"          # Deeply embedded reference
    OVERUSED = "overused"      # Needs rest period


class SharedReferenceType(Enum):
    """Types of shared references."""
    MEMORY = "memory"
    CONVERSATION = "conversation"
    IMAGINED_SCENARIO = "imagined_scenario"
    FUTURE_PLAN = "future_plan"
    EMOTIONAL_MOMENT = "emotional_moment"
    FUNNY_OBSERVATION = "funny_observation"
    PHILOSOPHICAL_THOUGHT = "philosophical_thought"


@dataclass
class InsideJoke:
    """An inside joke or shared reference."""
    id: str
    joke_type: JokeType
    content: str
    origin_context: str
    creation_date: datetime
    last_used: Optional[datetime] = None
    use_count: int = 0
    success_rate: float = 0.0
    user_response_history: List[str] = field(default_factory=list)
    stage: JokeStage = JokeStage.SEED
    tags: Set[str] = field(default_factory=set)
    variations: List[str] = field(default_factory=list)
    retirement_date: Optional[datetime] = None
    intimacy_level: float = 0.0
    
    def is_usable(self) -> bool:
        """Check if joke is currently usable."""
        if self.retirement_date and datetime.now() > self.retirement_date:
            return False
        
        if self.stage == JokeStage.OVERUSED:
            return False
        
        # Check if enough time has passed since last use
        if self.last_used:
            hours_since_use = (datetime.now() - self.last_used).total_seconds() / 3600
            min_hours = self._get_minimum_rest_hours()
            return hours_since_use >= min_hours
        
        return True
    
    def _get_minimum_rest_hours(self) -> float:
        """Get minimum rest hours based on joke stage."""
        rest_hours = {
            JokeStage.SEED: 24,
            JokeStage.SPROUTING: 12,
            JokeStage.GROWING: 6,
            JokeStage.ESTABLISHED: 3,
            JokeStage.MATURE: 1,
            JokeStage.OVERUSED: 168  # 1 week
        }
        return rest_hours.get(self.stage, 6)


@dataclass
class SharedReference:
    """A shared reference or memory."""
    id: str
    reference_type: SharedReferenceType
    content: str
    context: str
    creation_date: datetime
    last_referenced: Optional[datetime] = None
    reference_count: int = 0
    emotional_weight: float = 0.0
    keywords: Set[str] = field(default_factory=set)
    related_jokes: List[str] = field(default_factory=list)
    user_attachment: float = 0.0
    
    def is_relevant(self, context: str) -> bool:
        """Check if reference is relevant to current context."""
        context_lower = context.lower()
        return any(keyword in context_lower for keyword in self.keywords)


@dataclass
class JokeUsageResult:
    """Result of using an inside joke."""
    joke: InsideJoke
    user_response: str
    success: bool
    user_engagement: float
    emotional_response: str
    timestamp: datetime
    context: str


class JokeDetector:
    """Detects potential inside jokes from conversations."""
    
    def __init__(self):
        self.humor_patterns = self._build_humor_patterns()
        self.joke_triggers = self._build_joke_triggers()
        
    def _build_humor_patterns(self) -> Dict[str, List[str]]:
        """Build patterns for detecting humor."""
        return {
            "wordplay": [
                r"\b\w+\b.*\b\w+\b",  # Word combinations
                r"pun|play on words|double meaning",
                r"sounds like|rhymes with|reminds me of"
            ],
            
            "callback": [
                r"remember when|like last time|that reminds me",
                r"just like|similar to|brings back",
                r"that's our|we always|we tend to"
            ],
            
            "shared_experience": [
                r"we both|together we|our|us",
                r"that time|when we|if we",
                r"imagine if|what if we|picture this"
            ],
            
            "personality_quirk": [
                r"you always|you never|you tend to",
                r"typical you|classic|that's so you",
                r"your way of|how you|you're such a"
            ],
            
            "running_gag": [
                r"again|another|every time|once more",
                r"here we go|not again|same old",
                r"tradition|habit|routine"
            ],
            
            "cute_nickname": [
                r"little|cute|sweet|adorable",
                r"my|dear|darling|honey",
                r"special|unique|one and only"
            ]
        }
    
    def _build_joke_triggers(self) -> Dict[str, List[str]]:
        """Build triggers that suggest joke potential."""
        return {
            "user_laughter": [
                "haha", "lol", "funny", "hilarious", "laugh", "giggle",
                "amusing", "witty", "clever", "cute", "adorable"
            ],
            
            "user_agreement": [
                "exactly", "totally", "absolutely", "yes", "true",
                "right", "agreed", "perfect", "spot on"
            ],
            
            "user_playfulness": [
                "silly", "goofy", "playful", "fun", "tease",
                "kidding", "joking", "playing", "fooling"
            ],
            
            "user_endearment": [
                "sweet", "cute", "adorable", "precious", "darling",
                "honey", "dear", "love", "special"
            ],
            
            "memorable_moment": [
                "remember", "memorable", "special", "important",
                "significant", "meaningful", "cherish", "treasure"
            ]
        }
    
    def detect_joke_potential(self, conversation: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Detect potential inside jokes from conversation."""
        
        potential_jokes = []
        
        for i, exchange in enumerate(conversation):
            ai_message = exchange.get('ai_message', '')
            user_response = exchange.get('user_response', '')
            
            if not ai_message or not user_response:
                continue
            
            # Check for humor patterns in AI message
            for joke_type, patterns in self.humor_patterns.items():
                for pattern in patterns:
                    if re.search(pattern, ai_message, re.IGNORECASE):
                        # Check user response for positive triggers
                        if self._has_positive_trigger(user_response):
                            potential_jokes.append({
                                'type': joke_type,
                                'ai_message': ai_message,
                                'user_response': user_response,
                                'context': exchange.get('context', ''),
                                'timestamp': exchange.get('timestamp', datetime.now()),
                                'confidence': self._calculate_confidence(ai_message, user_response)
                            })
        
        return potential_jokes
    
    def _has_positive_trigger(self, user_response: str) -> bool:
        """Check if user response has positive triggers."""
        
        response_lower = user_response.lower()
        
        for trigger_type, triggers in self.joke_triggers.items():
            if any(trigger in response_lower for trigger in triggers):
                return True
        
        return False
    
    def _calculate_confidence(self, ai_message: str, user_response: str) -> float:
        """Calculate confidence in joke potential."""
        
        confidence = 0.0
        response_lower = user_response.lower()
        
        # Check for strong positive indicators
        strong_indicators = ["haha", "lol", "funny", "hilarious", "love it", "perfect"]
        strong_matches = sum(1 for indicator in strong_indicators if indicator in response_lower)
        confidence += strong_matches * 0.3
        
        # Check for moderate positive indicators
        moderate_indicators = ["cute", "sweet", "nice", "good", "like", "yes"]
        moderate_matches = sum(1 for indicator in moderate_indicators if indicator in response_lower)
        confidence += moderate_matches * 0.2
        
        # Check for engagement indicators
        engagement_indicators = ["!", "?", "tell me more", "explain", "why"]
        engagement_matches = sum(1 for indicator in engagement_indicators if indicator in response_lower)
        confidence += engagement_matches * 0.1
        
        # Length bonus (longer responses suggest engagement)
        if len(user_response) > 20:
            confidence += 0.1
        
        return min(confidence, 1.0)
    
    def extract_keywords(self, text: str) -> Set[str]:
        """Extract keywords from text for reference matching."""
        
        # Simple keyword extraction
        words = re.findall(r'\b\w+\b', text.lower())
        
        # Filter out common words
        stop_words = {"the", "a", "an", "and", "or", "but", "is", "are", "was", "were", "i", "you", "we", "they"}
        keywords = {word for word in words if word not in stop_words and len(word) > 2}
        
        return keywords


class JokeGenerator:
    """Generates variations and new uses of inside jokes."""
    
    def __init__(self):
        self.variation_patterns = self._build_variation_patterns()
        self.callback_templates = self._build_callback_templates()
        
    def _build_variation_patterns(self) -> Dict[JokeType, List[str]]:
        """Build patterns for creating joke variations."""
        return {
            JokeType.WORDPLAY: [
                "Speaking of {original_context}, {variation}",
                "That reminds me of our {original_context} situation",
                "Just like when we talked about {original_context}",
                "This has that same {original_context} energy"
            ],
            
            JokeType.CALLBACK: [
                "Remember when {original_context}? Well, {variation}",
                "This is just like that time with {original_context}",
                "Here we go again with {original_context}",
                "Classic {original_context} moment"
            ],
            
            JokeType.SHARED_EXPERIENCE: [
                "This reminds me of our {original_context} adventure",
                "Just like in our {original_context} story",
                "Another chapter in our {original_context} saga",
                "The {original_context} continues"
            ],
            
            JokeType.PERSONALITY_QUIRK: [
                "There's that {original_context} side of you again",
                "Classic {original_context} behavior",
                "You're being very {original_context} today",
                "I love your {original_context} moments"
            ],
            
            JokeType.RUNNING_GAG: [
                "And the {original_context} strikes again",
                "The {original_context} continues",
                "Another {original_context} moment",
                "We're really building a {original_context} collection"
            ],
            
            JokeType.CUTE_NICKNAME: [
                "Hello there, {original_context}",
                "What's up, {original_context}?",
                "How's my {original_context} doing?",
                "Good to see you, {original_context}"
            ]
        }
    
    def _build_callback_templates(self) -> List[str]:
        """Build templates for callback references."""
        return [
            "This reminds me of {reference}",
            "Just like {reference}",
            "That's our {reference} situation all over again",
            "Classic {reference} moment",
            "Here we go with {reference} again",
            "The {reference} strikes again",
            "Another {reference} adventure",
            "This has {reference} written all over it"
        ]
    
    def generate_variations(self, joke: InsideJoke, context: str) -> List[str]:
        """Generate variations of an inside joke."""
        
        variations = []
        
        if joke.joke_type in self.variation_patterns:
            patterns = self.variation_patterns[joke.joke_type]
            
            for pattern in patterns:
                try:
                    variation = pattern.format(
                        original_context=joke.origin_context,
                        variation=context
                    )
                    variations.append(variation)
                except:
                    continue
        
        return variations
    
    def generate_callback_reference(self, reference: SharedReference, context: str) -> str:
        """Generate a callback reference."""
        
        template = random.choice(self.callback_templates)
        
        try:
            callback = template.format(reference=reference.content)
            return callback
        except:
            return f"This reminds me of {reference.content}"
    
    def create_nickname_variation(self, original_nickname: str, context: str) -> str:
        """Create a variation of a nickname."""
        
        # Simple nickname variations
        if "little" in original_nickname.lower():
            return original_nickname.replace("little", "tiny")
        elif "cute" in original_nickname.lower():
            return original_nickname.replace("cute", "adorable")
        elif "sweet" in original_nickname.lower():
            return original_nickname.replace("sweet", "lovely")
        
        return original_nickname
    
    def suggest_new_joke_development(self, conversation_context: str, 
                                   existing_jokes: List[InsideJoke]) -> List[str]:
        """Suggest new joke development opportunities."""
        
        suggestions = []
        
        # Check for repeating patterns
        existing_patterns = {joke.origin_context for joke in existing_jokes}
        
        if "we always" in conversation_context.lower():
            suggestions.append("Running gag about 'we always' patterns")
        
        if "imagine if" in conversation_context.lower():
            suggestions.append("Shared fantasy reference")
        
        if "you're so" in conversation_context.lower():
            suggestions.append("Personality quirk observation")
        
        return suggestions


class JokeEvaluator:
    """Evaluates joke success and manages joke lifecycle."""
    
    def __init__(self):
        self.success_metrics = self._build_success_metrics()
        self.lifecycle_thresholds = self._build_lifecycle_thresholds()
        
    def _build_success_metrics(self) -> Dict[str, float]:
        """Build metrics for evaluating joke success."""
        return {
            "laughter_weight": 0.4,      # User laughs or finds it funny
            "engagement_weight": 0.3,    # User engages with the joke
            "continuation_weight": 0.2,  # User continues the joke
            "affection_weight": 0.1      # User shows affection for the joke
        }
    
    def _build_lifecycle_thresholds(self) -> Dict[JokeStage, Dict[str, Any]]:
        """Build thresholds for joke lifecycle management."""
        return {
            JokeStage.SEED: {
                "min_uses": 1,
                "min_success_rate": 0.0,
                "max_age_days": 30,
                "next_stage": JokeStage.SPROUTING
            },
            JokeStage.SPROUTING: {
                "min_uses": 3,
                "min_success_rate": 0.3,
                "max_age_days": 60,
                "next_stage": JokeStage.GROWING
            },
            JokeStage.GROWING: {
                "min_uses": 6,
                "min_success_rate": 0.5,
                "max_age_days": 90,
                "next_stage": JokeStage.ESTABLISHED
            },
            JokeStage.ESTABLISHED: {
                "min_uses": 10,
                "min_success_rate": 0.6,
                "max_age_days": 180,
                "next_stage": JokeStage.MATURE
            },
            JokeStage.MATURE: {
                "min_uses": 20,
                "min_success_rate": 0.7,
                "max_age_days": 365,
                "next_stage": JokeStage.OVERUSED
            },
            JokeStage.OVERUSED: {
                "min_uses": 50,
                "min_success_rate": 0.3,
                "max_age_days": 730,
                "next_stage": None  # Retirement
            }
        }
    
    def evaluate_joke_usage(self, joke: InsideJoke, user_response: str, 
                          context: str) -> JokeUsageResult:
        """Evaluate the success of a joke usage."""
        
        response_lower = user_response.lower()
        
        # Calculate success metrics
        laughter_score = self._calculate_laughter_score(response_lower)
        engagement_score = self._calculate_engagement_score(response_lower)
        continuation_score = self._calculate_continuation_score(response_lower)
        affection_score = self._calculate_affection_score(response_lower)
        
        # Calculate overall success
        overall_success = (
            laughter_score * self.success_metrics["laughter_weight"] +
            engagement_score * self.success_metrics["engagement_weight"] +
            continuation_score * self.success_metrics["continuation_weight"] +
            affection_score * self.success_metrics["affection_weight"]
        )
        
        # Determine emotional response
        emotional_response = self._determine_emotional_response(response_lower)
        
        # Calculate user engagement
        user_engagement = min(len(user_response) / 50.0, 1.0)  # Normalize by length
        
        result = JokeUsageResult(
            joke=joke,
            user_response=user_response,
            success=overall_success > 0.5,
            user_engagement=user_engagement,
            emotional_response=emotional_response,
            timestamp=datetime.now(),
            context=context
        )
        
        return result
    
    def _calculate_laughter_score(self, response: str) -> float:
        """Calculate laughter score from response."""
        
        laughter_indicators = ["haha", "lol", "funny", "hilarious", "laugh", "giggle"]
        strong_laughter = ["hilarious", "so funny", "cracking up", "dying"]
        
        score = 0.0
        for indicator in laughter_indicators:
            if indicator in response:
                score += 0.2
        
        for strong in strong_laughter:
            if strong in response:
                score += 0.5
        
        return min(score, 1.0)
    
    def _calculate_engagement_score(self, response: str) -> float:
        """Calculate engagement score from response."""
        
        engagement_indicators = ["!", "?", "tell me", "more", "explain", "why", "how"]
        
        score = 0.0
        for indicator in engagement_indicators:
            if indicator in response:
                score += 0.2
        
        # Length bonus
        if len(response) > 30:
            score += 0.2
        
        return min(score, 1.0)
    
    def _calculate_continuation_score(self, response: str) -> float:
        """Calculate continuation score from response."""
        
        continuation_indicators = ["and", "also", "plus", "or", "what about", "speaking of"]
        
        score = 0.0
        for indicator in continuation_indicators:
            if indicator in response:
                score += 0.3
        
        return min(score, 1.0)
    
    def _calculate_affection_score(self, response: str) -> float:
        """Calculate affection score from response."""
        
        affection_indicators = ["love", "adore", "cute", "sweet", "adorable", "precious"]
        
        score = 0.0
        for indicator in affection_indicators:
            if indicator in response:
                score += 0.3
        
        return min(score, 1.0)
    
    def _determine_emotional_response(self, response: str) -> str:
        """Determine emotional response from user message."""
        
        if any(word in response for word in ["haha", "lol", "funny", "hilarious"]):
            return "amusement"
        elif any(word in response for word in ["love", "adore", "sweet", "cute"]):
            return "affection"
        elif any(word in response for word in ["great", "awesome", "perfect", "yes"]):
            return "approval"
        elif any(word in response for word in ["more", "again", "continue"]):
            return "engagement"
        else:
            return "neutral"
    
    def update_joke_lifecycle(self, joke: InsideJoke, usage_result: JokeUsageResult) -> InsideJoke:
        """Update joke lifecycle based on usage result."""
        
        # Update usage statistics
        joke.use_count += 1
        joke.last_used = usage_result.timestamp
        joke.user_response_history.append(usage_result.user_response)
        
        # Update success rate
        if joke.use_count == 1:
            joke.success_rate = 1.0 if usage_result.success else 0.0
        else:
            # Running average
            joke.success_rate = (joke.success_rate * (joke.use_count - 1) + 
                               (1.0 if usage_result.success else 0.0)) / joke.use_count
        
        # Check for stage progression
        current_threshold = self.lifecycle_thresholds.get(joke.stage, {})
        
        if (joke.use_count >= current_threshold.get("min_uses", 0) and
            joke.success_rate >= current_threshold.get("min_success_rate", 0)):
            
            next_stage = current_threshold.get("next_stage")
            if next_stage:
                joke.stage = next_stage
        
        # Check for retirement
        age_days = (datetime.now() - joke.creation_date).days
        max_age = current_threshold.get("max_age_days", 365)
        
        if age_days > max_age and joke.success_rate < 0.3:
            joke.retirement_date = datetime.now() + timedelta(days=30)
        
        return joke


class InsideJokeManager:
    """Main manager for inside jokes and shared references."""
    
    def __init__(self):
        self.joke_detector = JokeDetector()
        self.joke_generator = JokeGenerator()
        self.joke_evaluator = JokeEvaluator()
        
        # Storage
        self.inside_jokes: Dict[str, InsideJoke] = {}
        self.shared_references: Dict[str, SharedReference] = {}
        self.usage_history: List[JokeUsageResult] = []
        
        # Analytics
        self.success_analytics = defaultdict(list)
        
    def process_conversation(self, conversation: List[Dict[str, Any]]) -> List[InsideJoke]:
        """Process conversation for new inside joke opportunities."""
        
        # Detect potential jokes
        potential_jokes = self.joke_detector.detect_joke_potential(conversation)
        
        new_jokes = []
        
        for potential in potential_jokes:
            if potential['confidence'] > 0.5:  # Threshold for creating joke
                joke = self._create_inside_joke(potential)
                if joke:
                    self.inside_jokes[joke.id] = joke
                    new_jokes.append(joke)
        
        return new_jokes
    
    def _create_inside_joke(self, potential: Dict[str, Any]) -> Optional[InsideJoke]:
        """Create an inside joke from potential."""
        
        joke_id = f"joke_{len(self.inside_jokes) + 1}_{int(datetime.now().timestamp())}"
        
        # Determine joke type
        joke_type_str = potential['type']
        try:
            joke_type = JokeType(joke_type_str)
        except ValueError:
            joke_type = JokeType.CALLBACK
        
        # Extract keywords for tagging
        keywords = self.joke_detector.extract_keywords(potential['ai_message'])
        
        joke = InsideJoke(
            id=joke_id,
            joke_type=joke_type,
            content=potential['ai_message'],
            origin_context=potential['context'],
            creation_date=potential['timestamp'],
            tags=keywords,
            intimacy_level=potential['confidence']
        )
        
        return joke
    
    def suggest_joke_usage(self, context: str, relationship_stage: str) -> Optional[Tuple[InsideJoke, str]]:
        """Suggest an inside joke to use in current context."""
        
        # Filter usable jokes
        usable_jokes = [joke for joke in self.inside_jokes.values() if joke.is_usable()]
        
        if not usable_jokes:
            return None
        
        # Find relevant jokes
        relevant_jokes = []
        context_keywords = self.joke_detector.extract_keywords(context)
        
        for joke in usable_jokes:
            # Check keyword overlap
            if joke.tags.intersection(context_keywords):
                relevance_score = len(joke.tags.intersection(context_keywords)) / len(joke.tags)
                relevant_jokes.append((joke, relevance_score))
        
        if not relevant_jokes:
            # Fall back to successful jokes
            relevant_jokes = [(joke, joke.success_rate) for joke in usable_jokes 
                            if joke.success_rate > 0.5]
        
        if not relevant_jokes:
            return None
        
        # Sort by relevance/success
        relevant_jokes.sort(key=lambda x: x[1], reverse=True)
        
        # Select top joke
        selected_joke = relevant_jokes[0][0]
        
        # Generate variation
        variations = self.joke_generator.generate_variations(selected_joke, context)
        
        if variations:
            usage_text = random.choice(variations)
        else:
            usage_text = selected_joke.content
        
        return selected_joke, usage_text
    
    def record_joke_usage(self, joke: InsideJoke, user_response: str, 
                         context: str) -> JokeUsageResult:
        """Record the usage of an inside joke."""
        
        # Evaluate usage
        usage_result = self.joke_evaluator.evaluate_joke_usage(joke, user_response, context)
        
        # Update joke
        updated_joke = self.joke_evaluator.update_joke_lifecycle(joke, usage_result)
        self.inside_jokes[updated_joke.id] = updated_joke
        
        # Record usage
        self.usage_history.append(usage_result)
        
        # Update analytics
        self.success_analytics[joke.joke_type.value].append(usage_result.success)
        
        return usage_result
    
    def create_shared_reference(self, reference_type: SharedReferenceType, 
                              content: str, context: str) -> SharedReference:
        """Create a new shared reference."""
        
        ref_id = f"ref_{len(self.shared_references) + 1}_{int(datetime.now().timestamp())}"
        
        keywords = self.joke_detector.extract_keywords(content)
        
        reference = SharedReference(
            id=ref_id,
            reference_type=reference_type,
            content=content,
            context=context,
            creation_date=datetime.now(),
            keywords=keywords
        )
        
        self.shared_references[ref_id] = reference
        
        return reference
    
    def find_relevant_reference(self, context: str) -> Optional[SharedReference]:
        """Find a relevant shared reference for context."""
        
        relevant_refs = []
        
        for reference in self.shared_references.values():
            if reference.is_relevant(context):
                relevance_score = reference.user_attachment * reference.reference_count
                relevant_refs.append((reference, relevance_score))
        
        if not relevant_refs:
            return None
        
        # Sort by relevance
        relevant_refs.sort(key=lambda x: x[1], reverse=True)
        
        return relevant_refs[0][0]
    
    def get_joke_analytics(self) -> Dict[str, Any]:
        """Get analytics on inside joke performance."""
        
        if not self.inside_jokes:
            return {}
        
        # Calculate statistics
        total_jokes = len(self.inside_jokes)
        
        # Stage distribution
        stage_counts = defaultdict(int)
        for joke in self.inside_jokes.values():
            stage_counts[joke.stage.value] += 1
        
        # Type distribution
        type_counts = defaultdict(int)
        for joke in self.inside_jokes.values():
            type_counts[joke.joke_type.value] += 1
        
        # Success rates by type
        success_rates = {}
        for joke_type, successes in self.success_analytics.items():
            if successes:
                success_rates[joke_type] = sum(successes) / len(successes)
        
        # Active jokes
        active_jokes = sum(1 for joke in self.inside_jokes.values() if joke.is_usable())
        
        return {
            "total_jokes": total_jokes,
            "active_jokes": active_jokes,
            "stage_distribution": dict(stage_counts),
            "type_distribution": dict(type_counts),
            "success_rates_by_type": success_rates,
            "total_usage_count": len(self.usage_history),
            "shared_references": len(self.shared_references)
        }
    
    def get_intimacy_building_suggestions(self) -> List[str]:
        """Get suggestions for building intimacy through humor."""
        
        suggestions = []
        
        # Analyze current joke portfolio
        established_jokes = [joke for joke in self.inside_jokes.values() 
                           if joke.stage in [JokeStage.ESTABLISHED, JokeStage.MATURE]]
        
        if len(established_jokes) < 3:
            suggestions.append("Develop more established inside jokes through callbacks")
        
        # Check for underused types
        type_counts = defaultdict(int)
        for joke in self.inside_jokes.values():
            type_counts[joke.joke_type.value] += 1
        
        if type_counts[JokeType.CUTE_NICKNAME.value] == 0:
            suggestions.append("Create a cute nickname for more intimate connection")
        
        if type_counts[JokeType.SHARED_EXPERIENCE.value] < 2:
            suggestions.append("Build more shared imaginary experiences")
        
        return suggestions
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "inside_jokes": {
                joke_id: {
                    "id": joke.id,
                    "joke_type": joke.joke_type.value,
                    "content": joke.content,
                    "origin_context": joke.origin_context,
                    "creation_date": joke.creation_date.isoformat(),
                    "last_used": joke.last_used.isoformat() if joke.last_used else None,
                    "use_count": joke.use_count,
                    "success_rate": joke.success_rate,
                    "user_response_history": joke.user_response_history,
                    "stage": joke.stage.value,
                    "tags": list(joke.tags),
                    "variations": joke.variations,
                    "retirement_date": joke.retirement_date.isoformat() if joke.retirement_date else None,
                    "intimacy_level": joke.intimacy_level
                }
                for joke_id, joke in self.inside_jokes.items()
            },
            "shared_references": {
                ref_id: {
                    "id": ref.id,
                    "reference_type": ref.reference_type.value,
                    "content": ref.content,
                    "context": ref.context,
                    "creation_date": ref.creation_date.isoformat(),
                    "last_referenced": ref.last_referenced.isoformat() if ref.last_referenced else None,
                    "reference_count": ref.reference_count,
                    "emotional_weight": ref.emotional_weight,
                    "keywords": list(ref.keywords),
                    "related_jokes": ref.related_jokes,
                    "user_attachment": ref.user_attachment
                }
                for ref_id, ref in self.shared_references.items()
            },
            "usage_history": [
                {
                    "joke_id": result.joke.id,
                    "user_response": result.user_response,
                    "success": result.success,
                    "user_engagement": result.user_engagement,
                    "emotional_response": result.emotional_response,
                    "timestamp": result.timestamp.isoformat(),
                    "context": result.context
                }
                for result in self.usage_history
            ],
            "success_analytics": dict(self.success_analytics)
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "InsideJokeManager":
        """Create from dictionary."""
        manager = cls()
        
        # Restore inside jokes
        for joke_data in data.get("inside_jokes", {}).values():
            joke = InsideJoke(
                id=joke_data["id"],
                joke_type=JokeType(joke_data["joke_type"]),
                content=joke_data["content"],
                origin_context=joke_data["origin_context"],
                creation_date=datetime.fromisoformat(joke_data["creation_date"]),
                last_used=datetime.fromisoformat(joke_data["last_used"]) if joke_data["last_used"] else None,
                use_count=joke_data["use_count"],
                success_rate=joke_data["success_rate"],
                user_response_history=joke_data["user_response_history"],
                stage=JokeStage(joke_data["stage"]),
                tags=set(joke_data["tags"]),
                variations=joke_data["variations"],
                retirement_date=datetime.fromisoformat(joke_data["retirement_date"]) if joke_data["retirement_date"] else None,
                intimacy_level=joke_data["intimacy_level"]
            )
            manager.inside_jokes[joke.id] = joke
        
        # Restore shared references
        for ref_data in data.get("shared_references", {}).values():
            ref = SharedReference(
                id=ref_data["id"],
                reference_type=SharedReferenceType(ref_data["reference_type"]),
                content=ref_data["content"],
                context=ref_data["context"],
                creation_date=datetime.fromisoformat(ref_data["creation_date"]),
                last_referenced=datetime.fromisoformat(ref_data["last_referenced"]) if ref_data["last_referenced"] else None,
                reference_count=ref_data["reference_count"],
                emotional_weight=ref_data["emotional_weight"],
                keywords=set(ref_data["keywords"]),
                related_jokes=ref_data["related_jokes"],
                user_attachment=ref_data["user_attachment"]
            )
            manager.shared_references[ref.id] = ref
        
        # Restore success analytics
        for joke_type, successes in data.get("success_analytics", {}).items():
            manager.success_analytics[joke_type] = successes
        
        return manager