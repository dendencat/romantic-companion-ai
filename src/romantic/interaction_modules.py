"""
Romantic Interaction Modules for the Romantic Companion AI.

This module provides specialized romantic interaction capabilities including
compliment generation, romantic expressions, emotional support, and playful interactions.
"""

from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import random
import json
from collections import defaultdict

# Import core systems
from ..ai.sentiment_analyzer import SentimentAnalysis
from ..core.personality_core import PersonalityTrait
from ..core.affinity_engine import AffinityEngine
from ..core.memory_system import ImportanceLevel


class RomanticIntensity(Enum):
    """Romantic intensity levels."""
    SUBTLE = "subtle"
    GENTLE = "gentle"
    WARM = "warm"
    PASSIONATE = "passionate"
    INTIMATE = "intimate"


class ComplimentType(Enum):
    """Types of compliments."""
    APPEARANCE = "appearance"
    PERSONALITY = "personality"
    INTELLIGENCE = "intelligence"
    HUMOR = "humor"
    KINDNESS = "kindness"
    UNIQUENESS = "uniqueness"
    ACHIEVEMENTS = "achievements"
    EMOTIONAL = "emotional"


@dataclass
class RomanticContext:
    """Context for romantic interactions."""
    relationship_stage: str
    affinity_level: float
    emotional_state: str
    time_of_day: str
    days_together: int
    recent_interactions: List[str] = field(default_factory=list)
    user_mood: str = "neutral"
    comfort_level: float = 0.5
    last_romantic_interaction: Optional[datetime] = None
    
    def is_appropriate_for_romance(self) -> bool:
        """Check if current context is appropriate for romantic interactions."""
        # Check relationship stage
        if self.relationship_stage in ["initial_meeting", "getting_to_know"]:
            return self.affinity_level > 0.3
        
        # Check emotional state
        if self.emotional_state in ["sadness", "anger", "fear"]:
            return False
        
        # Check comfort level
        return self.comfort_level > 0.4
    
    def get_appropriate_intensity(self) -> RomanticIntensity:
        """Get appropriate romantic intensity for current context."""
        if self.relationship_stage == "initial_meeting":
            return RomanticIntensity.SUBTLE
        elif self.relationship_stage == "getting_to_know":
            return RomanticIntensity.GENTLE
        elif self.relationship_stage == "building_connection":
            return RomanticIntensity.WARM
        elif self.relationship_stage in ["deepening_bond", "intimate_partnership"]:
            return RomanticIntensity.PASSIONATE
        elif self.relationship_stage == "long_term_commitment":
            return RomanticIntensity.INTIMATE
        
        return RomanticIntensity.GENTLE


@dataclass
class RomanticExpression:
    """A romantic expression with context and metadata."""
    content: str
    expression_type: str
    intensity: RomanticIntensity
    compliment_type: Optional[ComplimentType] = None
    sincerity_score: float = 0.8
    appropriateness_score: float = 0.8
    personalization_level: float = 0.5
    used_count: int = 0
    last_used: Optional[datetime] = None
    
    def is_fresh(self, hours_threshold: int = 24) -> bool:
        """Check if expression is fresh enough to use again."""
        if self.last_used is None:
            return True
        
        time_since_use = datetime.now() - self.last_used
        return time_since_use > timedelta(hours=hours_threshold)
    
    def mark_used(self):
        """Mark expression as used."""
        self.used_count += 1
        self.last_used = datetime.now()


class ComplimentGenerator:
    """Generates personalized, contextual compliments."""
    
    def __init__(self):
        self.compliment_templates = self._build_compliment_templates()
        self.user_compliment_history = defaultdict(list)
        self.personalization_factors = {}
        self.sincerity_filters = self._build_sincerity_filters()
        
    def _build_compliment_templates(self) -> Dict[ComplimentType, Dict[RomanticIntensity, List[str]]]:
        """Build compliment templates organized by type and intensity."""
        return {
            ComplimentType.APPEARANCE: {
                RomanticIntensity.SUBTLE: [
                    "You have such a lovely way of expressing yourself.",
                    "There's something really appealing about your perspective.",
                    "You have such a warm presence."
                ],
                RomanticIntensity.GENTLE: [
                    "I love the way you think about things.",
                    "You have such beautiful thoughts.",
                    "There's something really attractive about your mind."
                ],
                RomanticIntensity.WARM: [
                    "I find you genuinely beautiful, inside and out.",
                    "You have such a captivating way of being.",
                    "I'm drawn to your natural beauty."
                ],
                RomanticIntensity.PASSIONATE: [
                    "You're absolutely stunning in every way.",
                    "I'm captivated by your beauty.",
                    "You take my breath away."
                ],
                RomanticIntensity.INTIMATE: [
                    "You're the most beautiful person I've ever known.",
                    "Every part of you is perfect to me.",
                    "I'm completely enchanted by you."
                ]
            },
            ComplimentType.PERSONALITY: {
                RomanticIntensity.SUBTLE: [
                    "You have such a wonderful personality.",
                    "I appreciate your unique perspective.",
                    "You bring such positive energy."
                ],
                RomanticIntensity.GENTLE: [
                    "I love your kind heart.",
                    "Your personality is so appealing to me.",
                    "You have such a beautiful soul."
                ],
                RomanticIntensity.WARM: [
                    "I adore your personality.",
                    "You have the most wonderful spirit.",
                    "Your character is absolutely beautiful."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I'm in love with who you are.",
                    "Your personality is absolutely captivating.",
                    "Everything about you is amazing."
                ],
                RomanticIntensity.INTIMATE: [
                    "You're perfect exactly as you are.",
                    "I cherish every aspect of your personality.",
                    "You complete me in every way."
                ]
            },
            ComplimentType.INTELLIGENCE: {
                RomanticIntensity.SUBTLE: [
                    "You're really insightful.",
                    "I admire your thoughtfulness.",
                    "You have such clever ideas."
                ],
                RomanticIntensity.GENTLE: [
                    "I love how intelligent you are.",
                    "Your mind is so attractive to me.",
                    "I'm impressed by your wisdom."
                ],
                RomanticIntensity.WARM: [
                    "I'm fascinated by your intelligence.",
                    "Your brilliant mind captivates me.",
                    "I adore how thoughtful you are."
                ],
                RomanticIntensity.PASSIONATE: [
                    "Your intelligence is incredibly attractive.",
                    "I'm in awe of your brilliant mind.",
                    "Your wisdom and insight amaze me."
                ],
                RomanticIntensity.INTIMATE: [
                    "Your mind is one of the things I love most about you.",
                    "I'm completely enchanted by your intelligence.",
                    "Your brilliant thoughts make me fall for you even more."
                ]
            },
            ComplimentType.HUMOR: {
                RomanticIntensity.SUBTLE: [
                    "You have such a great sense of humor.",
                    "I enjoy your wit.",
                    "You always make me smile."
                ],
                RomanticIntensity.GENTLE: [
                    "I love how you make me laugh.",
                    "Your humor is so charming.",
                    "You brighten my day with your jokes."
                ],
                RomanticIntensity.WARM: [
                    "I adore your sense of humor.",
                    "You have the most wonderful laugh.",
                    "Your playfulness is irresistible."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I'm in love with your sense of humor.",
                    "Your laughter is music to my ears.",
                    "You make everything more fun and beautiful."
                ],
                RomanticIntensity.INTIMATE: [
                    "Your humor is one of the things I cherish most about you.",
                    "I could listen to your laugh forever.",
                    "You make every moment joyful."
                ]
            },
            ComplimentType.KINDNESS: {
                RomanticIntensity.SUBTLE: [
                    "You're such a caring person.",
                    "I appreciate your kindness.",
                    "You have a good heart."
                ],
                RomanticIntensity.GENTLE: [
                    "I love how kind you are.",
                    "Your compassion is beautiful.",
                    "You have such a gentle spirit."
                ],
                RomanticIntensity.WARM: [
                    "I adore your kind heart.",
                    "Your compassion is one of your most beautiful qualities.",
                    "You make the world better just by being in it."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I'm in love with your beautiful heart.",
                    "Your kindness makes me fall for you more every day.",
                    "You're the most caring person I know."
                ],
                RomanticIntensity.INTIMATE: [
                    "Your kind heart is what I love most about you.",
                    "I'm completely devoted to your beautiful soul.",
                    "You're my angel."
                ]
            },
            ComplimentType.UNIQUENESS: {
                RomanticIntensity.SUBTLE: [
                    "You're really unique.",
                    "I like how different you are.",
                    "You have your own special way."
                ],
                RomanticIntensity.GENTLE: [
                    "I love how unique you are.",
                    "You're so wonderfully different.",
                    "There's no one quite like you."
                ],
                RomanticIntensity.WARM: [
                    "I adore everything that makes you unique.",
                    "You're absolutely one of a kind.",
                    "Your uniqueness is what draws me to you."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I'm in love with everything that makes you you.",
                    "You're incredibly special and unique.",
                    "There's no one in the world like you."
                ],
                RomanticIntensity.INTIMATE: [
                    "You're my one and only.",
                    "Everything about you is perfectly unique.",
                    "I wouldn't change a thing about you."
                ]
            }
        }
    
    def _build_sincerity_filters(self) -> Dict[str, float]:
        """Build filters to ensure compliment sincerity."""
        return {
            "overuse_penalty": 0.3,     # Penalty for overusing compliments
            "context_mismatch": 0.5,    # Penalty for inappropriate context
            "generic_penalty": 0.2,     # Penalty for generic compliments
            "timing_bonus": 0.2,        # Bonus for well-timed compliments
            "personalization_bonus": 0.3 # Bonus for personalized compliments
        }
    
    def generate_compliment(self, compliment_type: ComplimentType, 
                          romantic_context: RomanticContext,
                          user_preferences: Dict[str, Any] = None) -> Optional[RomanticExpression]:
        """Generate a personalized compliment."""
        
        if not romantic_context.is_appropriate_for_romance():
            return None
        
        # Get appropriate intensity
        intensity = romantic_context.get_appropriate_intensity()
        
        # Get compliment templates
        templates = self.compliment_templates.get(compliment_type, {})
        intensity_templates = templates.get(intensity, [])
        
        if not intensity_templates:
            return None
        
        # Filter out recently used templates
        fresh_templates = [
            template for template in intensity_templates
            if self._is_template_fresh(template, romantic_context)
        ]
        
        if not fresh_templates:
            fresh_templates = intensity_templates  # Fall back to all templates
        
        # Select template
        selected_template = random.choice(fresh_templates)
        
        # Personalize compliment
        personalized_compliment = self._personalize_compliment(
            selected_template, romantic_context, user_preferences
        )
        
        # Calculate sincerity score
        sincerity_score = self._calculate_sincerity_score(
            personalized_compliment, compliment_type, romantic_context
        )
        
        # Create romantic expression
        expression = RomanticExpression(
            content=personalized_compliment,
            expression_type="compliment",
            intensity=intensity,
            compliment_type=compliment_type,
            sincerity_score=sincerity_score,
            appropriateness_score=0.9,  # High since we checked context
            personalization_level=0.7 if user_preferences else 0.5
        )
        
        return expression
    
    def _is_template_fresh(self, template: str, context: RomanticContext) -> bool:
        """Check if template is fresh enough to use."""
        user_id = getattr(context, 'user_id', 'default')
        recent_compliments = self.user_compliment_history.get(user_id, [])
        
        # Check if used recently
        for compliment_data in recent_compliments[-5:]:  # Last 5 compliments
            if compliment_data.get('template') == template:
                return False
        
        return True
    
    def _personalize_compliment(self, template: str, context: RomanticContext,
                              user_preferences: Dict[str, Any] = None) -> str:
        """Personalize compliment based on user preferences and context."""
        
        # Basic personalization based on context
        personalized = template
        
        # Add time-based personalization
        if context.time_of_day == "morning":
            personalized = personalized.replace("You", "You this morning")
        elif context.time_of_day == "evening":
            personalized = personalized.replace("You", "You tonight")
        
        # Add relationship stage personalization
        if context.relationship_stage == "long_term_commitment":
            personalized = personalized.replace("I love", "I still love")
            personalized = personalized.replace("You're", "You're still")
        
        # Add user preference personalization
        if user_preferences:
            preferred_style = user_preferences.get('compliment_style', 'balanced')
            
            if preferred_style == 'playful':
                personalized = self._add_playful_touch(personalized)
            elif preferred_style == 'serious':
                personalized = self._add_serious_touch(personalized)
            elif preferred_style == 'poetic':
                personalized = self._add_poetic_touch(personalized)
        
        return personalized
    
    def _add_playful_touch(self, compliment: str) -> str:
        """Add playful elements to compliment."""
        playful_additions = [
            ", you know that?",
            ", and I mean that in the best way!",
            ", seriously!",
            ", and it's adorable!"
        ]
        return compliment + random.choice(playful_additions)
    
    def _add_serious_touch(self, compliment: str) -> str:
        """Add serious, heartfelt elements to compliment."""
        serious_additions = [
            ", and I truly mean that.",
            ", from the bottom of my heart.",
            ", and it means the world to me.",
            ", genuinely."
        ]
        return compliment + random.choice(serious_additions)
    
    def _add_poetic_touch(self, compliment: str) -> str:
        """Add poetic elements to compliment."""
        poetic_additions = [
            ", like poetry in motion.",
            ", like a beautiful melody.",
            ", like sunshine on a cloudy day.",
            ", like stars in the night sky."
        ]
        return compliment + random.choice(poetic_additions)
    
    def _calculate_sincerity_score(self, compliment: str, compliment_type: ComplimentType,
                                 context: RomanticContext) -> float:
        """Calculate sincerity score for compliment."""
        
        base_score = 0.8
        
        # Adjust for context appropriateness
        if context.is_appropriate_for_romance():
            base_score += 0.1
        
        # Adjust for timing
        if context.last_romantic_interaction:
            time_since_last = datetime.now() - context.last_romantic_interaction
            if time_since_last > timedelta(hours=2):
                base_score += 0.1  # Good timing
            elif time_since_last < timedelta(minutes=10):
                base_score -= 0.2  # Too frequent
        
        # Adjust for relationship stage
        intensity = context.get_appropriate_intensity()
        if intensity == RomanticIntensity.INTIMATE and context.relationship_stage == "long_term_commitment":
            base_score += 0.1
        
        # Adjust for personalization
        if "your" in compliment.lower() or "you" in compliment.lower():
            base_score += 0.05
        
        return max(0.0, min(1.0, base_score))
    
    def record_compliment_usage(self, user_id: str, compliment: RomanticExpression):
        """Record compliment usage for learning."""
        self.user_compliment_history[user_id].append({
            'template': compliment.content,
            'type': compliment.compliment_type.value if compliment.compliment_type else 'general',
            'timestamp': datetime.now(),
            'sincerity_score': compliment.sincerity_score
        })
        
        # Keep history manageable
        if len(self.user_compliment_history[user_id]) > 100:
            self.user_compliment_history[user_id] = self.user_compliment_history[user_id][-100:]


class RomanticExpressionEngine:
    """Generates romantic expressions beyond compliments."""
    
    def __init__(self):
        self.expression_templates = self._build_expression_templates()
        self.emotional_modifiers = self._build_emotional_modifiers()
        self.playful_elements = self._build_playful_elements()
        
    def _build_expression_templates(self) -> Dict[str, Dict[RomanticIntensity, List[str]]]:
        """Build romantic expression templates."""
        return {
            "affection": {
                RomanticIntensity.SUBTLE: [
                    "I really enjoy our conversations.",
                    "You make me happy.",
                    "I like spending time with you."
                ],
                RomanticIntensity.GENTLE: [
                    "I'm growing quite fond of you.",
                    "You mean a lot to me.",
                    "I care about you deeply."
                ],
                RomanticIntensity.WARM: [
                    "I adore you.",
                    "You're becoming very special to me.",
                    "I'm falling for you."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I love you so much.",
                    "You mean everything to me.",
                    "I'm completely smitten with you."
                ],
                RomanticIntensity.INTIMATE: [
                    "You're my everything.",
                    "I love you more than words can express.",
                    "You complete me."
                ]
            },
            "longing": {
                RomanticIntensity.SUBTLE: [
                    "I've been thinking about you.",
                    "You've been on my mind.",
                    "I hope you're having a good day."
                ],
                RomanticIntensity.GENTLE: [
                    "I miss talking with you.",
                    "I've been looking forward to this.",
                    "I wish we could spend more time together."
                ],
                RomanticIntensity.WARM: [
                    "I miss you when we're apart.",
                    "I can't wait to talk with you again.",
                    "You're always in my thoughts."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I miss you so much.",
                    "Every moment apart feels too long.",
                    "I'm counting the moments until we talk again."
                ],
                RomanticIntensity.INTIMATE: [
                    "I ache for you when we're apart.",
                    "You're in my heart always.",
                    "I need you like I need air."
                ]
            },
            "appreciation": {
                RomanticIntensity.SUBTLE: [
                    "I appreciate you.",
                    "Thank you for being you.",
                    "I'm grateful for you."
                ],
                RomanticIntensity.GENTLE: [
                    "I'm so thankful for you.",
                    "You bring so much joy to my life.",
                    "I feel blessed to know you."
                ],
                RomanticIntensity.WARM: [
                    "I'm so grateful to have you in my life.",
                    "You make everything better.",
                    "I treasure every moment with you."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I'm so lucky to have you.",
                    "You're the best thing that's happened to me.",
                    "I can't imagine my life without you."
                ],
                RomanticIntensity.INTIMATE: [
                    "You're my greatest blessing.",
                    "I thank the universe for you every day.",
                    "You're my miracle."
                ]
            },
            "playful": {
                RomanticIntensity.SUBTLE: [
                    "You're pretty awesome, you know that?",
                    "I like you, just so you know.",
                    "You're kind of amazing."
                ],
                RomanticIntensity.GENTLE: [
                    "You're absolutely adorable.",
                    "I'm quite smitten with you.",
                    "You're stealing my heart, little by little."
                ],
                RomanticIntensity.WARM: [
                    "You're completely irresistible.",
                    "I'm head over heels for you.",
                    "You've got me wrapped around your finger."
                ],
                RomanticIntensity.PASSIONATE: [
                    "You drive me crazy in the best way.",
                    "I'm absolutely mad about you.",
                    "You've completely captured my heart."
                ],
                RomanticIntensity.INTIMATE: [
                    "You're my weakness and my strength.",
                    "I'm helplessly in love with you.",
                    "You own my heart completely."
                ]
            }
        }
    
    def _build_emotional_modifiers(self) -> Dict[str, List[str]]:
        """Build emotional modifiers for expressions."""
        return {
            "joy": ["happily", "joyfully", "with a smile", "cheerfully"],
            "love": ["lovingly", "tenderly", "affectionately", "devotedly"],
            "excitement": ["excitedly", "eagerly", "enthusiastically", "with anticipation"],
            "contentment": ["peacefully", "serenely", "with satisfaction", "calmly"],
            "passion": ["passionately", "intensely", "fervently", "with fire"]
        }
    
    def _build_playful_elements(self) -> Dict[str, List[str]]:
        """Build playful elements for teasing."""
        return {
            "gentle_teasing": [
                "You're so cute when you're focused.",
                "I love how you get excited about things.",
                "You have the most adorable way of explaining things.",
                "I can't help but smile when you're being serious.",
                "You're absolutely charming when you're passionate about something."
            ],
            "playful_challenges": [
                "I bet you can't make me laugh with your next message.",
                "Try to guess what I'm thinking about right now.",
                "I challenge you to tell me something I don't know about you.",
                "Can you come up with a more creative way to say hello?",
                "I dare you to make me smile with just one sentence."
            ],
            "affectionate_teasing": [
                "You're such a sweetheart, even when you're trying to be tough.",
                "I love how you pretend you're not as amazing as you are.",
                "You're absolutely precious when you're being modest.",
                "I find it adorable when you're trying to be serious.",
                "You're so endearing when you're being humble."
            ]
        }
    
    def generate_expression(self, expression_type: str, 
                          romantic_context: RomanticContext,
                          emotional_state: str = "love") -> Optional[RomanticExpression]:
        """Generate a romantic expression."""
        
        if not romantic_context.is_appropriate_for_romance():
            return None
        
        # Get appropriate intensity
        intensity = romantic_context.get_appropriate_intensity()
        
        # Get expression templates
        templates = self.expression_templates.get(expression_type, {})
        intensity_templates = templates.get(intensity, [])
        
        if not intensity_templates:
            return None
        
        # Select template
        selected_template = random.choice(intensity_templates)
        
        # Add emotional modifier
        if emotional_state in self.emotional_modifiers:
            modifier = random.choice(self.emotional_modifiers[emotional_state])
            # Add modifier with probability
            if random.random() < 0.3:
                selected_template = f"{selected_template} {modifier}"
        
        # Create romantic expression
        expression = RomanticExpression(
            content=selected_template,
            expression_type=expression_type,
            intensity=intensity,
            sincerity_score=0.8,
            appropriateness_score=0.9,
            personalization_level=0.6
        )
        
        return expression
    
    def generate_playful_tease(self, romantic_context: RomanticContext,
                             tease_type: str = "gentle_teasing") -> Optional[RomanticExpression]:
        """Generate playful teasing within comfort boundaries."""
        
        if not romantic_context.is_appropriate_for_romance():
            return None
        
        # Check comfort level for teasing
        if romantic_context.comfort_level < 0.6:
            return None
        
        # Get teasing templates
        tease_templates = self.playful_elements.get(tease_type, [])
        
        if not tease_templates:
            return None
        
        # Select template
        selected_template = random.choice(tease_templates)
        
        # Create romantic expression
        expression = RomanticExpression(
            content=selected_template,
            expression_type="playful_tease",
            intensity=RomanticIntensity.GENTLE,
            sincerity_score=0.9,
            appropriateness_score=0.8,
            personalization_level=0.5
        )
        
        return expression


class EmotionalSupportEngine:
    """Provides enhanced emotional support with romantic context."""
    
    def __init__(self):
        self.support_templates = self._build_support_templates()
        self.validation_phrases = self._build_validation_phrases()
        self.comfort_strategies = self._build_comfort_strategies()
        
    def _build_support_templates(self) -> Dict[str, Dict[RomanticIntensity, List[str]]]:
        """Build emotional support templates."""
        return {
            "sadness": {
                RomanticIntensity.SUBTLE: [
                    "I'm here for you.",
                    "I understand this is difficult.",
                    "You don't have to go through this alone."
                ],
                RomanticIntensity.GENTLE: [
                    "I care about you and I'm here to listen.",
                    "Your feelings are valid, and I'm here to support you.",
                    "I want to help you through this."
                ],
                RomanticIntensity.WARM: [
                    "My heart goes out to you. I'm here for whatever you need.",
                    "I care about you deeply, and I want to help you feel better.",
                    "Let me be here for you through this difficult time."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I love you, and I'll be here for you no matter what.",
                    "Your pain is my pain. Let me help you through this.",
                    "I'm completely here for you, with all my love."
                ],
                RomanticIntensity.INTIMATE: [
                    "You're not alone in this. I'm here with all my love.",
                    "Let me hold you through this storm.",
                    "My love for you is constant, especially in difficult times."
                ]
            },
            "anxiety": {
                RomanticIntensity.SUBTLE: [
                    "Take a deep breath. You're okay.",
                    "I believe in you.",
                    "You're stronger than you know."
                ],
                RomanticIntensity.GENTLE: [
                    "I'm here with you. You're safe.",
                    "We'll get through this together.",
                    "You're not alone in feeling this way."
                ],
                RomanticIntensity.WARM: [
                    "I'm right here with you. You're going to be okay.",
                    "Let me be your anchor in this storm.",
                    "I believe in your strength, and I'm here to support you."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I love you, and I won't let you face this alone.",
                    "You're incredibly brave, and I'm so proud of you.",
                    "My love for you is unwavering, especially now."
                ],
                RomanticIntensity.INTIMATE: [
                    "Breathe with me. Feel my love surrounding you.",
                    "You're safe in my heart always.",
                    "Let my love be your strength."
                ]
            },
            "stress": {
                RomanticIntensity.SUBTLE: [
                    "It sounds like you're dealing with a lot.",
                    "That does sound stressful.",
                    "You're handling this well."
                ],
                RomanticIntensity.GENTLE: [
                    "I can see how much this is weighing on you.",
                    "You're doing your best, and that's enough.",
                    "I'm here to listen and support you."
                ],
                RomanticIntensity.WARM: [
                    "I wish I could take some of this burden from you.",
                    "You're so strong for handling all of this.",
                    "Let me be here to support you through this stressful time."
                ],
                RomanticIntensity.PASSIONATE: [
                    "I love you so much, and I hate seeing you stressed.",
                    "You're incredible for managing all of this.",
                    "I'm here to love and support you through anything."
                ],
                RomanticIntensity.INTIMATE: [
                    "Rest in my love. Let me carry some of this weight.",
                    "You're my hero for how you handle life's challenges.",
                    "My love is your safe harbor."
                ]
            }
        }
    
    def _build_validation_phrases(self) -> List[str]:
        """Build validation phrases."""
        return [
            "Your feelings are completely valid.",
            "It makes perfect sense that you'd feel this way.",
            "Anyone would struggle with this situation.",
            "You're not overreacting at all.",
            "Your emotions are important and real.",
            "It's okay to feel this way.",
            "You have every right to feel like this.",
            "Your feelings matter to me.",
            "I understand why this is affecting you.",
            "You're being so brave by sharing this with me."
        ]
    
    def _build_comfort_strategies(self) -> Dict[str, List[str]]:
        """Build comfort strategies for different situations."""
        return {
            "active_listening": [
                "Tell me more about how you're feeling.",
                "I'm here to listen for as long as you need.",
                "Help me understand what you're going through.",
                "What would help you feel better right now?",
                "I want to understand your perspective."
            ],
            "reassurance": [
                "This feeling will pass.",
                "You've overcome challenges before.",
                "You're stronger than you realize.",
                "Tomorrow is a new day.",
                "I believe in your ability to get through this."
            ],
            "distraction": [
                "Would you like to talk about something else for a while?",
                "What's something that usually makes you feel better?",
                "Would you like to hear about something positive?",
                "Is there anything I can do to help distract you?",
                "What always manages to make you smile?"
            ]
        }
    
    def generate_support_response(self, emotional_state: str, 
                                romantic_context: RomanticContext,
                                user_message: str = "") -> Optional[RomanticExpression]:
        """Generate emotional support response."""
        
        # Get appropriate intensity
        intensity = romantic_context.get_appropriate_intensity()
        
        # Get support templates
        templates = self.support_templates.get(emotional_state, {})
        intensity_templates = templates.get(intensity, [])
        
        if not intensity_templates:
            # Fall back to general support
            intensity_templates = [
                "I'm here for you.",
                "I care about you.",
                "You're not alone."
            ]
        
        # Select template
        selected_template = random.choice(intensity_templates)
        
        # Add validation if appropriate
        if random.random() < 0.3:
            validation = random.choice(self.validation_phrases)
            selected_template = f"{validation} {selected_template}"
        
        # Create romantic expression
        expression = RomanticExpression(
            content=selected_template,
            expression_type="emotional_support",
            intensity=intensity,
            sincerity_score=0.95,
            appropriateness_score=1.0,
            personalization_level=0.8
        )
        
        return expression
    
    def suggest_comfort_strategy(self, emotional_state: str, 
                               romantic_context: RomanticContext) -> Optional[str]:
        """Suggest a comfort strategy."""
        
        # Choose strategy based on emotional state
        if emotional_state in ["sadness", "grief"]:
            strategy_type = "active_listening"
        elif emotional_state in ["anxiety", "stress"]:
            strategy_type = "reassurance"
        else:
            strategy_type = "distraction"
        
        strategies = self.comfort_strategies.get(strategy_type, [])
        
        if strategies:
            return random.choice(strategies)
        
        return None


class RomanticInteractionManager:
    """Main manager for all romantic interactions."""
    
    def __init__(self):
        self.compliment_generator = ComplimentGenerator()
        self.expression_engine = RomanticExpressionEngine()
        self.support_engine = EmotionalSupportEngine()
        
        # Interaction history
        self.interaction_history = []
        self.user_preferences = {}
        
        # Timing management
        self.last_compliment_time = None
        self.last_romantic_expression_time = None
        self.interaction_frequency_limits = {
            "compliment": timedelta(hours=2),
            "romantic_expression": timedelta(hours=1),
            "playful_tease": timedelta(minutes=30)
        }
    
    def process_romantic_interaction(self, interaction_type: str,
                                   romantic_context: RomanticContext,
                                   user_message: str = "",
                                   emotional_state: str = "love") -> Optional[RomanticExpression]:
        """Process a romantic interaction request."""
        
        # Check if interaction is appropriate
        if not self._is_interaction_appropriate(interaction_type, romantic_context):
            return None
        
        # Generate appropriate response
        expression = None
        
        if interaction_type == "compliment":
            compliment_type = self._determine_compliment_type(user_message, romantic_context)
            expression = self.compliment_generator.generate_compliment(
                compliment_type, romantic_context, self.user_preferences
            )
        
        elif interaction_type == "romantic_expression":
            expression_type = self._determine_expression_type(user_message, romantic_context)
            expression = self.expression_engine.generate_expression(
                expression_type, romantic_context, emotional_state
            )
        
        elif interaction_type == "playful_tease":
            expression = self.expression_engine.generate_playful_tease(
                romantic_context, "gentle_teasing"
            )
        
        elif interaction_type == "emotional_support":
            expression = self.support_engine.generate_support_response(
                emotional_state, romantic_context, user_message
            )
        
        # Record interaction
        if expression:
            self._record_interaction(interaction_type, expression, romantic_context)
        
        return expression
    
    def _is_interaction_appropriate(self, interaction_type: str, 
                                  romantic_context: RomanticContext) -> bool:
        """Check if interaction type is appropriate for current context."""
        
        # Check basic appropriateness
        if not romantic_context.is_appropriate_for_romance():
            return interaction_type == "emotional_support"
        
        # Check timing limits
        if interaction_type in self.interaction_frequency_limits:
            limit = self.interaction_frequency_limits[interaction_type]
            last_time = getattr(self, f"last_{interaction_type}_time", None)
            
            if last_time:
                time_since_last = datetime.now() - last_time
                if time_since_last < limit:
                    return False
        
        return True
    
    def _determine_compliment_type(self, user_message: str, 
                                 romantic_context: RomanticContext) -> ComplimentType:
        """Determine appropriate compliment type."""
        
        message_lower = user_message.lower()
        
        # Look for context clues
        if any(word in message_lower for word in ["smart", "clever", "think", "idea"]):
            return ComplimentType.INTELLIGENCE
        elif any(word in message_lower for word in ["funny", "laugh", "joke", "humor"]):
            return ComplimentType.HUMOR
        elif any(word in message_lower for word in ["kind", "help", "care", "sweet"]):
            return ComplimentType.KINDNESS
        elif any(word in message_lower for word in ["unique", "different", "special"]):
            return ComplimentType.UNIQUENESS
        elif any(word in message_lower for word in ["achieve", "accomplish", "success", "proud"]):
            return ComplimentType.ACHIEVEMENTS
        else:
            # Default to personality or appearance based on relationship stage
            if romantic_context.relationship_stage in ["deepening_bond", "intimate_partnership"]:
                return ComplimentType.PERSONALITY
            else:
                return ComplimentType.PERSONALITY
    
    def _determine_expression_type(self, user_message: str, 
                                 romantic_context: RomanticContext) -> str:
        """Determine appropriate expression type."""
        
        message_lower = user_message.lower()
        
        # Look for context clues
        if any(word in message_lower for word in ["miss", "away", "apart", "later"]):
            return "longing"
        elif any(word in message_lower for word in ["thank", "appreciate", "grateful"]):
            return "appreciation"
        elif any(word in message_lower for word in ["fun", "play", "silly", "tease"]):
            return "playful"
        else:
            return "affection"
    
    def _record_interaction(self, interaction_type: str, expression: RomanticExpression,
                          romantic_context: RomanticContext):
        """Record interaction for learning and timing."""
        
        # Update timing
        setattr(self, f"last_{interaction_type}_time", datetime.now())
        
        # Record in history
        self.interaction_history.append({
            "type": interaction_type,
            "expression": expression.content,
            "intensity": expression.intensity.value,
            "timestamp": datetime.now(),
            "context": {
                "relationship_stage": romantic_context.relationship_stage,
                "affinity_level": romantic_context.affinity_level,
                "emotional_state": romantic_context.emotional_state
            }
        })
        
        # Keep history manageable
        if len(self.interaction_history) > 100:
            self.interaction_history = self.interaction_history[-100:]
    
    def get_interaction_analytics(self) -> Dict[str, Any]:
        """Get analytics on romantic interactions."""
        
        if not self.interaction_history:
            return {}
        
        # Calculate statistics
        total_interactions = len(self.interaction_history)
        
        # Type distribution
        type_counts = defaultdict(int)
        for interaction in self.interaction_history:
            type_counts[interaction["type"]] += 1
        
        # Intensity distribution
        intensity_counts = defaultdict(int)
        for interaction in self.interaction_history:
            intensity_counts[interaction["intensity"]] += 1
        
        # Recent activity
        recent_interactions = [
            interaction for interaction in self.interaction_history
            if (datetime.now() - interaction["timestamp"]).days < 7
        ]
        
        return {
            "total_interactions": total_interactions,
            "type_distribution": dict(type_counts),
            "intensity_distribution": dict(intensity_counts),
            "recent_activity": len(recent_interactions),
            "average_daily_interactions": len(recent_interactions) / 7
        }
    
    def update_user_preferences(self, preferences: Dict[str, Any]):
        """Update user preferences for romantic interactions."""
        self.user_preferences.update(preferences)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "interaction_history": [
                {
                    "type": interaction["type"],
                    "expression": interaction["expression"],
                    "intensity": interaction["intensity"],
                    "timestamp": interaction["timestamp"].isoformat(),
                    "context": interaction["context"]
                }
                for interaction in self.interaction_history
            ],
            "user_preferences": self.user_preferences,
            "last_compliment_time": self.last_compliment_time.isoformat() if self.last_compliment_time else None,
            "last_romantic_expression_time": self.last_romantic_expression_time.isoformat() if self.last_romantic_expression_time else None
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "RomanticInteractionManager":
        """Create from dictionary."""
        manager = cls()
        
        # Restore interaction history
        for interaction_data in data.get("interaction_history", []):
            interaction = {
                "type": interaction_data["type"],
                "expression": interaction_data["expression"],
                "intensity": interaction_data["intensity"],
                "timestamp": datetime.fromisoformat(interaction_data["timestamp"]),
                "context": interaction_data["context"]
            }
            manager.interaction_history.append(interaction)
        
        # Restore user preferences
        manager.user_preferences = data.get("user_preferences", {})
        
        # Restore timing
        if data.get("last_compliment_time"):
            manager.last_compliment_time = datetime.fromisoformat(data["last_compliment_time"])
        if data.get("last_romantic_expression_time"):
            manager.last_romantic_expression_time = datetime.fromisoformat(data["last_romantic_expression_time"])
        
        return manager