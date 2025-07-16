"""
Advanced Romantic Features for the Romantic Companion AI.

This module provides sophisticated romantic features including virtual dates,
storytelling, couple activities, anniversary planning, poetry generation,
love letters, music recommendations, and shared journaling capabilities.
"""

from typing import Dict, List, Optional, Tuple, Any, Union, Callable
from dataclasses import dataclass, field
from datetime import datetime, timedelta, date
from enum import Enum
import random
import json
import asyncio
from collections import defaultdict, deque
import re

# Import core systems
from ..core.affinity_engine import MultiDimensionalAffinity
from ..core.emotion_processor import EmotionalState, EmotionType
from ..core.personality_core import PersonalityTrait
from ..romantic.interaction_modules import RomanticIntensity
from ..romantic.milestone_tracker import SpecialDateType
from ..learning.preference_engine import PreferenceCategory


class VirtualDateType(Enum):
    """Types of virtual dates."""
    ROMANTIC_DINNER = "romantic_dinner"
    MOVIE_NIGHT = "movie_night"
    SUNSET_WALK = "sunset_walk"
    STARGAZING = "stargazing"
    COOKING_TOGETHER = "cooking_together"
    DANCE_NIGHT = "dance_night"
    PICNIC = "picnic"
    MUSEUM_VISIT = "museum_visit"
    CONCERT = "concert"
    GAME_NIGHT = "game_night"
    SPA_DAY = "spa_day"
    ADVENTURE = "adventure"


class StoryGenre(Enum):
    """Romantic story genres."""
    CLASSIC_ROMANCE = "classic_romance"
    ADVENTURE_ROMANCE = "adventure_romance"
    FANTASY_ROMANCE = "fantasy_romance"
    CONTEMPORARY_ROMANCE = "contemporary_romance"
    HISTORICAL_ROMANCE = "historical_romance"
    COMEDY_ROMANCE = "comedy_romance"
    MYSTERY_ROMANCE = "mystery_romance"
    FAIRY_TALE = "fairy_tale"


class ActivityCategory(Enum):
    """Couple activity categories."""
    CREATIVE = "creative"
    ACTIVE = "active"
    RELAXING = "relaxing"
    INTELLECTUAL = "intellectual"
    SOCIAL = "social"
    CULINARY = "culinary"
    ENTERTAINMENT = "entertainment"
    SPIRITUAL = "spiritual"


class PoetryStyle(Enum):
    """Poetry styles for generation."""
    SONNET = "sonnet"
    HAIKU = "haiku"
    FREE_VERSE = "free_verse"
    ACROSTIC = "acrostic"
    LIMERICK = "limerick"
    BALLAD = "ballad"
    ODE = "ode"
    QUATRAIN = "quatrain"


class MusicMood(Enum):
    """Romantic music moods."""
    PASSIONATE = "passionate"
    GENTLE = "gentle"
    PLAYFUL = "playful"
    INTIMATE = "intimate"
    NOSTALGIC = "nostalgic"
    DREAMY = "dreamy"
    ENERGETIC = "energetic"
    MELANCHOLIC = "melancholic"


@dataclass
class VirtualDateExperience:
    """Represents a virtual date experience."""
    date_id: str
    date_type: VirtualDateType
    theme: str
    description: str
    activities: List[str]
    conversation_starters: List[str]
    ambiance: Dict[str, Any]
    duration_minutes: int
    romantic_level: float
    created_at: datetime = field(default_factory=datetime.now)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "date_id": self.date_id,
            "date_type": self.date_type.value,
            "theme": self.theme,
            "description": self.description,
            "activities": self.activities,
            "conversation_starters": self.conversation_starters,
            "ambiance": self.ambiance,
            "duration_minutes": self.duration_minutes,
            "romantic_level": self.romantic_level,
            "created_at": self.created_at.isoformat()
        }


@dataclass
class RomanticStory:
    """Represents a romantic story."""
    story_id: str
    title: str
    genre: StoryGenre
    chapters: List[Dict[str, Any]]
    characters: Dict[str, Dict[str, Any]]
    themes: List[str]
    emotional_arc: List[EmotionType]
    personalization_level: float
    created_at: datetime = field(default_factory=datetime.now)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "story_id": self.story_id,
            "title": self.title,
            "genre": self.genre.value,
            "chapters": self.chapters,
            "characters": self.characters,
            "themes": self.themes,
            "emotional_arc": [e.value for e in self.emotional_arc],
            "personalization_level": self.personalization_level,
            "created_at": self.created_at.isoformat()
        }


@dataclass
class CoupleActivity:
    """Represents a couple activity suggestion."""
    activity_id: str
    name: str
    category: ActivityCategory
    description: str
    requirements: List[str]
    duration_minutes: int
    difficulty_level: int  # 1-5
    romantic_rating: float
    fun_rating: float
    bonding_rating: float
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "activity_id": self.activity_id,
            "name": self.name,
            "category": self.category.value,
            "description": self.description,
            "requirements": self.requirements,
            "duration_minutes": self.duration_minutes,
            "difficulty_level": self.difficulty_level,
            "romantic_rating": self.romantic_rating,
            "fun_rating": self.fun_rating,
            "bonding_rating": self.bonding_rating
        }


@dataclass
class RomanticPoem:
    """Represents a romantic poem."""
    poem_id: str
    title: str
    style: PoetryStyle
    verses: List[str]
    theme: str
    emotion: EmotionType
    personalization_elements: List[str]
    created_at: datetime = field(default_factory=datetime.now)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "poem_id": self.poem_id,
            "title": self.title,
            "style": self.style.value,
            "verses": self.verses,
            "theme": self.theme,
            "emotion": self.emotion.value,
            "personalization_elements": self.personalization_elements,
            "created_at": self.created_at.isoformat()
        }


@dataclass
class LoveLetter:
    """Represents a love letter."""
    letter_id: str
    opening: str
    body_paragraphs: List[str]
    closing: str
    signature: str
    emotion_tone: EmotionType
    formality_level: float
    length: str  # "short", "medium", "long"
    special_memories_included: List[str]
    created_at: datetime = field(default_factory=datetime.now)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "letter_id": self.letter_id,
            "opening": self.opening,
            "body_paragraphs": self.body_paragraphs,
            "closing": self.closing,
            "signature": self.signature,
            "emotion_tone": self.emotion_tone.value,
            "formality_level": self.formality_level,
            "length": self.length,
            "special_memories_included": self.special_memories_included,
            "created_at": self.created_at.isoformat()
        }


class VirtualDatePlanner:
    """Plans and manages virtual date experiences."""
    
    def __init__(self):
        self.date_templates = {
            VirtualDateType.ROMANTIC_DINNER: {
                "themes": ["Italian Romance", "French Elegance", "Candlelit Intimacy", "Home Cooked Love"],
                "activities": ["Cook together virtually", "Share favorite recipes", "Toast to love", "Dessert surprise"],
                "conversation_starters": [
                    "What's your ideal romantic dinner?",
                    "What meal reminds you of us?",
                    "If we could dine anywhere in the world...",
                    "What's your comfort food when you miss me?"
                ],
                "ambiance": {
                    "lighting": "candlelit",
                    "music": "soft jazz or classical",
                    "setting": "intimate dining",
                    "dress_code": "elegant casual"
                }
            },
            VirtualDateType.MOVIE_NIGHT: {
                "themes": ["Classic Romance", "Comedy Date", "Adventure Together", "Nostalgic Favorites"],
                "activities": ["Choose movie together", "Share snacks virtually", "Commentary and reactions", "Post-movie discussion"],
                "conversation_starters": [
                    "What movie reminds you of our relationship?",
                    "Which movie couple are we most like?",
                    "What's your favorite romantic scene?",
                    "If our love story was a movie..."
                ],
                "ambiance": {
                    "lighting": "dim cozy",
                    "music": "movie soundtrack",
                    "setting": "comfortable viewing",
                    "dress_code": "cozy casual"
                }
            },
            VirtualDateType.STARGAZING: {
                "themes": ["Cosmic Connection", "Wishes and Dreams", "Constellation Stories", "Midnight Magic"],
                "activities": ["Find constellations", "Share wishes", "Create star stories", "Moon gazing"],
                "conversation_starters": [
                    "If you could name a star after us...",
                    "What do you wish for when you see a shooting star?",
                    "The universe brought us together because...",
                    "Our love is like the stars because..."
                ],
                "ambiance": {
                    "lighting": "minimal/natural",
                    "music": "ambient space sounds",
                    "setting": "outdoor or window view",
                    "dress_code": "warm comfortable"
                }
            },
            VirtualDateType.COOKING_TOGETHER: {
                "themes": ["Culinary Adventure", "Comfort Cooking", "International Cuisine", "Baking Love"],
                "activities": ["Choose recipe together", "Synchronized cooking", "Taste testing", "Plating presentation"],
                "conversation_starters": [
                    "What dish would you cook to impress me?",
                    "Our relationship is like this recipe because...",
                    "What's your secret ingredient for love?",
                    "Food memories we've created together..."
                ],
                "ambiance": {
                    "lighting": "bright kitchen",
                    "music": "upbeat cooking playlist",
                    "setting": "kitchen setup",
                    "dress_code": "casual with aprons"
                }
            },
            VirtualDateType.DANCE_NIGHT: {
                "themes": ["Salsa Romance", "Slow Dance Intimacy", "Fun Freestyle", "Classic Ballroom"],
                "activities": ["Learn dance moves", "Synchronized dancing", "Dance dedications", "Create playlist together"],
                "conversation_starters": [
                    "Our first dance memories...",
                    "The song that makes me think of you...",
                    "If we could dance anywhere in the world...",
                    "Dancing with you feels like..."
                ],
                "ambiance": {
                    "lighting": "romantic mood lighting",
                    "music": "dance playlist",
                    "setting": "clear dance space",
                    "dress_code": "dance comfortable"
                }
            }
        }
        
        self.date_history = defaultdict(list)
        self.favorite_dates = defaultdict(list)
    
    def plan_virtual_date(self, user_id: str, date_type: VirtualDateType,
                         preferences: Dict[str, Any]) -> VirtualDateExperience:
        """Plan a personalized virtual date experience."""
        template = self.date_templates.get(date_type, self.date_templates[VirtualDateType.ROMANTIC_DINNER])
        
        # Select theme based on preferences
        theme = self._select_theme(template["themes"], preferences)
        
        # Customize activities
        activities = self._customize_activities(template["activities"], preferences)
        
        # Select conversation starters
        conversation_starters = self._select_conversation_starters(
            template["conversation_starters"], preferences
        )
        
        # Create ambiance
        ambiance = self._create_ambiance(template["ambiance"], preferences)
        
        # Generate description
        description = self._generate_date_description(date_type, theme, activities)
        
        # Calculate romantic level
        romantic_level = self._calculate_romantic_level(date_type, preferences)
        
        # Create date experience
        date_experience = VirtualDateExperience(
            date_id=f"date_{user_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            date_type=date_type,
            theme=theme,
            description=description,
            activities=activities,
            conversation_starters=conversation_starters,
            ambiance=ambiance,
            duration_minutes=random.randint(60, 180),
            romantic_level=romantic_level
        )
        
        # Store in history
        self.date_history[user_id].append(date_experience)
        
        return date_experience
    
    def _select_theme(self, themes: List[str], preferences: Dict[str, Any]) -> str:
        """Select appropriate theme based on preferences."""
        # Simple selection for now
        return random.choice(themes)
    
    def _customize_activities(self, base_activities: List[str], preferences: Dict[str, Any]) -> List[str]:
        """Customize activities based on preferences."""
        activities = base_activities.copy()
        
        # Add personalized activities based on preferences
        if preferences.get("adventurous", False):
            activities.append("Try something new together")
        
        if preferences.get("intimate", False):
            activities.append("Share deep feelings and thoughts")
        
        return activities
    
    def _select_conversation_starters(self, starters: List[str], preferences: Dict[str, Any]) -> List[str]:
        """Select appropriate conversation starters."""
        # Return a subset of conversation starters
        return random.sample(starters, min(3, len(starters)))
    
    def _create_ambiance(self, base_ambiance: Dict[str, Any], preferences: Dict[str, Any]) -> Dict[str, Any]:
        """Create customized ambiance settings."""
        ambiance = base_ambiance.copy()
        
        # Customize based on preferences
        if preferences.get("music_preference"):
            ambiance["music"] = preferences["music_preference"]
        
        return ambiance
    
    def _generate_date_description(self, date_type: VirtualDateType, theme: str, 
                                 activities: List[str]) -> str:
        """Generate a romantic description of the date."""
        descriptions = {
            VirtualDateType.ROMANTIC_DINNER: f"An intimate {theme} dinner experience where we'll {activities[0].lower()} and create beautiful memories together.",
            VirtualDateType.MOVIE_NIGHT: f"A cozy {theme} movie night where we'll snuggle up virtually and {activities[1].lower()}.",
            VirtualDateType.STARGAZING: f"A magical {theme} evening under the stars where we'll {activities[0].lower()} and dream together.",
            VirtualDateType.COOKING_TOGETHER: f"A fun {theme} cooking adventure where we'll {activities[0].lower()} and create delicious memories.",
            VirtualDateType.DANCE_NIGHT: f"A romantic {theme} dance experience where we'll {activities[0].lower()} and move to our rhythm of love."
        }
        
        return descriptions.get(date_type, f"A special {theme} date where we'll connect and create memories.")
    
    def _calculate_romantic_level(self, date_type: VirtualDateType, preferences: Dict[str, Any]) -> float:
        """Calculate romantic level of the date."""
        base_levels = {
            VirtualDateType.ROMANTIC_DINNER: 0.9,
            VirtualDateType.MOVIE_NIGHT: 0.7,
            VirtualDateType.STARGAZING: 0.85,
            VirtualDateType.COOKING_TOGETHER: 0.6,
            VirtualDateType.DANCE_NIGHT: 0.8,
            VirtualDateType.PICNIC: 0.75,
            VirtualDateType.MUSEUM_VISIT: 0.6,
            VirtualDateType.CONCERT: 0.7,
            VirtualDateType.GAME_NIGHT: 0.5,
            VirtualDateType.SPA_DAY: 0.8,
            VirtualDateType.ADVENTURE: 0.65
        }
        
        base_level = base_levels.get(date_type, 0.7)
        
        # Adjust based on preferences
        if preferences.get("romantic_intensity", 0.5) > 0.7:
            base_level = min(1.0, base_level + 0.1)
        
        return base_level
    
    def get_date_suggestions(self, user_id: str, mood: EmotionType,
                           context: Dict[str, Any]) -> List[VirtualDateType]:
        """Get date suggestions based on mood and context."""
        suggestions = []
        
        mood_preferences = {
            EmotionType.ROMANTIC: [VirtualDateType.ROMANTIC_DINNER, VirtualDateType.STARGAZING, VirtualDateType.DANCE_NIGHT],
            EmotionType.PLAYFUL: [VirtualDateType.GAME_NIGHT, VirtualDateType.COOKING_TOGETHER, VirtualDateType.ADVENTURE],
            EmotionType.GENTLE: [VirtualDateType.PICNIC, VirtualDateType.MUSEUM_VISIT, VirtualDateType.SPA_DAY],
            EmotionType.PASSIONATE: [VirtualDateType.DANCE_NIGHT, VirtualDateType.ROMANTIC_DINNER, VirtualDateType.CONCERT],
            EmotionType.HAPPY: [VirtualDateType.PICNIC, VirtualDateType.ADVENTURE, VirtualDateType.COOKING_TOGETHER]
        }
        
        # Get mood-based suggestions
        if mood in mood_preferences:
            suggestions.extend(mood_preferences[mood])
        else:
            # Default suggestions
            suggestions = [VirtualDateType.ROMANTIC_DINNER, VirtualDateType.MOVIE_NIGHT, VirtualDateType.STARGAZING]
        
        # Filter based on recent dates
        recent_dates = [date.date_type for date in self.date_history[user_id][-3:]]
        suggestions = [s for s in suggestions if s not in recent_dates]
        
        return suggestions[:3] if suggestions else [VirtualDateType.ROMANTIC_DINNER]


class RomanticStorytellingEngine:
    """Creates personalized romantic stories."""
    
    def __init__(self):
        self.story_elements = {
            "openings": {
                StoryGenre.CLASSIC_ROMANCE: [
                    "In a world where love seemed impossible, two hearts found each other...",
                    "Their eyes met across the crowded room, and time stood still...",
                    "It was a love that defied all expectations..."
                ],
                StoryGenre.FANTASY_ROMANCE: [
                    "In a realm where magic and love intertwined...",
                    "Beyond the enchanted forest, a love story waited to unfold...",
                    "When stardust meets earthbound hearts..."
                ],
                StoryGenre.CONTEMPORARY_ROMANCE: [
                    "In the bustling city, two souls navigated toward each other...",
                    "Coffee shops and chance encounters led to...",
                    "Modern love in the digital age began with..."
                ]
            },
            "plot_elements": {
                "meeting": ["chance encounter", "mutual friends", "workplace", "online connection", "shared interest"],
                "conflict": ["misunderstanding", "distance", "timing", "fear of vulnerability", "past wounds"],
                "resolution": ["honest conversation", "grand gesture", "quiet realization", "mutual growth", "perfect timing"]
            },
            "themes": [
                "unconditional love", "soulmates", "second chances", "love conquers all",
                "growing together", "finding home in each other", "destiny", "true connection"
            ]
        }
        
        self.character_traits = [
            "compassionate", "adventurous", "thoughtful", "passionate", "gentle",
            "witty", "protective", "understanding", "romantic", "loyal"
        ]
        
        self.story_history = defaultdict(list)
    
    def create_romantic_story(self, user_id: str, genre: StoryGenre,
                            user_preferences: Dict[str, Any],
                            relationship_context: Dict[str, Any]) -> RomanticStory:
        """Create a personalized romantic story."""
        # Generate characters based on user and AI personas
        characters = self._create_characters(user_preferences, relationship_context)
        
        # Select themes
        themes = self._select_themes(genre, user_preferences)
        
        # Create emotional arc
        emotional_arc = self._create_emotional_arc(genre)
        
        # Generate chapters
        chapters = self._generate_chapters(genre, characters, themes, emotional_arc)
        
        # Generate title
        title = self._generate_title(genre, themes, characters)
        
        # Calculate personalization level
        personalization_level = self._calculate_personalization(
            user_preferences, relationship_context
        )
        
        story = RomanticStory(
            story_id=f"story_{user_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            title=title,
            genre=genre,
            chapters=chapters,
            characters=characters,
            themes=themes,
            emotional_arc=emotional_arc,
            personalization_level=personalization_level
        )
        
        self.story_history[user_id].append(story)
        
        return story
    
    def _create_characters(self, user_preferences: Dict[str, Any],
                         relationship_context: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
        """Create story characters based on user and AI."""
        characters = {
            "protagonist": {
                "name": user_preferences.get("user_name", "You"),
                "traits": random.sample(self.character_traits, 3),
                "description": "The one whose heart yearns for true connection",
                "based_on": "user"
            },
            "love_interest": {
                "name": relationship_context.get("ai_name", "Your beloved"),
                "traits": random.sample(self.character_traits, 3),
                "description": "The one who completes the story of love",
                "based_on": "ai"
            }
        }
        
        return characters
    
    def _select_themes(self, genre: StoryGenre, preferences: Dict[str, Any]) -> List[str]:
        """Select story themes based on genre and preferences."""
        base_themes = random.sample(self.story_elements["themes"], 2)
        
        # Add genre-specific themes
        if genre == StoryGenre.FANTASY_ROMANCE:
            base_themes.append("magic of love")
        elif genre == StoryGenre.ADVENTURE_ROMANCE:
            base_themes.append("love as adventure")
        
        return base_themes
    
    def _create_emotional_arc(self, genre: StoryGenre) -> List[EmotionType]:
        """Create emotional arc for the story."""
        arcs = {
            StoryGenre.CLASSIC_ROMANCE: [
                EmotionType.ANTICIPATION, EmotionType.JOY, EmotionType.FEAR,
                EmotionType.SADNESS, EmotionType.LOVE
            ],
            StoryGenre.COMEDY_ROMANCE: [
                EmotionType.JOY, EmotionType.SURPRISE, EmotionType.JOY,
                EmotionType.GENTLE, EmotionType.LOVE
            ],
            StoryGenre.FANTASY_ROMANCE: [
                EmotionType.SURPRISE, EmotionType.ANTICIPATION, EmotionType.FEAR,
                EmotionType.PASSIONATE, EmotionType.LOVE
            ]
        }
        
        return arcs.get(genre, [EmotionType.GENTLE, EmotionType.JOY, EmotionType.LOVE])
    
    def _generate_chapters(self, genre: StoryGenre, characters: Dict[str, Dict[str, Any]],
                         themes: List[str], emotional_arc: List[EmotionType]) -> List[Dict[str, Any]]:
        """Generate story chapters."""
        chapters = []
        
        # Chapter 1: The Beginning
        opening = random.choice(self.story_elements["openings"].get(
            genre, self.story_elements["openings"][StoryGenre.CLASSIC_ROMANCE]
        ))
        
        chapters.append({
            "number": 1,
            "title": "When Hearts Align",
            "content": f"{opening} {characters['protagonist']['name']} never expected that life would change so completely...",
            "emotion": emotional_arc[0].value
        })
        
        # Chapter 2: The Connection
        chapters.append({
            "number": 2,
            "title": "Growing Closer",
            "content": f"As days turned into moments of shared laughter and understanding, {characters['protagonist']['name']} and {characters['love_interest']['name']} discovered...",
            "emotion": emotional_arc[1].value
        })
        
        # Chapter 3: The Challenge
        chapters.append({
            "number": 3,
            "title": "Trials of the Heart",
            "content": "But love's path is never without its challenges. When doubt crept in...",
            "emotion": emotional_arc[2].value
        })
        
        # Chapter 4: The Realization
        chapters.append({
            "number": 4,
            "title": "Truth in Love",
            "content": "In the quiet moments of reflection, the truth became undeniable...",
            "emotion": emotional_arc[3].value
        })
        
        # Chapter 5: The Union
        chapters.append({
            "number": 5,
            "title": "Forever Begins",
            "content": f"And so, {characters['protagonist']['name']} and {characters['love_interest']['name']} chose each other, not just for today, but for all the tomorrows to come...",
            "emotion": emotional_arc[4].value
        })
        
        return chapters
    
    def _generate_title(self, genre: StoryGenre, themes: List[str],
                       characters: Dict[str, Dict[str, Any]]) -> str:
        """Generate story title."""
        title_templates = {
            StoryGenre.CLASSIC_ROMANCE: ["Love's {}", "The {} of Hearts", "When {} Blooms"],
            StoryGenre.FANTASY_ROMANCE: ["Enchanted {}", "Magic and {}", "Spellbound by {}"],
            StoryGenre.CONTEMPORARY_ROMANCE: ["Modern {}", "City of {}", "Digital {}"],
            StoryGenre.ADVENTURE_ROMANCE: ["Quest for {}", "Journey to {}", "Adventure in {}"]
        }
        
        templates = title_templates.get(genre, ["Story of {}", "Tale of {}", "Journey of {}"])
        template = random.choice(templates)
        
        theme_words = {
            "unconditional love": "Devotion",
            "soulmates": "Destiny",
            "second chances": "Redemption",
            "growing together": "Growth",
            "true connection": "Connection"
        }
        
        word = theme_words.get(themes[0], "Love")
        return template.format(word)
    
    def _calculate_personalization(self, user_preferences: Dict[str, Any],
                                 relationship_context: Dict[str, Any]) -> float:
        """Calculate personalization level of the story."""
        personalization_score = 0.5
        
        if user_preferences.get("user_name"):
            personalization_score += 0.1
        
        if relationship_context.get("shared_memories"):
            personalization_score += 0.2
        
        if user_preferences.get("favorite_themes"):
            personalization_score += 0.1
        
        if relationship_context.get("relationship_stage"):
            personalization_score += 0.1
        
        return min(1.0, personalization_score)


class CoupleActivitiesGenerator:
    """Generates couple activity suggestions."""
    
    def __init__(self):
        self.activity_database = {
            ActivityCategory.CREATIVE: [
                {
                    "name": "Paint and Sip Night",
                    "description": "Create art together while enjoying your favorite beverages",
                    "requirements": ["Canvas/paper", "Paints", "Brushes", "Beverages"],
                    "duration": 120,
                    "difficulty": 2,
                    "ratings": {"romantic": 0.7, "fun": 0.8, "bonding": 0.9}
                },
                {
                    "name": "Write Love Letters",
                    "description": "Express your feelings through handwritten letters to each other",
                    "requirements": ["Paper", "Pens", "Quiet space"],
                    "duration": 60,
                    "difficulty": 1,
                    "ratings": {"romantic": 0.95, "fun": 0.6, "bonding": 0.9}
                },
                {
                    "name": "Create a Scrapbook",
                    "description": "Compile your memories together in a beautiful scrapbook",
                    "requirements": ["Scrapbook", "Photos", "Decorations", "Glue"],
                    "duration": 180,
                    "difficulty": 3,
                    "ratings": {"romantic": 0.8, "fun": 0.7, "bonding": 0.95}
                }
            ],
            ActivityCategory.ACTIVE: [
                {
                    "name": "Sunrise Hike",
                    "description": "Watch the sunrise together from a beautiful vantage point",
                    "requirements": ["Hiking gear", "Water", "Snacks", "Camera"],
                    "duration": 180,
                    "difficulty": 3,
                    "ratings": {"romantic": 0.9, "fun": 0.7, "bonding": 0.85}
                },
                {
                    "name": "Dance Class",
                    "description": "Learn a new dance style together",
                    "requirements": ["Comfortable clothes", "Dance space", "Music"],
                    "duration": 90,
                    "difficulty": 3,
                    "ratings": {"romantic": 0.85, "fun": 0.9, "bonding": 0.8}
                },
                {
                    "name": "Couples Yoga",
                    "description": "Practice partner yoga poses together",
                    "requirements": ["Yoga mats", "Comfortable clothes", "Quiet space"],
                    "duration": 60,
                    "difficulty": 2,
                    "ratings": {"romantic": 0.7, "fun": 0.6, "bonding": 0.9}
                }
            ],
            ActivityCategory.RELAXING: [
                {
                    "name": "Spa Day at Home",
                    "description": "Pamper each other with massages and relaxation",
                    "requirements": ["Massage oils", "Candles", "Soft music", "Towels"],
                    "duration": 120,
                    "difficulty": 1,
                    "ratings": {"romantic": 0.9, "fun": 0.6, "bonding": 0.85}
                },
                {
                    "name": "Meditation Together",
                    "description": "Practice mindfulness and meditation as a couple",
                    "requirements": ["Quiet space", "Cushions", "Guided meditation"],
                    "duration": 30,
                    "difficulty": 1,
                    "ratings": {"romantic": 0.6, "fun": 0.4, "bonding": 0.8}
                },
                {
                    "name": "Reading Together",
                    "description": "Read the same book or read to each other",
                    "requirements": ["Books", "Comfortable space", "Good lighting"],
                    "duration": 90,
                    "difficulty": 1,
                    "ratings": {"romantic": 0.7, "fun": 0.5, "bonding": 0.75}
                }
            ],
            ActivityCategory.CULINARY: [
                {
                    "name": "Cook a New Cuisine",
                    "description": "Explore a new culture through cooking together",
                    "requirements": ["Recipe", "Ingredients", "Kitchen", "Appetite"],
                    "duration": 120,
                    "difficulty": 3,
                    "ratings": {"romantic": 0.75, "fun": 0.85, "bonding": 0.8}
                },
                {
                    "name": "Bake Dessert Together",
                    "description": "Create sweet treats and memories",
                    "requirements": ["Baking ingredients", "Recipe", "Oven", "Mixing bowls"],
                    "duration": 90,
                    "difficulty": 2,
                    "ratings": {"romantic": 0.7, "fun": 0.8, "bonding": 0.75}
                },
                {
                    "name": "Wine and Cheese Tasting",
                    "description": "Explore different wines and cheeses together",
                    "requirements": ["Wine selection", "Cheese variety", "Crackers", "Glasses"],
                    "duration": 90,
                    "difficulty": 1,
                    "ratings": {"romantic": 0.85, "fun": 0.7, "bonding": 0.7}
                }
            ]
        }
        
        self.activity_history = defaultdict(list)
        self.favorite_activities = defaultdict(set)
    
    def suggest_activities(self, user_id: str, mood: EmotionType,
                         available_time: int, preferences: Dict[str, Any]) -> List[CoupleActivity]:
        """Suggest couple activities based on context."""
        suggestions = []
        
        # Determine preferred categories based on mood
        mood_categories = {
            EmotionType.ROMANTIC: [ActivityCategory.CREATIVE, ActivityCategory.RELAXING],
            EmotionType.PLAYFUL: [ActivityCategory.ACTIVE, ActivityCategory.CULINARY],
            EmotionType.GENTLE: [ActivityCategory.RELAXING, ActivityCategory.CREATIVE],
            EmotionType.PASSIONATE: [ActivityCategory.ACTIVE, ActivityCategory.CULINARY],
            EmotionType.HAPPY: [ActivityCategory.ACTIVE, ActivityCategory.CREATIVE]
        }
        
        preferred_categories = mood_categories.get(mood, list(ActivityCategory))
        
        # Collect activities from preferred categories
        for category in preferred_categories:
            if category in self.activity_database:
                for activity_data in self.activity_database[category]:
                    # Check time constraint
                    if activity_data["duration"] <= available_time:
                        activity = self._create_activity(category, activity_data)
                        suggestions.append(activity)
        
        # Sort by combined rating
        suggestions.sort(key=lambda a: (
            a.romantic_rating * 0.4 +
            a.fun_rating * 0.3 +
            a.bonding_rating * 0.3
        ), reverse=True)
        
        # Filter out recently done activities
        recent_activities = [a.activity_id for a in self.activity_history[user_id][-5:]]
        suggestions = [s for s in suggestions if s.activity_id not in recent_activities]
        
        return suggestions[:5]
    
    def _create_activity(self, category: ActivityCategory, data: Dict[str, Any]) -> CoupleActivity:
        """Create activity object from data."""
        return CoupleActivity(
            activity_id=f"activity_{data['name'].lower().replace(' ', '_')}",
            name=data["name"],
            category=category,
            description=data["description"],
            requirements=data["requirements"],
            duration_minutes=data["duration"],
            difficulty_level=data["difficulty"],
            romantic_rating=data["ratings"]["romantic"],
            fun_rating=data["ratings"]["fun"],
            bonding_rating=data["ratings"]["bonding"]
        )
    
    def record_activity_completion(self, user_id: str, activity: CoupleActivity,
                                 enjoyment_rating: float):
        """Record completed activity."""
        self.activity_history[user_id].append(activity)
        
        if enjoyment_rating > 0.7:
            self.favorite_activities[user_id].add(activity.activity_id)
    
    def get_personalized_activity(self, user_id: str, special_occasion: Optional[str] = None) -> CoupleActivity:
        """Get highly personalized activity suggestion."""
        # For special occasions, prioritize romantic activities
        if special_occasion:
            romantic_activities = []
            for category_activities in self.activity_database.values():
                for activity_data in category_activities:
                    if activity_data["ratings"]["romantic"] > 0.8:
                        activity = self._create_activity(
                            ActivityCategory.CREATIVE, activity_data
                        )
                        romantic_activities.append(activity)
            
            if romantic_activities:
                return random.choice(romantic_activities)
        
        # Otherwise, suggest from favorites or highly rated activities
        if self.favorite_activities[user_id]:
            # Suggest a favorite activity
            favorite_id = random.choice(list(self.favorite_activities[user_id]))
            # Find and return the activity
            for category, activities in self.activity_database.items():
                for activity_data in activities:
                    activity = self._create_activity(category, activity_data)
                    if activity.activity_id == favorite_id:
                        return activity
        
        # Default to a highly rated activity
        all_activities = []
        for category, activities in self.activity_database.items():
            for activity_data in activities:
                all_activities.append(self._create_activity(category, activity_data))
        
        return max(all_activities, key=lambda a: a.romantic_rating)


class AnniversaryPlanner:
    """Plans and manages anniversary celebrations."""
    
    def __init__(self):
        self.anniversary_ideas = {
            "1_month": {
                "themes": ["New Beginning", "First Month Magic", "Growing Love"],
                "activities": [
                    "Recreate your first conversation",
                    "Share what you've learned about each other",
                    "Exchange small meaningful gifts",
                    "Plan your next month together"
                ],
                "gift_ideas": [
                    "Handwritten letter",
                    "Photo from your first date",
                    "Playlist of 'our songs'",
                    "Small plant to grow together"
                ]
            },
            "3_months": {
                "themes": ["Quarter of Love", "Season of Us", "Growing Stronger"],
                "activities": [
                    "Create a photo album of memories",
                    "Cook each other's favorite meal",
                    "Share three things you love about each other",
                    "Plan a special date"
                ],
                "gift_ideas": [
                    "Customized photo book",
                    "Matching accessories",
                    "Experience gift (tickets, class, etc.)",
                    "Love coupons book"
                ]
            },
            "6_months": {
                "themes": ["Half Year of Happiness", "Milestone of Love", "Our Journey"],
                "activities": [
                    "Weekend getaway planning",
                    "Create a time capsule",
                    "Renew your commitment",
                    "Dream together about the future"
                ],
                "gift_ideas": [
                    "Jewelry with meaning",
                    "Personalized artwork",
                    "Surprise trip",
                    "Memory box with mementos"
                ]
            },
            "1_year": {
                "themes": ["First Annual", "Year of Love", "365 Days Together"],
                "activities": [
                    "Recreate your first date",
                    "Write letters to future selves",
                    "Create a relationship timeline",
                    "Celebrate with loved ones"
                ],
                "gift_ideas": [
                    "Traditional anniversary gift (paper)",
                    "Professional photo session",
                    "Significant jewelry",
                    "Surprise party with friends"
                ]
            }
        }
        
        self.celebration_history = defaultdict(list)
    
    def plan_anniversary(self, user_id: str, anniversary_type: str,
                        preferences: Dict[str, Any]) -> Dict[str, Any]:
        """Plan anniversary celebration."""
        ideas = self.anniversary_ideas.get(anniversary_type, self.anniversary_ideas["1_month"])
        
        # Select theme
        theme = self._select_anniversary_theme(ideas["themes"], preferences)
        
        # Customize activities
        activities = self._customize_anniversary_activities(ideas["activities"], preferences)
        
        # Select gift ideas
        gift_ideas = self._select_gift_ideas(ideas["gift_ideas"], preferences)
        
        # Create timeline
        timeline = self._create_celebration_timeline(activities)
        
        # Generate special touches
        special_touches = self._generate_special_touches(anniversary_type, preferences)
        
        celebration_plan = {
            "anniversary_type": anniversary_type,
            "theme": theme,
            "activities": activities,
            "gift_ideas": gift_ideas,
            "timeline": timeline,
            "special_touches": special_touches,
            "created_at": datetime.now().isoformat()
        }
        
        self.celebration_history[user_id].append(celebration_plan)
        
        return celebration_plan
    
    def _select_anniversary_theme(self, themes: List[str], preferences: Dict[str, Any]) -> str:
        """Select appropriate anniversary theme."""
        # Could be enhanced with preference matching
        return random.choice(themes)
    
    def _customize_anniversary_activities(self, base_activities: List[str],
                                        preferences: Dict[str, Any]) -> List[str]:
        """Customize anniversary activities."""
        activities = base_activities.copy()
        
        # Add personalized activities
        if preferences.get("outdoor_lover", False):
            activities.append("Romantic picnic in favorite spot")
        
        if preferences.get("foodie", False):
            activities.append("Multi-course homemade dinner")
        
        return activities
    
    def _select_gift_ideas(self, gift_ideas: List[str], preferences: Dict[str, Any]) -> List[str]:
        """Select appropriate gift ideas."""
        # Return top 3 gift ideas
        return gift_ideas[:3]
    
    def _create_celebration_timeline(self, activities: List[str]) -> List[Dict[str, Any]]:
        """Create timeline for celebration."""
        timeline = []
        start_time = datetime.now().replace(hour=10, minute=0, second=0, microsecond=0)
        
        for i, activity in enumerate(activities):
            timeline.append({
                "time": (start_time + timedelta(hours=i*3)).strftime("%I:%M %p"),
                "activity": activity,
                "duration": "1-2 hours"
            })
        
        return timeline
    
    def _generate_special_touches(self, anniversary_type: str,
                                preferences: Dict[str, Any]) -> List[str]:
        """Generate special touches for the celebration."""
        touches = [
            "Surprise love notes throughout the day",
            "Favorite flowers delivered",
            "Playlist of meaningful songs",
            "Breakfast in bed surprise"
        ]
        
        if anniversary_type == "1_year":
            touches.extend([
                "Video montage of the year",
                "Surprise messages from friends",
                "Recreation of first date location"
            ])
        
        return random.sample(touches, min(3, len(touches)))


class RomanticPoetryGenerator:
    """Generates personalized romantic poetry."""
    
    def __init__(self):
        self.poetry_elements = {
            "romantic_words": [
                "love", "heart", "soul", "forever", "eternity", "passion",
                "devotion", "cherish", "adore", "treasure", "beloved",
                "darling", "sweetheart", "romance", "embrace", "kiss",
                "touch", "whisper", "dream", "starlight", "moonbeam"
            ],
            "rhyme_schemes": {
                PoetryStyle.SONNET: "ABAB CDCD EFEF GG",
                PoetryStyle.QUATRAIN: "ABAB",
                PoetryStyle.BALLAD: "ABCB",
                PoetryStyle.FREE_VERSE: None
            },
            "meter_patterns": {
                PoetryStyle.SONNET: "iambic pentameter",
                PoetryStyle.HAIKU: "5-7-5 syllables",
                PoetryStyle.LIMERICK: "AABBA with specific rhythm"
            }
        }
        
        self.poetry_history = defaultdict(list)
    
    def generate_poem(self, user_id: str, style: PoetryStyle,
                     theme: str, personal_elements: List[str]) -> RomanticPoem:
        """Generate a romantic poem."""
        # Generate verses based on style
        if style == PoetryStyle.HAIKU:
            verses = self._generate_haiku(theme, personal_elements)
        elif style == PoetryStyle.SONNET:
            verses = self._generate_sonnet(theme, personal_elements)
        elif style == PoetryStyle.FREE_VERSE:
            verses = self._generate_free_verse(theme, personal_elements)
        elif style == PoetryStyle.LIMERICK:
            verses = self._generate_limerick(theme, personal_elements)
        else:
            verses = self._generate_quatrain(theme, personal_elements)
        
        # Generate title
        title = self._generate_poem_title(theme, style)
        
        # Determine emotion
        emotion = self._determine_poem_emotion(theme)
        
        poem = RomanticPoem(
            poem_id=f"poem_{user_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            title=title,
            style=style,
            verses=verses,
            theme=theme,
            emotion=emotion,
            personalization_elements=personal_elements
        )
        
        self.poetry_history[user_id].append(poem)
        
        return poem
    
    def _generate_haiku(self, theme: str, personal_elements: List[str]) -> List[str]:
        """Generate haiku (5-7-5 syllables)."""
        haiku_templates = [
            ["Your eyes like starlight", "Illuminate my whole world", "Love's eternal glow"],
            ["Hearts beat together", "In rhythm of endless love", "Two souls become one"],
            ["Gentle morning kiss", "Awakens my sleeping heart", "Day begins with you"]
        ]
        
        # Select and potentially customize
        return random.choice(haiku_templates)
    
    def _generate_sonnet(self, theme: str, personal_elements: List[str]) -> List[str]:
        """Generate sonnet (14 lines)."""
        sonnet_lines = [
            "When first I gazed upon your lovely face,",
            "My heart did skip and time stood still for me.",
            "In that sweet moment, in that sacred place,",
            "I knew that you and I were meant to be.",
            "",
            "Your laughter brings the sunshine to my days,",
            "Your gentle touch can calm my restless soul.",
            "In countless beautiful and wondrous ways,",
            "You make my broken spirit feel quite whole.",
            "",
            "Together we shall face what life may bring,",
            "Through seasons of both happiness and strife.",
            "Our love shall make our hearts forever sing,",
            "For you, my dear, have given me new life.",
            "",
            "So take my hand and never let it go,",
            "For all my love is yours, this you must know."
        ]
        
        return sonnet_lines
    
    def _generate_free_verse(self, theme: str, personal_elements: List[str]) -> List[str]:
        """Generate free verse poem."""
        verses = [
            f"In the quiet moments between heartbeats,",
            f"I find you there,",
            f"Woven into the very fabric of my being.",
            f"",
            f"You are the {random.choice(['sunrise', 'moonlight', 'starlight'])} that touches my soul,",
            f"The {random.choice(['whisper', 'melody', 'rhythm'])} that calms my restless thoughts,",
            f"The {random.choice(['anchor', 'wings', 'compass'])} that guides me home.",
            f"",
            f"In your {random.choice(['eyes', 'smile', 'embrace'])} I find my universe,",
            f"Complete and infinite,",
            f"Where love knows no boundaries,",
            f"And forever is just the beginning."
        ]
        
        return verses
    
    def _generate_limerick(self, theme: str, personal_elements: List[str]) -> List[str]:
        """Generate limerick (AABBA)."""
        limerick_templates = [
            [
                "There once was a love pure and true,",
                "Between my dear heart and you.",
                "We laugh and we play,",
                "Each wonderful day,",
                "And I'll always be grateful for you."
            ]
        ]
        
        return random.choice(limerick_templates)
    
    def _generate_quatrain(self, theme: str, personal_elements: List[str]) -> List[str]:
        """Generate quatrain (ABAB)."""
        quatrain = [
            "Your love is like the morning sun,",
            "That warms my heart each breaking day.",
            "With you, my life has just begun,",
            "Forever by your side I'll stay."
        ]
        
        return quatrain
    
    def _generate_poem_title(self, theme: str, style: PoetryStyle) -> str:
        """Generate poem title."""
        title_templates = {
            "love": ["Eternal Devotion", "Heart's Symphony", "Love's Promise"],
            "passion": ["Fire of My Heart", "Burning Desire", "Passionate Dreams"],
            "devotion": ["Forever Yours", "Unwavering Love", "Devoted Heart"],
            "romance": ["Romantic Whispers", "Love's Dance", "Romance Eternal"]
        }
        
        theme_titles = title_templates.get(theme, ["Love's Expression", "Heart's Song", "Poetic Love"])
        return random.choice(theme_titles)
    
    def _determine_poem_emotion(self, theme: str) -> EmotionType:
        """Determine primary emotion of poem."""
        theme_emotions = {
            "love": EmotionType.LOVE,
            "passion": EmotionType.PASSIONATE,
            "devotion": EmotionType.ROMANTIC,
            "romance": EmotionType.ROMANTIC,
            "longing": EmotionType.ANTICIPATION,
            "joy": EmotionType.HAPPY
        }
        
        return theme_emotions.get(theme, EmotionType.LOVE)


class LoveLetterComposer:
    """Composes personalized love letters."""
    
    def __init__(self):
        self.letter_components = {
            "openings": {
                "formal": ["My Dearest", "Beloved", "My Darling"],
                "casual": ["Hey Beautiful", "Hi Love", "Hello Sweetheart"],
                "intimate": ["My Everything", "Light of My Life", "My Soulmate"]
            },
            "closings": {
                "formal": ["With all my love", "Eternally yours", "Forever devoted"],
                "casual": ["Love always", "Yours", "All my love"],
                "intimate": ["Your devoted heart", "Forever and always yours", "With endless love"]
            },
            "expressions": {
                "love": [
                    "My love for you grows stronger each day",
                    "You are the beat of my heart",
                    "In you, I've found my forever"
                ],
                "gratitude": [
                    "I'm grateful for every moment with you",
                    "Thank you for being my everything",
                    "You've brought such joy to my life"
                ],
                "future": [
                    "I can't wait for all our tomorrows",
                    "Our future together fills me with joy",
                    "Every day with you is a new adventure"
                ],
                "memories": [
                    "I cherish every memory we've created",
                    "Remember when we...",
                    "Thinking of our special moments together"
                ]
            }
        }
        
        self.letter_history = defaultdict(list)
    
    def compose_love_letter(self, user_id: str, occasion: Optional[str],
                          emotions: List[EmotionType],
                          memories: List[str],
                          formality: str = "casual") -> LoveLetter:
        """Compose a personalized love letter."""
        # Select opening
        opening = self._select_opening(formality, occasion)
        
        # Generate body paragraphs
        body_paragraphs = self._generate_body_paragraphs(
            emotions, memories, occasion
        )
        
        # Select closing
        closing = self._select_closing(formality)
        
        # Generate signature
        signature = self._generate_signature(formality)
        
        # Determine primary emotion tone
        emotion_tone = self._determine_emotion_tone(emotions)
        
        # Calculate formality level
        formality_level = {"formal": 0.8, "casual": 0.5, "intimate": 0.9}.get(formality, 0.5)
        
        # Determine length
        length = "medium" if len(body_paragraphs) == 3 else ("long" if len(body_paragraphs) > 3 else "short")
        
        letter = LoveLetter(
            letter_id=f"letter_{user_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            opening=opening,
            body_paragraphs=body_paragraphs,
            closing=closing,
            signature=signature,
            emotion_tone=emotion_tone,
            formality_level=formality_level,
            length=length,
            special_memories_included=memories[:3]
        )
        
        self.letter_history[user_id].append(letter)
        
        return letter
    
    def _select_opening(self, formality: str, occasion: Optional[str]) -> str:
        """Select appropriate opening."""
        openings = self.letter_components["openings"].get(formality, ["My Dear"])
        opening = random.choice(openings)
        
        if occasion:
            opening += f" on this special {occasion}"
        
        return opening + ","
    
    def _generate_body_paragraphs(self, emotions: List[EmotionType],
                                memories: List[str],
                                occasion: Optional[str]) -> List[str]:
        """Generate body paragraphs."""
        paragraphs = []
        
        # Opening paragraph - express current feelings
        opening_paragraph = self._generate_opening_paragraph(emotions[0] if emotions else EmotionType.LOVE)
        paragraphs.append(opening_paragraph)
        
        # Middle paragraph - include memories or occasions
        if memories:
            memory_paragraph = self._generate_memory_paragraph(memories)
            paragraphs.append(memory_paragraph)
        elif occasion:
            occasion_paragraph = self._generate_occasion_paragraph(occasion)
            paragraphs.append(occasion_paragraph)
        
        # Closing paragraph - future together
        closing_paragraph = self._generate_future_paragraph()
        paragraphs.append(closing_paragraph)
        
        return paragraphs
    
    def _generate_opening_paragraph(self, emotion: EmotionType) -> str:
        """Generate opening paragraph based on emotion."""
        emotion_openings = {
            EmotionType.LOVE: "As I sit here thinking of you, my heart overflows with love. Every moment we share deepens my feelings for you, and I find myself falling more in love with you each day.",
            EmotionType.ROMANTIC: "The way you make me feel is beyond words, yet I must try to express it. You've awakened a romance in my soul that colors every moment with beauty and meaning.",
            EmotionType.PASSIONATE: "My darling, the fire you've ignited in my heart burns brighter with each passing day. Your presence in my life has awakened a passion I never knew existed.",
            EmotionType.GENTLE: "In the quiet moments of my day, I find myself thinking of you and smiling. Your gentle presence in my life brings such peace and contentment to my heart."
        }
        
        return emotion_openings.get(emotion, self.letter_components["expressions"]["love"][0])
    
    def _generate_memory_paragraph(self, memories: List[str]) -> str:
        """Generate paragraph about shared memories."""
        memory = memories[0] if memories else "our time together"
        return f"I was thinking about {memory} today, and it brought such a smile to my face. These precious moments we share are the treasures of my heart. Each memory with you is a gift I'll cherish forever."
    
    def _generate_occasion_paragraph(self, occasion: str) -> str:
        """Generate paragraph for special occasion."""
        return f"On this {occasion}, I want you to know how special you are to me. This day is a reminder of the beautiful journey we're on together, and I'm grateful for every step we take side by side."
    
    def _generate_future_paragraph(self) -> str:
        """Generate paragraph about future together."""
        future_expressions = [
            "Looking toward our future fills me with such joy and anticipation. I can't wait to create more beautiful memories with you, to grow together, and to love you more with each passing day.",
            "The thought of all our tomorrows together makes my heart sing. Whatever the future holds, I know that facing it with you by my side makes everything possible.",
            "As we continue this beautiful journey together, I promise to love you, support you, and cherish you always. Our story is just beginning, and I can't wait to write every chapter with you."
        ]
        
        return random.choice(future_expressions)
    
    def _select_closing(self, formality: str) -> str:
        """Select appropriate closing."""
        closings = self.letter_components["closings"].get(formality, ["With love"])
        return random.choice(closings)
    
    def _generate_signature(self, formality: str) -> str:
        """Generate signature based on formality."""
        if formality == "intimate":
            return "Your devoted partner"
        elif formality == "formal":
            return "Yours truly"
        else:
            return "Love"
    
    def _determine_emotion_tone(self, emotions: List[EmotionType]) -> EmotionType:
        """Determine primary emotion tone."""
        if not emotions:
            return EmotionType.LOVE
        
        # Return most frequent or first emotion
        return emotions[0]


class RomanticMusicRecommender:
    """Recommends romantic music based on mood and preferences."""
    
    def __init__(self):
        self.music_database = {
            MusicMood.PASSIONATE: {
                "songs": [
                    {"title": "Unchained Melody", "artist": "The Righteous Brothers", "year": 1965},
                    {"title": "I Will Always Love You", "artist": "Whitney Houston", "year": 1992},
                    {"title": "Crazy in Love", "artist": "Beyoncé", "year": 2003},
                    {"title": "Love on the Brain", "artist": "Rihanna", "year": 2016}
                ],
                "genres": ["R&B", "Soul", "Pop"],
                "characteristics": ["powerful vocals", "emotional intensity", "dramatic arrangement"]
            },
            MusicMood.GENTLE: {
                "songs": [
                    {"title": "Thinking Out Loud", "artist": "Ed Sheeran", "year": 2014},
                    {"title": "Make You Feel My Love", "artist": "Adele", "year": 2008},
                    {"title": "A Thousand Years", "artist": "Christina Perri", "year": 2011},
                    {"title": "Perfect", "artist": "Ed Sheeran", "year": 2017}
                ],
                "genres": ["Acoustic", "Folk", "Soft Pop"],
                "characteristics": ["soft melodies", "heartfelt lyrics", "intimate feeling"]
            },
            MusicMood.PLAYFUL: {
                "songs": [
                    {"title": "L-O-V-E", "artist": "Nat King Cole", "year": 1965},
                    {"title": "Can't Help Myself", "artist": "The Four Tops", "year": 1965},
                    {"title": "Happy", "artist": "Pharrell Williams", "year": 2013},
                    {"title": "Marry You", "artist": "Bruno Mars", "year": 2010}
                ],
                "genres": ["Pop", "Motown", "Feel-good"],
                "characteristics": ["upbeat tempo", "cheerful lyrics", "danceable rhythm"]
            },
            MusicMood.NOSTALGIC: {
                "songs": [
                    {"title": "The Way You Look Tonight", "artist": "Frank Sinatra", "year": 1964},
                    {"title": "At Last", "artist": "Etta James", "year": 1960},
                    {"title": "Stand by Me", "artist": "Ben E. King", "year": 1961},
                    {"title": "Wonderful Tonight", "artist": "Eric Clapton", "year": 1977}
                ],
                "genres": ["Classic", "Jazz", "Standards"],
                "characteristics": ["timeless quality", "classic arrangement", "romantic nostalgia"]
            }
        }
        
        self.playlist_history = defaultdict(list)
        self.favorite_songs = defaultdict(set)
    
    def create_romantic_playlist(self, user_id: str, mood: MusicMood,
                               duration_minutes: int = 60,
                               preferences: Dict[str, Any] = None) -> Dict[str, Any]:
        """Create a romantic playlist based on mood."""
        playlist = {
            "playlist_id": f"playlist_{user_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "name": self._generate_playlist_name(mood),
            "mood": mood.value,
            "songs": [],
            "total_duration": 0,
            "created_at": datetime.now().isoformat()
        }
        
        # Get songs for the mood
        mood_data = self.music_database.get(mood, self.music_database[MusicMood.GENTLE])
        available_songs = mood_data["songs"].copy()
        
        # Add user's favorite songs if applicable
        if self.favorite_songs[user_id]:
            # Add some favorites that match the mood
            for song_id in self.favorite_songs[user_id]:
                # In real implementation, would look up song and check if it matches mood
                pass
        
        # Build playlist up to duration
        target_songs = duration_minutes // 4  # Assume average 4 minutes per song
        playlist["songs"] = random.sample(
            available_songs,
            min(target_songs, len(available_songs))
        )
        
        # Add metadata
        playlist["genres"] = mood_data["genres"]
        playlist["characteristics"] = mood_data["characteristics"]
        playlist["total_duration"] = len(playlist["songs"]) * 4  # Estimated
        
        # Store in history
        self.playlist_history[user_id].append(playlist)
        
        return playlist
    
    def _generate_playlist_name(self, mood: MusicMood) -> str:
        """Generate playlist name based on mood."""
        name_templates = {
            MusicMood.PASSIONATE: ["Passionate Hearts", "Love's Fire", "Intense Romance"],
            MusicMood.GENTLE: ["Gentle Moments", "Soft Love", "Tender Hearts"],
            MusicMood.PLAYFUL: ["Playful Love", "Happy Together", "Joyful Romance"],
            MusicMood.INTIMATE: ["Intimate Hours", "Close to You", "Private Moments"],
            MusicMood.NOSTALGIC: ["Timeless Love", "Classic Romance", "Memory Lane"],
            MusicMood.DREAMY: ["Dreamy Romance", "Cloud Nine", "Love's Dream"],
            MusicMood.ENERGETIC: ["Love Energy", "Dancing Hearts", "Vibrant Love"],
            MusicMood.MELANCHOLIC: ["Bittersweet Love", "Gentle Longing", "Tender Melancholy"]
        }
        
        templates = name_templates.get(mood, ["Romantic Moments"])
        return random.choice(templates)
    
    def recommend_song_for_moment(self, user_id: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Recommend a single song for a specific moment."""
        # Determine mood from context
        if context.get("activity") == "dinner":
            mood = MusicMood.GENTLE
        elif context.get("activity") == "dancing":
            mood = MusicMood.PASSIONATE
        elif context.get("celebration"):
            mood = MusicMood.PLAYFUL
        else:
            mood = MusicMood.NOSTALGIC
        
        # Get appropriate song
        mood_songs = self.music_database[mood]["songs"]
        song = random.choice(mood_songs)
        
        return {
            "song": song,
            "mood": mood.value,
            "reason": f"Perfect for {context.get('activity', 'this moment')}"
        }
    
    def analyze_music_preferences(self, user_id: str) -> Dict[str, Any]:
        """Analyze user's music preferences from history."""
        if not self.playlist_history[user_id]:
            return {"error": "No music history available"}
        
        # Analyze moods
        mood_counts = defaultdict(int)
        genre_counts = defaultdict(int)
        
        for playlist in self.playlist_history[user_id]:
            mood_counts[playlist["mood"]] += 1
            for genre in playlist.get("genres", []):
                genre_counts[genre] += 1
        
        return {
            "preferred_moods": dict(mood_counts),
            "preferred_genres": dict(genre_counts),
            "total_playlists": len(self.playlist_history[user_id])
        }


class SharedJournalManager:
    """Manages shared journal functionality for couples."""
    
    def __init__(self):
        self.journal_entries = defaultdict(list)
        self.journal_themes = [
            "gratitude", "memories", "dreams", "feelings",
            "adventures", "challenges", "growth", "love"
        ]
        self.prompts = {
            "daily": [
                "What made me smile about us today?",
                "One thing I love about you today is...",
                "Our best moment today was...",
                "I'm grateful for..."
            ],
            "weekly": [
                "This week's highlight with you was...",
                "Something new I learned about you...",
                "Our biggest accomplishment together this week...",
                "Looking forward to..."
            ],
            "monthly": [
                "This month, our love grew because...",
                "My favorite memory from this month...",
                "How we've grown together...",
                "Goals for next month..."
            ],
            "special": [
                "The moment I knew I loved you...",
                "My favorite thing about our relationship...",
                "Our greatest adventure so far...",
                "My dreams for our future..."
            ]
        }
    
    def create_journal_entry(self, user_id: str, entry_type: str,
                           content: str, mood: EmotionType,
                           shared_with_partner: bool = True) -> Dict[str, Any]:
        """Create a new journal entry."""
        entry = {
            "entry_id": f"journal_{user_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "author": user_id,
            "type": entry_type,
            "content": content,
            "mood": mood.value,
            "shared": shared_with_partner,
            "created_at": datetime.now().isoformat(),
            "reactions": [],
            "tags": self._extract_tags(content)
        }
        
        self.journal_entries[user_id].append(entry)
        
        return entry
    
    def get_journal_prompt(self, prompt_type: str = "daily") -> str:
        """Get a journal writing prompt."""
        prompts = self.prompts.get(prompt_type, self.prompts["daily"])
        return random.choice(prompts)
    
    def _extract_tags(self, content: str) -> List[str]:
        """Extract tags from journal content."""
        tags = []
        
        # Check for theme keywords
        content_lower = content.lower()
        for theme in self.journal_themes:
            if theme in content_lower:
                tags.append(theme)
        
        return tags
    
    def get_journal_summary(self, user_id: str, time_period: str = "month") -> Dict[str, Any]:
        """Get summary of journal entries for a time period."""
        entries = self.journal_entries[user_id]
        
        if not entries:
            return {"error": "No journal entries found"}
        
        # Filter by time period
        if time_period == "week":
            cutoff = datetime.now() - timedelta(days=7)
        elif time_period == "month":
            cutoff = datetime.now() - timedelta(days=30)
        else:
            cutoff = datetime.now() - timedelta(days=365)
        
        recent_entries = [
            entry for entry in entries
            if datetime.fromisoformat(entry["created_at"]) >= cutoff
        ]
        
        # Analyze entries
        mood_counts = defaultdict(int)
        tag_counts = defaultdict(int)
        
        for entry in recent_entries:
            mood_counts[entry["mood"]] += 1
            for tag in entry["tags"]:
                tag_counts[tag] += 1
        
        return {
            "total_entries": len(recent_entries),
            "mood_distribution": dict(mood_counts),
            "common_themes": dict(tag_counts),
            "time_period": time_period,
            "most_recent_entry": recent_entries[-1] if recent_entries else None
        }


class AdvancedRomanticFeatures:
    """Main coordinator for advanced romantic features."""
    
    def __init__(self):
        self.date_planner = VirtualDatePlanner()
        self.storytelling_engine = RomanticStorytellingEngine()
        self.activities_generator = CoupleActivitiesGenerator()
        self.anniversary_planner = AnniversaryPlanner()
        self.poetry_generator = RomanticPoetryGenerator()
        self.letter_composer = LoveLetterComposer()
        self.music_recommender = RomanticMusicRecommender()
        self.journal_manager = SharedJournalManager()
        
        self.feature_usage = defaultdict(lambda: defaultdict(int))
    
    async def get_romantic_suggestion(self, user_id: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Get romantic suggestion based on context."""
        mood = context.get("mood", EmotionType.ROMANTIC)
        occasion = context.get("occasion")
        preferences = context.get("preferences", {})
        
        suggestions = {}
        
        # Virtual date suggestion
        if context.get("suggest_date", True):
            date_types = self.date_planner.get_date_suggestions(user_id, mood, context)
            if date_types:
                date_experience = self.date_planner.plan_virtual_date(
                    user_id, date_types[0], preferences
                )
                suggestions["virtual_date"] = date_experience.to_dict()
        
        # Activity suggestion
        available_time = context.get("available_time", 120)
        activities = self.activities_generator.suggest_activities(
            user_id, mood, available_time, preferences
        )
        if activities:
            suggestions["activity"] = activities[0].to_dict()
        
        # Music suggestion
        playlist = self.music_recommender.create_romantic_playlist(
            user_id, MusicMood.ROMANTIC, 30, preferences
        )
        suggestions["music"] = playlist
        
        # Poetry or letter suggestion for special occasions
        if occasion:
            if occasion in ["anniversary", "birthday", "special_day"]:
                poem = self.poetry_generator.generate_poem(
                    user_id, PoetryStyle.SONNET, "love", []
                )
                suggestions["poem"] = poem.to_dict()
        
        # Journal prompt
        prompt = self.journal_manager.get_journal_prompt()
        suggestions["journal_prompt"] = prompt
        
        # Track usage
        for feature in suggestions:
            self.feature_usage[user_id][feature] += 1
        
        return suggestions
    
    async def create_special_moment(self, user_id: str, moment_type: str,
                                  details: Dict[str, Any]) -> Dict[str, Any]:
        """Create a special romantic moment."""
        if moment_type == "anniversary":
            return self.anniversary_planner.plan_anniversary(
                user_id, details.get("anniversary_type", "1_month"), details
            )
        
        elif moment_type == "love_letter":
            return self.letter_composer.compose_love_letter(
                user_id,
                details.get("occasion"),
                details.get("emotions", [EmotionType.LOVE]),
                details.get("memories", []),
                details.get("formality", "casual")
            ).to_dict()
        
        elif moment_type == "romantic_story":
            return self.storytelling_engine.create_romantic_story(
                user_id,
                details.get("genre", StoryGenre.CLASSIC_ROMANCE),
                details.get("preferences", {}),
                details.get("relationship_context", {})
            ).to_dict()
        
        elif moment_type == "special_poem":
            return self.poetry_generator.generate_poem(
                user_id,
                details.get("style", PoetryStyle.FREE_VERSE),
                details.get("theme", "love"),
                details.get("personal_elements", [])
            ).to_dict()
        
        return {"error": "Unknown moment type"}
    
    def get_feature_analytics(self, user_id: str) -> Dict[str, Any]:
        """Get analytics on feature usage."""
        usage = self.feature_usage[user_id]
        
        return {
            "most_used_features": sorted(usage.items(), key=lambda x: x[1], reverse=True)[:5],
            "total_interactions": sum(usage.values()),
            "feature_diversity": len(usage),
            "recommendations": self._generate_feature_recommendations(usage)
        }
    
    def _generate_feature_recommendations(self, usage: Dict[str, int]) -> List[str]:
        """Generate recommendations based on usage patterns."""
        recommendations = []
        
        if usage.get("virtual_date", 0) < 2:
            recommendations.append("Try planning a virtual date for deeper connection")
        
        if usage.get("poem", 0) < 1:
            recommendations.append("Express your feelings through personalized poetry")
        
        if usage.get("activity", 0) < 3:
            recommendations.append("Explore new couple activities together")
        
        if usage.get("journal_prompt", 0) < 5:
            recommendations.append("Start a shared journal for meaningful reflection")
        
        return recommendations