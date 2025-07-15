"""
Multi-modal Support System for the Romantic Companion AI.

This module provides comprehensive multi-modal capabilities including image processing,
emoji integration, rich content handling, visual recognition, and content generation
for enhanced romantic expression and communication.
"""

from typing import Dict, List, Optional, Tuple, Any, Union, Callable
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import random
import json
import asyncio
import base64
import re
from collections import defaultdict, deque
import numpy as np

# Import core systems
from ..ai.sentiment_analyzer import SentimentAnalysis
from ..core.personality_core import PersonalityTrait
from ..core.affinity_engine import AffinityEngine
from ..romantic.interaction_modules import RomanticIntensity


class MediaType(Enum):
    """Media content types."""
    IMAGE = "image"
    GIF = "gif"
    EMOJI = "emoji"
    STICKER = "sticker"
    VIDEO = "video"
    AUDIO = "audio"
    TEXT = "text"


class EmotionType(Enum):
    """Visual emotion types."""
    HAPPY = "happy"
    LOVE = "love"
    SAD = "sad"
    ANGRY = "angry"
    SURPRISED = "surprised"
    FEARFUL = "fearful"
    DISGUSTED = "disgusted"
    NEUTRAL = "neutral"
    ROMANTIC = "romantic"
    PASSIONATE = "passionate"
    GENTLE = "gentle"
    PLAYFUL = "playful"
    CARING = "caring"
    INTIMATE = "intimate"


class ContentRating(Enum):
    """Content appropriateness ratings."""
    GENERAL = "general"
    MILD = "mild"
    MODERATE = "moderate"
    MATURE = "mature"
    INAPPROPRIATE = "inappropriate"


class EmojiCategory(Enum):
    """Emoji categories for romantic expression."""
    HEART = "heart"
    FACE = "face"
    HAND = "hand"
    NATURE = "nature"
    FOOD = "food"
    OBJECT = "object"
    SYMBOL = "symbol"
    ACTIVITY = "activity"


@dataclass
class MediaContent:
    """Represents multi-modal media content."""
    content_id: str
    media_type: MediaType
    content_data: Union[str, bytes, Dict[str, Any]]
    metadata: Dict[str, Any] = field(default_factory=dict)
    emotion_analysis: Optional[Dict[str, float]] = None
    appropriateness_rating: ContentRating = ContentRating.GENERAL
    romantic_relevance: float = 0.0
    timestamp: datetime = field(default_factory=datetime.now)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "content_id": self.content_id,
            "media_type": self.media_type.value,
            "content_data": self.content_data if isinstance(self.content_data, (str, dict)) else base64.b64encode(self.content_data).decode(),
            "metadata": self.metadata,
            "emotion_analysis": self.emotion_analysis,
            "appropriateness_rating": self.appropriateness_rating.value,
            "romantic_relevance": self.romantic_relevance,
            "timestamp": self.timestamp.isoformat()
        }


@dataclass
class VisualEmotionAnalysis:
    """Analysis of emotions in visual content."""
    dominant_emotion: EmotionType
    emotion_confidence: float
    emotion_scores: Dict[EmotionType, float]
    facial_expressions: List[Dict[str, Any]] = field(default_factory=list)
    body_language: Dict[str, float] = field(default_factory=dict)
    color_analysis: Dict[str, float] = field(default_factory=dict)
    composition_analysis: Dict[str, float] = field(default_factory=dict)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "dominant_emotion": self.dominant_emotion.value,
            "emotion_confidence": self.emotion_confidence,
            "emotion_scores": {k.value: v for k, v in self.emotion_scores.items()},
            "facial_expressions": self.facial_expressions,
            "body_language": self.body_language,
            "color_analysis": self.color_analysis,
            "composition_analysis": self.composition_analysis
        }


@dataclass
class EmojiRecommendation:
    """Emoji recommendation with context."""
    emoji: str
    category: EmojiCategory
    emotional_weight: float
    romantic_relevance: float
    context_appropriateness: float
    usage_frequency: int = 0
    success_rate: float = 0.0
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "emoji": self.emoji,
            "category": self.category.value,
            "emotional_weight": self.emotional_weight,
            "romantic_relevance": self.romantic_relevance,
            "context_appropriateness": self.context_appropriateness,
            "usage_frequency": self.usage_frequency,
            "success_rate": self.success_rate
        }


class ImageEmotionAnalyzer:
    """Analyzes emotions and romantic content in images."""
    
    def __init__(self):
        self.emotion_patterns = {
            EmotionType.HAPPY: {
                "facial_indicators": ["smile", "bright_eyes", "raised_cheeks"],
                "color_preferences": ["warm", "bright", "yellow", "orange"],
                "composition_cues": ["centered", "close_up", "natural_lighting"]
            },
            EmotionType.LOVE: {
                "facial_indicators": ["soft_eyes", "gentle_smile", "relaxed_expression"],
                "color_preferences": ["pink", "red", "warm", "soft"],
                "composition_cues": ["intimate", "close_up", "warm_lighting"]
            },
            EmotionType.ROMANTIC: {
                "facial_indicators": ["loving_gaze", "soft_expression", "gentle_features"],
                "color_preferences": ["pink", "red", "purple", "warm"],
                "composition_cues": ["intimate", "soft_focus", "romantic_setting"]
            },
            EmotionType.PASSIONATE: {
                "facial_indicators": ["intense_gaze", "parted_lips", "focused_expression"],
                "color_preferences": ["red", "deep", "rich", "dramatic"],
                "composition_cues": ["dramatic", "intense", "close_up"]
            },
            EmotionType.GENTLE: {
                "facial_indicators": ["soft_features", "calm_expression", "peaceful"],
                "color_preferences": ["pastel", "soft", "light", "calming"],
                "composition_cues": ["soft", "natural", "peaceful"]
            },
            EmotionType.PLAYFUL: {
                "facial_indicators": ["mischievous_smile", "bright_eyes", "animated"],
                "color_preferences": ["bright", "vibrant", "fun", "colorful"],
                "composition_cues": ["dynamic", "energetic", "candid"]
            }
        }
    
    async def analyze_image_emotion(self, image_data: bytes) -> VisualEmotionAnalysis:
        """Analyze emotions in image content."""
        try:
            # Simulate advanced image processing
            # In real implementation, this would use computer vision libraries
            await asyncio.sleep(0.1)  # Simulate processing time
            
            # Analyze facial expressions
            facial_expressions = self._analyze_facial_expressions(image_data)
            
            # Analyze body language
            body_language = self._analyze_body_language(image_data)
            
            # Analyze color composition
            color_analysis = self._analyze_color_composition(image_data)
            
            # Analyze overall composition
            composition_analysis = self._analyze_composition(image_data)
            
            # Calculate emotion scores
            emotion_scores = self._calculate_emotion_scores(
                facial_expressions, body_language, color_analysis, composition_analysis
            )
            
            # Determine dominant emotion
            dominant_emotion = max(emotion_scores, key=emotion_scores.get)
            emotion_confidence = emotion_scores[dominant_emotion]
            
            return VisualEmotionAnalysis(
                dominant_emotion=dominant_emotion,
                emotion_confidence=emotion_confidence,
                emotion_scores=emotion_scores,
                facial_expressions=facial_expressions,
                body_language=body_language,
                color_analysis=color_analysis,
                composition_analysis=composition_analysis
            )
            
        except Exception as e:
            # Fallback to neutral analysis
            return VisualEmotionAnalysis(
                dominant_emotion=EmotionType.NEUTRAL,
                emotion_confidence=0.5,
                emotion_scores={emotion: 0.1 for emotion in EmotionType},
                facial_expressions=[],
                body_language={},
                color_analysis={},
                composition_analysis={}
            )
    
    def _analyze_facial_expressions(self, image_data: bytes) -> List[Dict[str, Any]]:
        """Analyze facial expressions in image."""
        # Simulated facial expression analysis
        expressions = [
            {
                "expression": "smile",
                "intensity": random.uniform(0.6, 0.9),
                "confidence": random.uniform(0.8, 0.95),
                "position": {"x": random.uniform(0.3, 0.7), "y": random.uniform(0.2, 0.6)}
            },
            {
                "expression": "eyes",
                "intensity": random.uniform(0.7, 0.9),
                "confidence": random.uniform(0.8, 0.95),
                "position": {"x": random.uniform(0.3, 0.7), "y": random.uniform(0.1, 0.4)}
            }
        ]
        
        return expressions
    
    def _analyze_body_language(self, image_data: bytes) -> Dict[str, float]:
        """Analyze body language in image."""
        # Simulated body language analysis
        return {
            "posture": random.uniform(0.5, 0.9),
            "gesture": random.uniform(0.4, 0.8),
            "proximity": random.uniform(0.3, 0.7),
            "orientation": random.uniform(0.6, 0.9),
            "tension": random.uniform(0.1, 0.4)
        }
    
    def _analyze_color_composition(self, image_data: bytes) -> Dict[str, float]:
        """Analyze color composition in image."""
        # Simulated color analysis
        return {
            "warmth": random.uniform(0.3, 0.8),
            "brightness": random.uniform(0.4, 0.9),
            "saturation": random.uniform(0.3, 0.7),
            "contrast": random.uniform(0.4, 0.8),
            "harmony": random.uniform(0.5, 0.9)
        }
    
    def _analyze_composition(self, image_data: bytes) -> Dict[str, float]:
        """Analyze overall composition in image."""
        # Simulated composition analysis
        return {
            "balance": random.uniform(0.5, 0.9),
            "focus": random.uniform(0.6, 0.95),
            "depth": random.uniform(0.3, 0.8),
            "lighting": random.uniform(0.4, 0.9),
            "intimacy": random.uniform(0.2, 0.7)
        }
    
    def _calculate_emotion_scores(self, facial_expressions: List[Dict[str, Any]], 
                                 body_language: Dict[str, float],
                                 color_analysis: Dict[str, float],
                                 composition_analysis: Dict[str, float]) -> Dict[EmotionType, float]:
        """Calculate emotion scores based on all analysis factors."""
        emotion_scores = {}
        
        for emotion_type in EmotionType:
            if emotion_type in self.emotion_patterns:
                pattern = self.emotion_patterns[emotion_type]
                
                # Calculate facial expression match
                facial_score = self._calculate_facial_match(facial_expressions, pattern)
                
                # Calculate color preference match
                color_score = self._calculate_color_match(color_analysis, pattern)
                
                # Calculate composition match
                composition_score = self._calculate_composition_match(composition_analysis, pattern)
                
                # Calculate body language match
                body_score = self._calculate_body_match(body_language, pattern)
                
                # Weighted combination
                total_score = (
                    facial_score * 0.4 +
                    color_score * 0.2 +
                    composition_score * 0.2 +
                    body_score * 0.2
                )
                
                emotion_scores[emotion_type] = max(0.0, min(1.0, total_score))
            else:
                emotion_scores[emotion_type] = random.uniform(0.1, 0.3)
        
        return emotion_scores
    
    def _calculate_facial_match(self, expressions: List[Dict[str, Any]], pattern: Dict[str, Any]) -> float:
        """Calculate facial expression match with pattern."""
        if not expressions:
            return 0.3
        
        matches = 0
        for expression in expressions:
            if expression["expression"] in pattern.get("facial_indicators", []):
                matches += expression["intensity"] * expression["confidence"]
        
        return min(1.0, matches / len(expressions))
    
    def _calculate_color_match(self, color_analysis: Dict[str, float], pattern: Dict[str, Any]) -> float:
        """Calculate color match with pattern."""
        color_preferences = pattern.get("color_preferences", [])
        
        # Simple color matching based on warmth, brightness, etc.
        match_score = 0.0
        
        if "warm" in color_preferences:
            match_score += color_analysis.get("warmth", 0.0) * 0.3
        if "bright" in color_preferences:
            match_score += color_analysis.get("brightness", 0.0) * 0.3
        if "soft" in color_preferences:
            match_score += (1.0 - color_analysis.get("contrast", 0.5)) * 0.3
        
        return min(1.0, match_score + 0.1)
    
    def _calculate_composition_match(self, composition: Dict[str, float], pattern: Dict[str, Any]) -> float:
        """Calculate composition match with pattern."""
        composition_cues = pattern.get("composition_cues", [])
        
        match_score = 0.0
        
        if "intimate" in composition_cues:
            match_score += composition.get("intimacy", 0.0) * 0.4
        if "close_up" in composition_cues:
            match_score += composition.get("focus", 0.0) * 0.3
        if "natural" in composition_cues:
            match_score += composition.get("balance", 0.0) * 0.3
        
        return min(1.0, match_score + 0.2)
    
    def _calculate_body_match(self, body_language: Dict[str, float], pattern: Dict[str, Any]) -> float:
        """Calculate body language match with pattern."""
        # Simple body language matching
        return (
            body_language.get("posture", 0.5) * 0.3 +
            body_language.get("gesture", 0.5) * 0.2 +
            body_language.get("proximity", 0.5) * 0.2 +
            body_language.get("orientation", 0.5) * 0.2 +
            (1.0 - body_language.get("tension", 0.5)) * 0.1
        )


class EmojiIntegrationEngine:
    """Integrates emoji usage into romantic expressions."""
    
    def __init__(self):
        self.emoji_database = {
            EmojiCategory.HEART: {
                "❤️": {"romantic": 0.9, "intensity": 0.8, "universality": 0.95},
                "💕": {"romantic": 0.85, "intensity": 0.7, "universality": 0.9},
                "💖": {"romantic": 0.8, "intensity": 0.75, "universality": 0.85},
                "💗": {"romantic": 0.75, "intensity": 0.7, "universality": 0.8},
                "💘": {"romantic": 0.9, "intensity": 0.85, "universality": 0.75},
                "💝": {"romantic": 0.7, "intensity": 0.6, "universality": 0.7},
                "💞": {"romantic": 0.8, "intensity": 0.75, "universality": 0.8},
                "💓": {"romantic": 0.85, "intensity": 0.8, "universality": 0.85},
                "💔": {"romantic": 0.4, "intensity": 0.9, "universality": 0.9},
                "🖤": {"romantic": 0.3, "intensity": 0.6, "universality": 0.6}
            },
            EmojiCategory.FACE: {
                "😍": {"romantic": 0.85, "intensity": 0.8, "universality": 0.9},
                "😘": {"romantic": 0.9, "intensity": 0.7, "universality": 0.85},
                "😗": {"romantic": 0.8, "intensity": 0.6, "universality": 0.8},
                "😙": {"romantic": 0.75, "intensity": 0.65, "universality": 0.75},
                "😚": {"romantic": 0.85, "intensity": 0.7, "universality": 0.8},
                "🥰": {"romantic": 0.9, "intensity": 0.75, "universality": 0.85},
                "😊": {"romantic": 0.5, "intensity": 0.4, "universality": 0.95},
                "😌": {"romantic": 0.6, "intensity": 0.5, "universality": 0.8},
                "😏": {"romantic": 0.7, "intensity": 0.8, "universality": 0.75},
                "😉": {"romantic": 0.6, "intensity": 0.65, "universality": 0.85}
            },
            EmojiCategory.HAND: {
                "🤲": {"romantic": 0.6, "intensity": 0.5, "universality": 0.7},
                "👐": {"romantic": 0.5, "intensity": 0.4, "universality": 0.8},
                "🙌": {"romantic": 0.4, "intensity": 0.6, "universality": 0.9},
                "👏": {"romantic": 0.3, "intensity": 0.5, "universality": 0.95},
                "🤝": {"romantic": 0.5, "intensity": 0.4, "universality": 0.85},
                "🫱": {"romantic": 0.6, "intensity": 0.5, "universality": 0.7},
                "🫲": {"romantic": 0.6, "intensity": 0.5, "universality": 0.7},
                "🤗": {"romantic": 0.7, "intensity": 0.6, "universality": 0.8},
                "🫂": {"romantic": 0.8, "intensity": 0.7, "universality": 0.75},
                "💪": {"romantic": 0.3, "intensity": 0.7, "universality": 0.8}
            },
            EmojiCategory.NATURE: {
                "🌹": {"romantic": 0.95, "intensity": 0.8, "universality": 0.9},
                "🌺": {"romantic": 0.8, "intensity": 0.7, "universality": 0.85},
                "🌸": {"romantic": 0.85, "intensity": 0.6, "universality": 0.8},
                "🌻": {"romantic": 0.7, "intensity": 0.6, "universality": 0.85},
                "🌷": {"romantic": 0.9, "intensity": 0.7, "universality": 0.85},
                "🌿": {"romantic": 0.4, "intensity": 0.3, "universality": 0.7},
                "🍃": {"romantic": 0.3, "intensity": 0.2, "universality": 0.8},
                "🌙": {"romantic": 0.6, "intensity": 0.5, "universality": 0.8},
                "⭐": {"romantic": 0.7, "intensity": 0.6, "universality": 0.9},
                "✨": {"romantic": 0.8, "intensity": 0.7, "universality": 0.85}
            },
            EmojiCategory.FOOD: {
                "🍓": {"romantic": 0.7, "intensity": 0.6, "universality": 0.8},
                "🍯": {"romantic": 0.6, "intensity": 0.5, "universality": 0.7},
                "🍫": {"romantic": 0.8, "intensity": 0.7, "universality": 0.85},
                "🍰": {"romantic": 0.6, "intensity": 0.5, "universality": 0.8},
                "🥂": {"romantic": 0.8, "intensity": 0.7, "universality": 0.8},
                "🍾": {"romantic": 0.7, "intensity": 0.8, "universality": 0.75},
                "🍷": {"romantic": 0.8, "intensity": 0.7, "universality": 0.8},
                "☕": {"romantic": 0.4, "intensity": 0.3, "universality": 0.9},
                "🧁": {"romantic": 0.5, "intensity": 0.4, "universality": 0.75},
                "🍒": {"romantic": 0.6, "intensity": 0.5, "universality": 0.7}
            },
            EmojiCategory.OBJECT: {
                "💎": {"romantic": 0.8, "intensity": 0.8, "universality": 0.8},
                "🎁": {"romantic": 0.7, "intensity": 0.6, "universality": 0.9},
                "🕯️": {"romantic": 0.8, "intensity": 0.7, "universality": 0.75},
                "🔥": {"romantic": 0.7, "intensity": 0.9, "universality": 0.85},
                "🎶": {"romantic": 0.6, "intensity": 0.5, "universality": 0.8},
                "🎵": {"romantic": 0.6, "intensity": 0.5, "universality": 0.8},
                "📱": {"romantic": 0.3, "intensity": 0.2, "universality": 0.95},
                "💌": {"romantic": 0.9, "intensity": 0.7, "universality": 0.8},
                "📷": {"romantic": 0.5, "intensity": 0.4, "universality": 0.85},
                "🎀": {"romantic": 0.6, "intensity": 0.5, "universality": 0.7}
            },
            EmojiCategory.SYMBOL: {
                "♥️": {"romantic": 0.9, "intensity": 0.8, "universality": 0.9},
                "💋": {"romantic": 0.95, "intensity": 0.9, "universality": 0.85},
                "💍": {"romantic": 0.95, "intensity": 0.9, "universality": 0.8},
                "👑": {"romantic": 0.4, "intensity": 0.6, "universality": 0.7},
                "🔮": {"romantic": 0.5, "intensity": 0.6, "universality": 0.6},
                "🌟": {"romantic": 0.6, "intensity": 0.7, "universality": 0.8},
                "💫": {"romantic": 0.7, "intensity": 0.8, "universality": 0.75},
                "⚡": {"romantic": 0.5, "intensity": 0.9, "universality": 0.8},
                "🔆": {"romantic": 0.4, "intensity": 0.6, "universality": 0.7},
                "🌈": {"romantic": 0.5, "intensity": 0.6, "universality": 0.8}
            },
            EmojiCategory.ACTIVITY: {
                "💃": {"romantic": 0.7, "intensity": 0.7, "universality": 0.8},
                "🕺": {"romantic": 0.7, "intensity": 0.7, "universality": 0.8},
                "👫": {"romantic": 0.8, "intensity": 0.6, "universality": 0.8},
                "👬": {"romantic": 0.8, "intensity": 0.6, "universality": 0.7},
                "👭": {"romantic": 0.8, "intensity": 0.6, "universality": 0.7},
                "💑": {"romantic": 0.95, "intensity": 0.8, "universality": 0.8},
                "💏": {"romantic": 0.95, "intensity": 0.9, "universality": 0.75},
                "🤵": {"romantic": 0.6, "intensity": 0.5, "universality": 0.7},
                "👰": {"romantic": 0.8, "intensity": 0.7, "universality": 0.75},
                "🎭": {"romantic": 0.4, "intensity": 0.5, "universality": 0.7}
            }
        }
        
        self.usage_history = deque(maxlen=100)
        self.success_rates = defaultdict(float)
        self.context_preferences = defaultdict(lambda: defaultdict(float))
    
    def recommend_emojis(self, message: str, emotion: EmotionType, 
                        romantic_intensity: float, context: str = "") -> List[EmojiRecommendation]:
        """Recommend appropriate emojis for a message."""
        recommendations = []
        
        # Analyze message context
        message_lower = message.lower()
        
        # Get base recommendations by category
        for category, emojis in self.emoji_database.items():
            for emoji, properties in emojis.items():
                # Calculate appropriateness score
                context_score = self._calculate_context_appropriateness(
                    emoji, message_lower, emotion, romantic_intensity, context
                )
                
                # Calculate emotional weight
                emotional_weight = self._calculate_emotional_weight(
                    emoji, emotion, properties
                )
                
                # Get usage statistics
                usage_freq = self._get_usage_frequency(emoji)
                success_rate = self.success_rates.get(emoji, 0.5)
                
                # Create recommendation
                recommendation = EmojiRecommendation(
                    emoji=emoji,
                    category=category,
                    emotional_weight=emotional_weight,
                    romantic_relevance=properties["romantic"],
                    context_appropriateness=context_score,
                    usage_frequency=usage_freq,
                    success_rate=success_rate
                )
                
                recommendations.append(recommendation)
        
        # Sort by overall score
        recommendations.sort(key=lambda x: (
            x.context_appropriateness * 0.3 +
            x.emotional_weight * 0.25 +
            x.romantic_relevance * 0.25 +
            x.success_rate * 0.2
        ), reverse=True)
        
        # Return top recommendations
        return recommendations[:10]
    
    def _calculate_context_appropriateness(self, emoji: str, message: str, 
                                         emotion: EmotionType, romantic_intensity: float,
                                         context: str) -> float:
        """Calculate how appropriate an emoji is for the given context."""
        base_score = 0.5
        
        # Emotion-specific appropriateness
        if emotion == EmotionType.ROMANTIC:
            if emoji in ["💕", "💖", "🥰", "😘", "🌹"]:
                base_score += 0.3
        elif emotion == EmotionType.PASSIONATE:
            if emoji in ["🔥", "💋", "😍", "💘"]:
                base_score += 0.3
        elif emotion == EmotionType.GENTLE:
            if emoji in ["😌", "🌸", "💗", "🤗"]:
                base_score += 0.3
        elif emotion == EmotionType.PLAYFUL:
            if emoji in ["😉", "😏", "🍓", "✨"]:
                base_score += 0.3
        
        # Romantic intensity adjustment
        emoji_properties = self._get_emoji_properties(emoji)
        if emoji_properties:
            intensity_match = 1.0 - abs(romantic_intensity - emoji_properties["intensity"])
            base_score += intensity_match * 0.2
        
        # Context keywords
        if "love" in message and emoji in ["❤️", "💕", "💖", "😍"]:
            base_score += 0.2
        if "miss" in message and emoji in ["💔", "😢", "🥺"]:
            base_score += 0.2
        if "beautiful" in message and emoji in ["✨", "🌟", "😍", "🤩"]:
            base_score += 0.2
        
        # Avoid overuse
        recent_usage = self._get_recent_usage(emoji)
        if recent_usage > 3:
            base_score -= 0.1 * (recent_usage - 3)
        
        return max(0.0, min(1.0, base_score))
    
    def _calculate_emotional_weight(self, emoji: str, emotion: EmotionType, 
                                  properties: Dict[str, float]) -> float:
        """Calculate emotional weight of emoji for given emotion."""
        base_weight = properties.get("intensity", 0.5)
        
        # Emotion-specific weights
        emotion_multipliers = {
            EmotionType.ROMANTIC: 1.2,
            EmotionType.PASSIONATE: 1.3,
            EmotionType.GENTLE: 0.8,
            EmotionType.PLAYFUL: 1.1,
            EmotionType.HAPPY: 1.0,
            EmotionType.LOVE: 1.25
        }
        
        multiplier = emotion_multipliers.get(emotion, 1.0)
        return min(1.0, base_weight * multiplier)
    
    def _get_emoji_properties(self, emoji: str) -> Optional[Dict[str, float]]:
        """Get properties of an emoji."""
        for category_emojis in self.emoji_database.values():
            if emoji in category_emojis:
                return category_emojis[emoji]
        return None
    
    def _get_usage_frequency(self, emoji: str) -> int:
        """Get usage frequency of an emoji."""
        return sum(1 for usage in self.usage_history if usage["emoji"] == emoji)
    
    def _get_recent_usage(self, emoji: str) -> int:
        """Get recent usage count (last 10 interactions)."""
        recent_history = list(self.usage_history)[-10:]
        return sum(1 for usage in recent_history if usage["emoji"] == emoji)
    
    def record_emoji_usage(self, emoji: str, context: str, success: bool):
        """Record emoji usage and success rate."""
        usage_record = {
            "emoji": emoji,
            "context": context,
            "success": success,
            "timestamp": datetime.now()
        }
        
        self.usage_history.append(usage_record)
        
        # Update success rate
        current_rate = self.success_rates[emoji]
        self.success_rates[emoji] = current_rate * 0.9 + (1.0 if success else 0.0) * 0.1
    
    def integrate_emojis_into_message(self, message: str, recommendations: List[EmojiRecommendation],
                                    max_emojis: int = 2) -> str:
        """Integrate recommended emojis into a message."""
        if not recommendations:
            return message
        
        # Select best emojis
        selected_emojis = recommendations[:max_emojis]
        
        # Add emojis to message
        enhanced_message = message
        
        # Add at end (most common)
        if len(selected_emojis) > 0:
            enhanced_message += f" {selected_emojis[0].emoji}"
        
        # Add second emoji if appropriate
        if len(selected_emojis) > 1 and random.random() < 0.6:
            enhanced_message += f" {selected_emojis[1].emoji}"
        
        return enhanced_message


class RichContentManager:
    """Manages rich content like GIFs, stickers, and multimedia."""
    
    def __init__(self):
        self.content_database = {
            "romantic_gifs": [
                {"id": "romantic_001", "tags": ["heart", "love", "cute"], "rating": ContentRating.GENERAL},
                {"id": "romantic_002", "tags": ["kiss", "romantic", "sweet"], "rating": ContentRating.MILD},
                {"id": "romantic_003", "tags": ["hug", "comfort", "warm"], "rating": ContentRating.GENERAL},
                {"id": "romantic_004", "tags": ["flowers", "beautiful", "gift"], "rating": ContentRating.GENERAL},
                {"id": "romantic_005", "tags": ["sunset", "romantic", "together"], "rating": ContentRating.GENERAL}
            ],
            "sticker_packs": [
                {"id": "couple_stickers", "tags": ["couple", "love", "cute"], "count": 20},
                {"id": "heart_stickers", "tags": ["heart", "romantic", "love"], "count": 15},
                {"id": "flower_stickers", "tags": ["flowers", "nature", "beautiful"], "count": 12},
                {"id": "cute_animals", "tags": ["animals", "cute", "love"], "count": 18},
                {"id": "romantic_quotes", "tags": ["quotes", "romantic", "text"], "count": 25}
            ],
            "background_themes": [
                {"id": "romantic_sunset", "mood": "romantic", "colors": ["orange", "pink", "warm"]},
                {"id": "gentle_flowers", "mood": "gentle", "colors": ["pastel", "soft", "pink"]},
                {"id": "passionate_hearts", "mood": "passionate", "colors": ["red", "deep", "intense"]},
                {"id": "playful_colors", "mood": "playful", "colors": ["bright", "vibrant", "fun"]},
                {"id": "intimate_candlelight", "mood": "intimate", "colors": ["warm", "soft", "golden"]}
            ]
        }
        
        self.usage_analytics = defaultdict(lambda: defaultdict(int))
        self.content_ratings = defaultdict(float)
    
    def recommend_rich_content(self, message: str, emotion: EmotionType,
                              content_type: MediaType = MediaType.GIF) -> List[Dict[str, Any]]:
        """Recommend rich content based on message and emotion."""
        recommendations = []
        
        if content_type == MediaType.GIF:
            recommendations = self._recommend_gifs(message, emotion)
        elif content_type == MediaType.STICKER:
            recommendations = self._recommend_stickers(message, emotion)
        else:
            recommendations = self._recommend_general_content(message, emotion, content_type)
        
        # Sort by relevance
        recommendations.sort(key=lambda x: x.get("relevance_score", 0.5), reverse=True)
        
        return recommendations[:5]
    
    def _recommend_gifs(self, message: str, emotion: EmotionType) -> List[Dict[str, Any]]:
        """Recommend GIFs based on message and emotion."""
        recommendations = []
        message_lower = message.lower()
        
        for gif in self.content_database["romantic_gifs"]:
            relevance_score = self._calculate_content_relevance(
                gif["tags"], message_lower, emotion
            )
            
            if relevance_score > 0.3:
                recommendations.append({
                    "id": gif["id"],
                    "type": "gif",
                    "tags": gif["tags"],
                    "rating": gif["rating"],
                    "relevance_score": relevance_score,
                    "usage_count": self.usage_analytics["gifs"][gif["id"]]
                })
        
        return recommendations
    
    def _recommend_stickers(self, message: str, emotion: EmotionType) -> List[Dict[str, Any]]:
        """Recommend stickers based on message and emotion."""
        recommendations = []
        message_lower = message.lower()
        
        for sticker_pack in self.content_database["sticker_packs"]:
            relevance_score = self._calculate_content_relevance(
                sticker_pack["tags"], message_lower, emotion
            )
            
            if relevance_score > 0.3:
                recommendations.append({
                    "id": sticker_pack["id"],
                    "type": "sticker_pack",
                    "tags": sticker_pack["tags"],
                    "count": sticker_pack["count"],
                    "relevance_score": relevance_score,
                    "usage_count": self.usage_analytics["stickers"][sticker_pack["id"]]
                })
        
        return recommendations
    
    def _recommend_general_content(self, message: str, emotion: EmotionType,
                                  content_type: MediaType) -> List[Dict[str, Any]]:
        """Recommend general content based on message and emotion."""
        # Placeholder for other content types
        return []
    
    def _calculate_content_relevance(self, tags: List[str], message: str, 
                                   emotion: EmotionType) -> float:
        """Calculate relevance score for content."""
        relevance_score = 0.0
        
        # Tag matching
        for tag in tags:
            if tag in message:
                relevance_score += 0.3
        
        # Emotion matching
        emotion_tag_mapping = {
            EmotionType.ROMANTIC: ["romantic", "love", "heart", "sweet"],
            EmotionType.PASSIONATE: ["passionate", "intense", "fire", "kiss"],
            EmotionType.GENTLE: ["gentle", "soft", "comfort", "warm"],
            EmotionType.PLAYFUL: ["playful", "fun", "cute", "happy"],
            EmotionType.HAPPY: ["happy", "joy", "smile", "bright"],
            EmotionType.LOVE: ["love", "heart", "romantic", "sweet"]
        }
        
        emotion_tags = emotion_tag_mapping.get(emotion, [])
        for tag in tags:
            if tag in emotion_tags:
                relevance_score += 0.2
        
        # Usage frequency boost (popular content)
        usage_count = self.usage_analytics.get("general", {}).get("content_id", 0)
        if usage_count > 5:
            relevance_score += 0.1
        
        return min(1.0, relevance_score)
    
    def record_content_usage(self, content_id: str, content_type: str, success: bool):
        """Record content usage and success rate."""
        self.usage_analytics[content_type][content_id] += 1
        
        # Update content rating
        current_rating = self.content_ratings[content_id]
        self.content_ratings[content_id] = current_rating * 0.9 + (1.0 if success else 0.0) * 0.1


class ContentModerationEngine:
    """Moderates multi-modal content for appropriateness."""
    
    def __init__(self):
        self.moderation_rules = {
            "explicit_content": {
                "threshold": 0.1,
                "action": "block",
                "keywords": ["explicit", "adult", "sexual", "inappropriate"]
            },
            "inappropriate_romance": {
                "threshold": 0.3,
                "action": "filter",
                "keywords": ["inappropriate", "overly_sexual", "crude"]
            },
            "general_safety": {
                "threshold": 0.2,
                "action": "review",
                "keywords": ["violence", "harmful", "dangerous"]
            }
        }
        
        self.content_ratings = {}
    
    async def moderate_content(self, content: MediaContent) -> Tuple[bool, ContentRating, str]:
        """Moderate content and return approval status, rating, and reason."""
        try:
            # Analyze content appropriateness
            appropriateness_score = await self._analyze_content_appropriateness(content)
            
            # Determine content rating
            rating = self._determine_content_rating(appropriateness_score)
            
            # Check against moderation rules
            approved, reason = self._check_moderation_rules(content, appropriateness_score)
            
            return approved, rating, reason
            
        except Exception as e:
            # Default to safe filtering
            return False, ContentRating.INAPPROPRIATE, f"Moderation error: {str(e)}"
    
    async def _analyze_content_appropriateness(self, content: MediaContent) -> float:
        """Analyze content appropriateness score."""
        # Simulate content analysis
        await asyncio.sleep(0.05)
        
        base_score = 0.8  # Assume content is generally appropriate
        
        # Analyze based on content type
        if content.media_type == MediaType.IMAGE:
            base_score *= self._analyze_image_appropriateness(content)
        elif content.media_type == MediaType.TEXT:
            base_score *= self._analyze_text_appropriateness(content)
        elif content.media_type == MediaType.EMOJI:
            base_score *= self._analyze_emoji_appropriateness(content)
        
        return max(0.0, min(1.0, base_score))
    
    def _analyze_image_appropriateness(self, content: MediaContent) -> float:
        """Analyze image appropriateness."""
        # Simulate image analysis
        if content.emotion_analysis:
            # Check for inappropriate emotions
            inappropriate_emotions = [EmotionType.ANGRY, EmotionType.FEARFUL, EmotionType.DISGUSTED]
            for emotion in inappropriate_emotions:
                if emotion in content.emotion_analysis.get("emotion_scores", {}):
                    score = content.emotion_analysis["emotion_scores"][emotion]
                    if score > 0.7:
                        return 0.3
        
        return 0.9  # Generally appropriate
    
    def _analyze_text_appropriateness(self, content: MediaContent) -> float:
        """Analyze text appropriateness."""
        if isinstance(content.content_data, str):
            text = content.content_data.lower()
            
            # Check for inappropriate keywords
            for rule_name, rule in self.moderation_rules.items():
                for keyword in rule["keywords"]:
                    if keyword in text:
                        return 1.0 - rule["threshold"]
        
        return 0.9  # Generally appropriate
    
    def _analyze_emoji_appropriateness(self, content: MediaContent) -> float:
        """Analyze emoji appropriateness."""
        # Most emojis are appropriate for romantic context
        return 0.95
    
    def _determine_content_rating(self, appropriateness_score: float) -> ContentRating:
        """Determine content rating based on appropriateness score."""
        if appropriateness_score >= 0.8:
            return ContentRating.GENERAL
        elif appropriateness_score >= 0.6:
            return ContentRating.MILD
        elif appropriateness_score >= 0.4:
            return ContentRating.MODERATE
        elif appropriateness_score >= 0.2:
            return ContentRating.MATURE
        else:
            return ContentRating.INAPPROPRIATE
    
    def _check_moderation_rules(self, content: MediaContent, 
                              appropriateness_score: float) -> Tuple[bool, str]:
        """Check content against moderation rules."""
        for rule_name, rule in self.moderation_rules.items():
            if appropriateness_score < rule["threshold"]:
                if rule["action"] == "block":
                    return False, f"Content blocked: {rule_name}"
                elif rule["action"] == "filter":
                    return False, f"Content filtered: {rule_name}"
                elif rule["action"] == "review":
                    return False, f"Content requires review: {rule_name}"
        
        return True, "Content approved"


class MultiModalIntegrationManager:
    """Main manager for multi-modal support integration."""
    
    def __init__(self):
        self.image_analyzer = ImageEmotionAnalyzer()
        self.emoji_engine = EmojiIntegrationEngine()
        self.content_manager = RichContentManager()
        self.moderation_engine = ContentModerationEngine()
        
        self.processing_queue = asyncio.Queue()
        self.content_cache = {}
        self.user_preferences = defaultdict(dict)
        
    async def process_multimodal_input(self, user_id: str, content: MediaContent) -> Dict[str, Any]:
        """Process multi-modal input and return analysis results."""
        try:
            # Moderate content first
            approved, rating, reason = await self.moderation_engine.moderate_content(content)
            
            if not approved:
                return {
                    "approved": False,
                    "reason": reason,
                    "rating": rating.value,
                    "content_id": content.content_id
                }
            
            # Process based on content type
            analysis_result = {}
            
            if content.media_type == MediaType.IMAGE:
                analysis_result = await self._process_image_content(content)
            elif content.media_type == MediaType.TEXT:
                analysis_result = await self._process_text_content(content)
            elif content.media_type == MediaType.EMOJI:
                analysis_result = await self._process_emoji_content(content)
            
            # Add metadata
            analysis_result.update({
                "approved": True,
                "rating": rating.value,
                "content_id": content.content_id,
                "processing_time": datetime.now().isoformat()
            })
            
            return analysis_result
            
        except Exception as e:
            return {
                "approved": False,
                "reason": f"Processing error: {str(e)}",
                "rating": ContentRating.INAPPROPRIATE.value,
                "content_id": content.content_id
            }
    
    async def _process_image_content(self, content: MediaContent) -> Dict[str, Any]:
        """Process image content."""
        if isinstance(content.content_data, bytes):
            emotion_analysis = await self.image_analyzer.analyze_image_emotion(content.content_data)
            
            return {
                "type": "image_analysis",
                "emotion_analysis": emotion_analysis.to_dict(),
                "romantic_relevance": content.romantic_relevance,
                "processing_method": "computer_vision"
            }
        
        return {"type": "image_analysis", "error": "Invalid image data"}
    
    async def _process_text_content(self, content: MediaContent) -> Dict[str, Any]:
        """Process text content."""
        if isinstance(content.content_data, str):
            # Analyze sentiment and recommend emojis
            text = content.content_data
            
            # Determine emotion (simplified)
            emotion = EmotionType.NEUTRAL
            if "love" in text.lower():
                emotion = EmotionType.LOVE
            elif "romantic" in text.lower():
                emotion = EmotionType.ROMANTIC
            elif "happy" in text.lower():
                emotion = EmotionType.HAPPY
            
            # Get emoji recommendations
            emoji_recommendations = self.emoji_engine.recommend_emojis(
                text, emotion, content.romantic_relevance
            )
            
            return {
                "type": "text_analysis",
                "detected_emotion": emotion.value,
                "emoji_recommendations": [rec.to_dict() for rec in emoji_recommendations],
                "enhanced_text": self.emoji_engine.integrate_emojis_into_message(
                    text, emoji_recommendations
                )
            }
        
        return {"type": "text_analysis", "error": "Invalid text data"}
    
    async def _process_emoji_content(self, content: MediaContent) -> Dict[str, Any]:
        """Process emoji content."""
        return {
            "type": "emoji_analysis",
            "emoji": content.content_data,
            "romantic_relevance": content.romantic_relevance,
            "usage_context": "romantic_expression"
        }
    
    def enhance_romantic_message(self, message: str, user_id: str, 
                                emotion: EmotionType = EmotionType.ROMANTIC,
                                romantic_intensity: float = 0.7) -> Dict[str, Any]:
        """Enhance a romantic message with multi-modal content."""
        # Get emoji recommendations
        emoji_recommendations = self.emoji_engine.recommend_emojis(
            message, emotion, romantic_intensity
        )
        
        # Get rich content recommendations
        gif_recommendations = self.content_manager.recommend_rich_content(
            message, emotion, MediaType.GIF
        )
        
        sticker_recommendations = self.content_manager.recommend_rich_content(
            message, emotion, MediaType.STICKER
        )
        
        # Enhance message
        enhanced_message = self.emoji_engine.integrate_emojis_into_message(
            message, emoji_recommendations
        )
        
        return {
            "original_message": message,
            "enhanced_message": enhanced_message,
            "emoji_recommendations": [rec.to_dict() for rec in emoji_recommendations],
            "gif_recommendations": gif_recommendations,
            "sticker_recommendations": sticker_recommendations,
            "emotion": emotion.value,
            "romantic_intensity": romantic_intensity
        }
    
    def get_user_preferences(self, user_id: str) -> Dict[str, Any]:
        """Get user's multi-modal preferences."""
        return self.user_preferences.get(user_id, {
            "preferred_emoji_style": "romantic",
            "rich_content_enabled": True,
            "content_rating_limit": ContentRating.MILD.value,
            "emoji_frequency": "moderate"
        })
    
    def update_user_preferences(self, user_id: str, preferences: Dict[str, Any]):
        """Update user's multi-modal preferences."""
        current_prefs = self.user_preferences[user_id]
        current_prefs.update(preferences)
        self.user_preferences[user_id] = current_prefs
    
    def record_interaction_success(self, user_id: str, content_id: str, 
                                  content_type: str, success: bool):
        """Record interaction success for learning."""
        # Record in appropriate engine
        if content_type == "emoji":
            self.emoji_engine.record_emoji_usage(content_id, "romantic", success)
        elif content_type in ["gif", "sticker"]:
            self.content_manager.record_content_usage(content_id, content_type, success)
    
    async def generate_romantic_content(self, user_id: str, content_type: MediaType,
                                       emotion: EmotionType = EmotionType.ROMANTIC,
                                       romantic_intensity: float = 0.7) -> Dict[str, Any]:
        """Generate romantic content based on preferences."""
        user_prefs = self.get_user_preferences(user_id)
        
        if content_type == MediaType.EMOJI:
            # Generate emoji sequence
            emoji_recs = self.emoji_engine.recommend_emojis(
                "romantic expression", emotion, romantic_intensity
            )
            
            return {
                "type": "emoji_sequence",
                "content": " ".join([rec.emoji for rec in emoji_recs[:3]]),
                "recommendations": [rec.to_dict() for rec in emoji_recs]
            }
        
        elif content_type == MediaType.GIF:
            # Get GIF recommendations
            gif_recs = self.content_manager.recommend_rich_content(
                "romantic expression", emotion, MediaType.GIF
            )
            
            return {
                "type": "gif_recommendation",
                "recommendations": gif_recs
            }
        
        elif content_type == MediaType.STICKER:
            # Get sticker recommendations
            sticker_recs = self.content_manager.recommend_rich_content(
                "romantic expression", emotion, MediaType.STICKER
            )
            
            return {
                "type": "sticker_recommendation",
                "recommendations": sticker_recs
            }
        
        return {"type": "unsupported", "error": f"Content type {content_type} not supported"}