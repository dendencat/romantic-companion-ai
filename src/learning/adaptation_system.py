"""
Adaptation System for the Romantic Companion AI.

This module provides sophisticated adaptation capabilities that modify AI responses
based on learned user preferences, communication styles, and relationship dynamics.
"""

from typing import Dict, List, Optional, Tuple, Any, Callable
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import random
import re
from collections import defaultdict

# Import core systems
from .preference_engine import UserPreferenceProfile, LoveLanguage, CommunicationStyle, PreferenceCategory
from ..ai.sentiment_analyzer import SentimentAnalysis
from ..core.personality_core import PersonalityTrait
from ..core.affinity_engine import AffinityEngine


class AdaptationLevel(Enum):
    """Levels of adaptation intensity."""
    MINIMAL = "minimal"
    MODERATE = "moderate"
    SIGNIFICANT = "significant"
    COMPLETE = "complete"


class AdaptationAspect(Enum):
    """Aspects of response that can be adapted."""
    VOCABULARY = "vocabulary"
    TONE = "tone"
    LENGTH = "length"
    STRUCTURE = "structure"
    CONTENT = "content"
    EMOTIONAL_INTENSITY = "emotional_intensity"
    FORMALITY = "formality"
    HUMOR = "humor"
    ROMANTIC_LEVEL = "romantic_level"


@dataclass
class AdaptationRule:
    """Rule for adapting responses."""
    name: str
    condition: Callable[[Dict[str, Any]], bool]
    adaptation_function: Callable[[str, Dict[str, Any]], str]
    priority: int
    aspect: AdaptationAspect
    description: str


@dataclass
class AdaptationContext:
    """Context for adaptation decisions."""
    user_profile: UserPreferenceProfile
    current_message: str
    conversation_history: List[Dict[str, Any]]
    relationship_stage: str
    emotional_state: str
    time_of_day: str
    recent_feedback: List[str]
    adaptation_level: AdaptationLevel = AdaptationLevel.MODERATE


@dataclass
class AdaptationResult:
    """Result of adaptation process."""
    original_response: str
    adapted_response: str
    adaptations_applied: List[str]
    confidence: float
    reasoning: List[str]
    adaptation_score: float


class VocabularyAdapter:
    """Adapts vocabulary based on user preferences."""
    
    def __init__(self):
        self.vocabulary_sets = self._build_vocabulary_sets()
        self.replacement_patterns = self._build_replacement_patterns()
        
    def _build_vocabulary_sets(self) -> Dict[str, Dict[str, List[str]]]:
        """Build vocabulary sets for different communication styles."""
        return {
            CommunicationStyle.DIRECT.value: {
                "verbs": ["say", "do", "make", "get", "take", "give", "show", "tell"],
                "adjectives": ["clear", "simple", "direct", "straightforward", "obvious"],
                "expressions": ["the point is", "simply put", "in short", "basically"],
                "connectors": ["so", "then", "next", "therefore", "thus"]
            },
            
            CommunicationStyle.GENTLE.value: {
                "verbs": ["might", "could", "would", "suggest", "offer", "share", "invite"],
                "adjectives": ["gentle", "soft", "kind", "tender", "caring", "thoughtful"],
                "expressions": ["perhaps", "maybe", "if you'd like", "when you're ready"],
                "connectors": ["and", "also", "additionally", "furthermore"]
            },
            
            CommunicationStyle.PLAYFUL.value: {
                "verbs": ["play", "explore", "discover", "adventure", "dance", "bounce"],
                "adjectives": ["fun", "playful", "silly", "amusing", "delightful", "whimsical"],
                "expressions": ["let's play", "how fun!", "that's adorable", "you're so cute"],
                "connectors": ["and", "plus", "also", "oh, and"]
            },
            
            CommunicationStyle.FORMAL.value: {
                "verbs": ["provide", "present", "offer", "consider", "examine", "analyze"],
                "adjectives": ["appropriate", "suitable", "proper", "correct", "respectful"],
                "expressions": ["I would like to", "please allow me to", "I respectfully"],
                "connectors": ["furthermore", "moreover", "additionally", "consequently"]
            },
            
            CommunicationStyle.CASUAL.value: {
                "verbs": ["go", "hang", "chill", "check", "grab", "catch", "hit"],
                "adjectives": ["cool", "awesome", "great", "nice", "sweet", "chill"],
                "expressions": ["hey", "what's up", "no worries", "sounds good"],
                "connectors": ["and", "so", "but", "or", "like"]
            },
            
            CommunicationStyle.ROMANTIC.value: {
                "verbs": ["cherish", "adore", "treasure", "embrace", "caress", "whisper"],
                "adjectives": ["beautiful", "lovely", "precious", "divine", "enchanting"],
                "expressions": ["my love", "darling", "sweetheart", "you're amazing"],
                "connectors": ["and", "while", "as", "because"]
            },
            
            CommunicationStyle.INTELLECTUAL.value: {
                "verbs": ["analyze", "contemplate", "evaluate", "synthesize", "theorize"],
                "adjectives": ["complex", "nuanced", "sophisticated", "intricate", "profound"],
                "expressions": ["one might consider", "it's worth noting", "conceptually"],
                "connectors": ["however", "nevertheless", "consequently", "furthermore"]
            },
            
            CommunicationStyle.EMOTIONAL.value: {
                "verbs": ["feel", "experience", "embrace", "share", "connect", "understand"],
                "adjectives": ["heartfelt", "emotional", "touching", "meaningful", "deep"],
                "expressions": ["from the heart", "deeply", "emotionally", "with feeling"],
                "connectors": ["and", "because", "since", "when"]
            }
        }
    
    def _build_replacement_patterns(self) -> Dict[str, Dict[str, str]]:
        """Build patterns for vocabulary replacement."""
        return {
            CommunicationStyle.DIRECT.value: {
                "I think": "I believe",
                "maybe": "probably",
                "perhaps": "likely",
                "might": "will",
                "could": "can"
            },
            
            CommunicationStyle.GENTLE.value: {
                "you should": "you might want to",
                "you need": "you could",
                "do this": "consider doing this",
                "wrong": "not quite right",
                "bad": "not ideal"
            },
            
            CommunicationStyle.PLAYFUL.value: {
                "good": "awesome",
                "nice": "super cool",
                "great": "amazing",
                "okay": "totally fine",
                "yes": "absolutely!"
            },
            
            CommunicationStyle.FORMAL.value: {
                "hey": "hello",
                "yeah": "yes",
                "okay": "very well",
                "cool": "excellent",
                "awesome": "outstanding"
            },
            
            CommunicationStyle.CASUAL.value: {
                "excellent": "awesome",
                "wonderful": "great",
                "magnificent": "amazing",
                "certainly": "definitely",
                "indeed": "totally"
            },
            
            CommunicationStyle.ROMANTIC.value: {
                "good": "beautiful",
                "nice": "lovely",
                "great": "wonderful",
                "happy": "joyful",
                "like": "adore"
            },
            
            CommunicationStyle.INTELLECTUAL.value: {
                "think": "contemplate",
                "look at": "examine",
                "understand": "comprehend",
                "show": "demonstrate",
                "use": "utilize"
            },
            
            CommunicationStyle.EMOTIONAL.value: {
                "think": "feel",
                "believe": "feel deeply",
                "want": "yearn for",
                "like": "love",
                "understand": "empathize with"
            }
        }
    
    def adapt_vocabulary(self, response: str, style: CommunicationStyle, 
                        intensity: float = 0.5) -> str:
        """Adapt vocabulary to match communication style."""
        
        if style.value not in self.vocabulary_sets:
            return response
        
        adapted_response = response
        
        # Apply vocabulary replacements
        replacements = self.replacement_patterns.get(style.value, {})
        for original, replacement in replacements.items():
            if intensity > 0.7:  # High intensity
                adapted_response = re.sub(
                    r'\b' + re.escape(original) + r'\b',
                    replacement,
                    adapted_response,
                    flags=re.IGNORECASE
                )
        
        return adapted_response
    
    def enhance_vocabulary(self, response: str, style: CommunicationStyle, 
                          enhancement_level: float = 0.3) -> str:
        """Enhance vocabulary with style-appropriate words."""
        
        if style.value not in self.vocabulary_sets:
            return response
        
        vocab_set = self.vocabulary_sets[style.value]
        
        # Add style-appropriate expressions
        if random.random() < enhancement_level:
            expressions = vocab_set.get("expressions", [])
            if expressions:
                expression = random.choice(expressions)
                # Add expression at random position
                if random.random() < 0.7:  # Beginning
                    response = f"{expression}, {response}"
                else:  # End
                    response = f"{response} {expression}"
        
        return response


class ToneAdapter:
    """Adapts tone based on user preferences and context."""
    
    def __init__(self):
        self.tone_modifiers = self._build_tone_modifiers()
        self.emotional_adjustments = self._build_emotional_adjustments()
        
    def _build_tone_modifiers(self) -> Dict[str, Dict[str, Any]]:
        """Build tone modification patterns."""
        return {
            "gentle": {
                "softening_words": ["perhaps", "maybe", "might", "could", "possibly"],
                "gentle_phrases": ["if you'd like", "when you're ready", "at your pace"],
                "avoid_words": ["must", "should", "need to", "have to", "required"],
                "punctuation_style": "soft"  # Fewer exclamation marks
            },
            
            "enthusiastic": {
                "energy_words": ["amazing", "fantastic", "wonderful", "incredible", "awesome"],
                "excited_phrases": ["I'm so excited", "this is great", "how wonderful"],
                "punctuation_style": "energetic"  # More exclamation marks
            },
            
            "warm": {
                "warm_words": ["dear", "lovely", "sweet", "beautiful", "precious"],
                "caring_phrases": ["I care about you", "you're important", "you matter"],
                "emotional_connectors": ["with love", "warmly", "affectionately"]
            },
            
            "supportive": {
                "support_words": ["understand", "here for you", "support", "believe in you"],
                "reassuring_phrases": ["you're not alone", "we'll figure this out", "I'm here"],
                "validation_words": ["valid", "understandable", "makes sense", "natural"]
            },
            
            "playful": {
                "playful_words": ["fun", "silly", "adorable", "cute", "playful"],
                "teasing_phrases": ["you're so cute", "that's adorable", "silly goose"],
                "playful_punctuation": "fun"  # Creative punctuation
            },
            
            "serious": {
                "serious_words": ["important", "significant", "meaningful", "deep", "profound"],
                "thoughtful_phrases": ["I want to be thoughtful", "this matters", "seriously"],
                "avoid_casual": ["haha", "lol", "silly", "fun", "cute"]
            },
            
            "romantic": {
                "romantic_words": ["love", "adore", "cherish", "treasure", "enchanting"],
                "romantic_phrases": ["my love", "darling", "you're beautiful", "I adore you"],
                "intimate_connectors": ["lovingly", "tenderly", "with all my heart"]
            },
            
            "intellectual": {
                "intellectual_words": ["analyze", "consider", "contemplate", "examine", "explore"],
                "thoughtful_phrases": ["let's think about", "it's interesting", "consider this"],
                "complex_connectors": ["furthermore", "moreover", "consequently", "therefore"]
            }
        }
    
    def _build_emotional_adjustments(self) -> Dict[str, Dict[str, Any]]:
        """Build emotional tone adjustments."""
        return {
            "joy": {
                "amplifiers": ["so", "very", "incredibly", "absolutely", "totally"],
                "positive_words": ["happy", "joyful", "delighted", "thrilled", "ecstatic"],
                "expressions": ["yay", "wonderful", "fantastic", "amazing"]
            },
            
            "sadness": {
                "gentleness": ["softly", "gently", "tenderly", "carefully", "kindly"],
                "comfort_words": ["comfort", "solace", "peace", "healing", "hope"],
                "supportive_phrases": ["I'm here", "you're not alone", "it's okay"]
            },
            
            "excitement": {
                "energy_words": ["exciting", "thrilling", "amazing", "incredible", "fantastic"],
                "enthusiastic_phrases": ["I can't wait", "this is so exciting", "how amazing"],
                "punctuation": "energetic"
            },
            
            "calm": {
                "peaceful_words": ["peaceful", "serene", "tranquil", "calm", "gentle"],
                "soothing_phrases": ["breathe deeply", "take it easy", "relax", "peaceful"],
                "measured_pace": "slow"
            },
            
            "love": {
                "loving_words": ["love", "adore", "cherish", "treasure", "devoted"],
                "affectionate_phrases": ["I love you", "you're precious", "my heart"],
                "tender_expressions": ["sweetly", "lovingly", "tenderly", "affectionately"]
            }
        }
    
    def adapt_tone(self, response: str, target_tone: str, 
                  intensity: float = 0.5, context: Dict[str, Any] = None) -> str:
        """Adapt response tone to match target."""
        
        if target_tone not in self.tone_modifiers:
            return response
        
        modifier = self.tone_modifiers[target_tone]
        adapted_response = response
        
        # Apply tone-specific modifications
        if "softening_words" in modifier and intensity > 0.4:
            # Add softening words
            softening_word = random.choice(modifier["softening_words"])
            if random.random() < intensity:
                adapted_response = f"{softening_word} {adapted_response}"
        
        if "energy_words" in modifier and intensity > 0.5:
            # Replace neutral words with energetic ones
            energy_word = random.choice(modifier["energy_words"])
            neutral_words = ["good", "nice", "okay", "fine"]
            for neutral in neutral_words:
                if neutral in adapted_response.lower():
                    adapted_response = re.sub(
                        r'\b' + neutral + r'\b',
                        energy_word,
                        adapted_response,
                        flags=re.IGNORECASE
                    )
                    break
        
        # Add tone-specific phrases
        if "gentle_phrases" in modifier and intensity > 0.6:
            phrase = random.choice(modifier["gentle_phrases"])
            if random.random() < 0.3:
                adapted_response = f"{adapted_response} {phrase}"
        
        if "caring_phrases" in modifier and intensity > 0.7:
            phrase = random.choice(modifier["caring_phrases"])
            if random.random() < 0.2:
                adapted_response = f"{phrase}. {adapted_response}"
        
        # Apply punctuation style
        if "punctuation_style" in modifier:
            adapted_response = self._adjust_punctuation(
                adapted_response, modifier["punctuation_style"], intensity
            )
        
        return adapted_response
    
    def _adjust_punctuation(self, response: str, style: str, intensity: float) -> str:
        """Adjust punctuation based on style."""
        
        if style == "energetic" and intensity > 0.6:
            # Add more exclamation marks
            if not response.endswith('!') and random.random() < intensity:
                response = response.rstrip('.') + '!'
        
        elif style == "soft" and intensity > 0.5:
            # Replace exclamation marks with periods
            response = response.replace('!', '.')
        
        elif style == "fun" and intensity > 0.7:
            # Add creative punctuation
            if random.random() < 0.3:
                response = response.replace('.', ' :)')
        
        return response
    
    def adjust_emotional_tone(self, response: str, emotion: str, 
                            intensity: float = 0.5) -> str:
        """Adjust tone based on emotional context."""
        
        if emotion not in self.emotional_adjustments:
            return response
        
        adjustment = self.emotional_adjustments[emotion]
        
        # Apply emotional adjustments
        if "amplifiers" in adjustment and intensity > 0.6:
            amplifier = random.choice(adjustment["amplifiers"])
            # Add amplifier to positive words
            positive_words = ["good", "nice", "great", "wonderful", "amazing"]
            for word in positive_words:
                if word in response.lower():
                    response = re.sub(
                        r'\b' + word + r'\b',
                        f"{amplifier} {word}",
                        response,
                        flags=re.IGNORECASE
                    )
                    break
        
        return response


class LengthAdapter:
    """Adapts response length based on user preferences."""
    
    def __init__(self):
        self.length_preferences = self._build_length_preferences()
        
    def _build_length_preferences(self) -> Dict[str, Dict[str, Any]]:
        """Build length preference patterns."""
        return {
            "brief": {
                "target_sentences": 1,
                "max_words": 20,
                "avoid_elaboration": True,
                "focus_on_essence": True
            },
            
            "concise": {
                "target_sentences": 2,
                "max_words": 50,
                "avoid_elaboration": True,
                "focus_on_main_point": True
            },
            
            "moderate": {
                "target_sentences": 3,
                "max_words": 100,
                "allow_elaboration": True,
                "balanced_detail": True
            },
            
            "detailed": {
                "target_sentences": 4,
                "max_words": 150,
                "encourage_elaboration": True,
                "provide_examples": True
            },
            
            "comprehensive": {
                "target_sentences": 5,
                "max_words": 200,
                "full_elaboration": True,
                "include_context": True
            }
        }
    
    def adapt_length(self, response: str, preference: str, 
                    context: Dict[str, Any] = None) -> str:
        """Adapt response length to user preference."""
        
        if preference not in self.length_preferences:
            return response
        
        pref = self.length_preferences[preference]
        sentences = response.split('.')
        sentences = [s.strip() for s in sentences if s.strip()]
        
        if preference in ["brief", "concise"]:
            # Shorten response
            if len(sentences) > pref["target_sentences"]:
                # Keep most important sentences
                sentences = sentences[:pref["target_sentences"]]
            
            # Simplify language
            shortened_sentences = []
            for sentence in sentences:
                words = sentence.split()
                if len(words) > pref["max_words"] // pref["target_sentences"]:
                    # Keep essential words
                    essential_words = self._extract_essential_words(words)
                    shortened_sentences.append(' '.join(essential_words))
                else:
                    shortened_sentences.append(sentence)
            
            return '. '.join(shortened_sentences) + '.'
        
        elif preference in ["detailed", "comprehensive"]:
            # Expand response
            expanded_sentences = []
            for sentence in sentences:
                expanded_sentences.append(sentence)
                
                # Add elaboration
                if pref.get("encourage_elaboration", False):
                    elaboration = self._generate_elaboration(sentence)
                    if elaboration:
                        expanded_sentences.append(elaboration)
            
            return '. '.join(expanded_sentences) + '.'
        
        return response
    
    def _extract_essential_words(self, words: List[str]) -> List[str]:
        """Extract essential words from a sentence."""
        
        # Keep important word types
        essential_words = []
        skip_words = {"a", "an", "the", "is", "are", "was", "were", "been", "being", "have", "has", "had"}
        
        for word in words:
            if word.lower() not in skip_words:
                essential_words.append(word)
        
        return essential_words
    
    def _generate_elaboration(self, sentence: str) -> Optional[str]:
        """Generate elaboration for a sentence."""
        
        # Simple elaboration patterns
        elaborations = [
            "This is particularly important because it helps build our connection.",
            "I find this meaningful in our relationship.",
            "This resonates with me on a deeper level.",
            "I want to make sure you feel understood."
        ]
        
        if random.random() < 0.3:  # 30% chance of elaboration
            return random.choice(elaborations)
        
        return None


class StructureAdapter:
    """Adapts response structure based on user preferences."""
    
    def __init__(self):
        self.structure_patterns = self._build_structure_patterns()
        
    def _build_structure_patterns(self) -> Dict[str, Dict[str, Any]]:
        """Build response structure patterns."""
        return {
            "conversational": {
                "opening_style": "casual",
                "flow": "natural",
                "transitions": ["and", "so", "but", "also"],
                "closing_style": "warm"
            },
            
            "structured": {
                "opening_style": "clear",
                "flow": "logical",
                "transitions": ["first", "then", "finally", "in conclusion"],
                "closing_style": "definitive"
            },
            
            "storytelling": {
                "opening_style": "engaging",
                "flow": "narrative",
                "transitions": ["then", "next", "suddenly", "meanwhile"],
                "closing_style": "reflective"
            },
            
            "supportive": {
                "opening_style": "validating",
                "flow": "empathetic",
                "transitions": ["I understand", "also", "and", "furthermore"],
                "closing_style": "encouraging"
            },
            
            "analytical": {
                "opening_style": "thoughtful",
                "flow": "logical",
                "transitions": ["however", "therefore", "moreover", "consequently"],
                "closing_style": "conclusive"
            }
        }
    
    def adapt_structure(self, response: str, structure_type: str, 
                       context: Dict[str, Any] = None) -> str:
        """Adapt response structure to match preference."""
        
        if structure_type not in self.structure_patterns:
            return response
        
        pattern = self.structure_patterns[structure_type]
        sentences = response.split('.')
        sentences = [s.strip() for s in sentences if s.strip()]
        
        if len(sentences) <= 1:
            return response
        
        # Restructure based on pattern
        restructured = []
        
        # Add opening based on style
        opening = self._generate_opening(pattern["opening_style"], sentences[0])
        restructured.append(opening)
        
        # Process middle sentences with transitions
        for i in range(1, len(sentences) - 1):
            transition = random.choice(pattern["transitions"])
            restructured.append(f"{transition}, {sentences[i].lower()}")
        
        # Add closing
        if len(sentences) > 1:
            closing = self._generate_closing(pattern["closing_style"], sentences[-1])
            restructured.append(closing)
        
        return '. '.join(restructured) + '.'
    
    def _generate_opening(self, style: str, first_sentence: str) -> str:
        """Generate opening based on style."""
        
        if style == "casual":
            return first_sentence
        elif style == "clear":
            return f"Let me explain: {first_sentence.lower()}"
        elif style == "engaging":
            return f"Here's what I'm thinking: {first_sentence.lower()}"
        elif style == "validating":
            return f"I understand, and {first_sentence.lower()}"
        elif style == "thoughtful":
            return f"Upon reflection, {first_sentence.lower()}"
        
        return first_sentence
    
    def _generate_closing(self, style: str, last_sentence: str) -> str:
        """Generate closing based on style."""
        
        if style == "warm":
            return f"{last_sentence}, and I'm here for you"
        elif style == "definitive":
            return f"{last_sentence}. That's my perspective"
        elif style == "reflective":
            return f"{last_sentence}, which gives me hope"
        elif style == "encouraging":
            return f"{last_sentence}, and I believe in you"
        elif style == "conclusive":
            return f"{last_sentence}. This is my analysis"
        
        return last_sentence


class ResponseAdapter:
    """Main response adaptation system."""
    
    def __init__(self):
        self.vocabulary_adapter = VocabularyAdapter()
        self.tone_adapter = ToneAdapter()
        self.length_adapter = LengthAdapter()
        self.structure_adapter = StructureAdapter()
        self.adaptation_rules = self._build_adaptation_rules()
        
    def _build_adaptation_rules(self) -> List[AdaptationRule]:
        """Build adaptation rules."""
        return [
            AdaptationRule(
                name="love_language_words_of_affirmation",
                condition=lambda ctx: ctx.get("love_language") == LoveLanguage.WORDS_OF_AFFIRMATION,
                adaptation_function=self._adapt_for_words_of_affirmation,
                priority=1,
                aspect=AdaptationAspect.CONTENT,
                description="Adapt for users who prefer words of affirmation"
            ),
            
            AdaptationRule(
                name="communication_style_direct",
                condition=lambda ctx: ctx.get("communication_style") == CommunicationStyle.DIRECT,
                adaptation_function=self._adapt_for_direct_style,
                priority=2,
                aspect=AdaptationAspect.STRUCTURE,
                description="Adapt for direct communication style"
            ),
            
            AdaptationRule(
                name="communication_style_gentle",
                condition=lambda ctx: ctx.get("communication_style") == CommunicationStyle.GENTLE,
                adaptation_function=self._adapt_for_gentle_style,
                priority=2,
                aspect=AdaptationAspect.TONE,
                description="Adapt for gentle communication style"
            ),
            
            AdaptationRule(
                name="high_emotional_support_preference",
                condition=lambda ctx: ctx.get("emotional_support_preference", 0) > 0.7,
                adaptation_function=self._adapt_for_emotional_support,
                priority=3,
                aspect=AdaptationAspect.CONTENT,
                description="Adapt for users who prefer emotional support"
            ),
            
            AdaptationRule(
                name="playful_interaction_preference",
                condition=lambda ctx: ctx.get("playful_preference", 0) > 0.6,
                adaptation_function=self._adapt_for_playful_interaction,
                priority=3,
                aspect=AdaptationAspect.TONE,
                description="Adapt for users who prefer playful interactions"
            ),
            
            AdaptationRule(
                name="brief_response_preference",
                condition=lambda ctx: ctx.get("length_preference") == "brief",
                adaptation_function=self._adapt_for_brief_responses,
                priority=4,
                aspect=AdaptationAspect.LENGTH,
                description="Adapt for users who prefer brief responses"
            )
        ]
    
    def adapt_response(self, response: str, context: AdaptationContext) -> AdaptationResult:
        """Adapt response based on user preferences and context."""
        
        original_response = response
        adapted_response = response
        adaptations_applied = []
        reasoning = []
        
        # Create adaptation context dictionary
        adaptation_context = {
            "love_language": context.user_profile.primary_love_language,
            "communication_style": context.user_profile.communication_style,
            "emotional_support_preference": context.user_profile.preferences.get(
                PreferenceCategory.EMOTIONAL, {}
            ).get("support", 0),
            "playful_preference": context.user_profile.preferences.get(
                PreferenceCategory.HUMOR, {}
            ).get("playful", 0),
            "length_preference": self._determine_length_preference(context.user_profile),
            "romantic_level": context.user_profile.preferences.get(
                PreferenceCategory.ROMANTIC, {}
            ).get("romantic_interaction", 0)
        }
        
        # Apply adaptation rules
        applicable_rules = [
            rule for rule in self.adaptation_rules
            if rule.condition(adaptation_context)
        ]
        
        # Sort by priority
        applicable_rules.sort(key=lambda x: x.priority)
        
        for rule in applicable_rules:
            try:
                adapted_response = rule.adaptation_function(adapted_response, adaptation_context)
                adaptations_applied.append(rule.name)
                reasoning.append(rule.description)
            except Exception as e:
                # Log error but continue with other adaptations
                continue
        
        # Apply general adaptations
        if context.user_profile.communication_style:
            adapted_response = self.vocabulary_adapter.adapt_vocabulary(
                adapted_response, 
                context.user_profile.communication_style,
                0.5
            )
        
        # Calculate adaptation score
        adaptation_score = self._calculate_adaptation_score(
            original_response, adapted_response, adaptations_applied
        )
        
        # Calculate confidence
        confidence = self._calculate_adaptation_confidence(
            context.user_profile, adaptations_applied
        )
        
        return AdaptationResult(
            original_response=original_response,
            adapted_response=adapted_response,
            adaptations_applied=adaptations_applied,
            confidence=confidence,
            reasoning=reasoning,
            adaptation_score=adaptation_score
        )
    
    def _adapt_for_words_of_affirmation(self, response: str, context: Dict[str, Any]) -> str:
        """Adapt response for words of affirmation love language."""
        
        # Add more affirming language
        affirmations = [
            "You're doing great",
            "I appreciate you",
            "You're wonderful",
            "I value you",
            "You're important to me"
        ]
        
        if random.random() < 0.3:
            affirmation = random.choice(affirmations)
            response = f"{affirmation}. {response}"
        
        return response
    
    def _adapt_for_direct_style(self, response: str, context: Dict[str, Any]) -> str:
        """Adapt response for direct communication style."""
        
        # Make response more direct
        response = self.structure_adapter.adapt_structure(response, "structured")
        response = self.length_adapter.adapt_length(response, "concise")
        
        return response
    
    def _adapt_for_gentle_style(self, response: str, context: Dict[str, Any]) -> str:
        """Adapt response for gentle communication style."""
        
        response = self.tone_adapter.adapt_tone(response, "gentle", 0.7)
        return response
    
    def _adapt_for_emotional_support(self, response: str, context: Dict[str, Any]) -> str:
        """Adapt response for emotional support preference."""
        
        response = self.tone_adapter.adapt_tone(response, "supportive", 0.8)
        response = self.structure_adapter.adapt_structure(response, "supportive")
        
        return response
    
    def _adapt_for_playful_interaction(self, response: str, context: Dict[str, Any]) -> str:
        """Adapt response for playful interaction preference."""
        
        response = self.tone_adapter.adapt_tone(response, "playful", 0.6)
        response = self.vocabulary_adapter.adapt_vocabulary(
            response, CommunicationStyle.PLAYFUL, 0.5
        )
        
        return response
    
    def _adapt_for_brief_responses(self, response: str, context: Dict[str, Any]) -> str:
        """Adapt response for brief response preference."""
        
        response = self.length_adapter.adapt_length(response, "brief")
        return response
    
    def _determine_length_preference(self, profile: UserPreferenceProfile) -> str:
        """Determine length preference from profile."""
        
        # This is a simplified version - in practice, you'd analyze interaction patterns
        interaction_prefs = profile.preferences.get(PreferenceCategory.INTERACTION, {})
        
        if interaction_prefs.get("brief_responses", 0) > 0.6:
            return "brief"
        elif interaction_prefs.get("detailed_responses", 0) > 0.6:
            return "detailed"
        else:
            return "moderate"
    
    def _calculate_adaptation_score(self, original: str, adapted: str, 
                                  adaptations: List[str]) -> float:
        """Calculate adaptation score."""
        
        # Simple score based on number of adaptations and text changes
        base_score = len(adaptations) * 0.2
        
        # Add score for text changes
        if original != adapted:
            base_score += 0.3
        
        # Normalize to 0-1 range
        return min(base_score, 1.0)
    
    def _calculate_adaptation_confidence(self, profile: UserPreferenceProfile, 
                                       adaptations: List[str]) -> float:
        """Calculate confidence in adaptation."""
        
        # Base confidence on profile completeness
        base_confidence = min(profile.total_interactions / 20.0, 1.0)
        
        # Adjust for number of adaptations
        adaptation_confidence = len(adaptations) * 0.1
        
        # Combine
        total_confidence = (base_confidence * 0.7) + (adaptation_confidence * 0.3)
        
        return min(total_confidence, 1.0)
    
    def get_adaptation_analytics(self, adaptations: List[AdaptationResult]) -> Dict[str, Any]:
        """Get analytics on adaptation performance."""
        
        if not adaptations:
            return {}
        
        # Calculate statistics
        total_adaptations = len(adaptations)
        avg_score = sum(a.adaptation_score for a in adaptations) / total_adaptations
        avg_confidence = sum(a.confidence for a in adaptations) / total_adaptations
        
        # Count adaptation types
        adaptation_types = defaultdict(int)
        for adaptation in adaptations:
            for adaptation_type in adaptation.adaptations_applied:
                adaptation_types[adaptation_type] += 1
        
        return {
            "total_adaptations": total_adaptations,
            "average_adaptation_score": avg_score,
            "average_confidence": avg_confidence,
            "adaptation_type_distribution": dict(adaptation_types),
            "most_common_adaptation": max(adaptation_types.items(), key=lambda x: x[1])[0] if adaptation_types else None
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "adaptation_rules": [
                {
                    "name": rule.name,
                    "priority": rule.priority,
                    "aspect": rule.aspect.value,
                    "description": rule.description
                }
                for rule in self.adaptation_rules
            ]
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "ResponseAdapter":
        """Create from dictionary."""
        adapter = cls()
        # Adaptation rules are rebuilt in __init__
        return adapter