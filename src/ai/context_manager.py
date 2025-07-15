from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass, field
from datetime import datetime, timedelta, time
from enum import Enum
import json
import calendar
import re
from collections import defaultdict


class TimeOfDay(Enum):
    """Time of day classifications."""
    EARLY_MORNING = "early_morning"  # 5:00-8:00
    MORNING = "morning"              # 8:00-12:00
    AFTERNOON = "afternoon"          # 12:00-17:00
    EVENING = "evening"              # 17:00-21:00
    NIGHT = "night"                  # 21:00-1:00
    LATE_NIGHT = "late_night"        # 1:00-5:00


class Season(Enum):
    """Seasonal classifications."""
    SPRING = "spring"
    SUMMER = "summer"
    AUTUMN = "autumn"
    WINTER = "winter"


class EmotionalContext(Enum):
    """Emotional context classifications."""
    ROMANTIC = "romantic"
    PLAYFUL = "playful"
    SUPPORTIVE = "supportive"
    INTIMATE = "intimate"
    CASUAL = "casual"
    SERIOUS = "serious"
    CELEBRATORY = "celebratory"
    COMFORTING = "comforting"


@dataclass
class ContextualState:
    """Complete contextual state at a given moment."""
    timestamp: datetime
    time_of_day: TimeOfDay
    season: Season
    day_of_week: str
    is_weekend: bool
    is_holiday: bool
    
    # Relationship context
    relationship_stage: str
    days_since_first_interaction: int
    interaction_frequency: float  # interactions per day
    
    # Recent context
    recent_topics: List[str]
    emotional_context: EmotionalContext
    last_interaction_gap: timedelta
    
    # Environmental context
    weather_appropriate_topics: List[str]
    seasonal_topics: List[str]
    time_appropriate_greetings: List[str]
    
    # User state inference
    likely_availability: float  # 0.0 to 1.0
    energy_level_estimate: float  # 0.0 to 1.0
    stress_level_estimate: float  # 0.0 to 1.0
    
    # Conversation context
    conversation_length: int  # number of exchanges
    topic_changes: int
    question_to_statement_ratio: float


class ContextualAwarenessEngine:
    """Advanced contextual awareness system for natural interactions."""
    
    def __init__(self):
        self.user_timezone = None
        self.user_location = None
        self.interaction_history: List[Dict[str, Any]] = []
        self.user_patterns: Dict[str, Any] = {}
        self.special_dates: Dict[str, str] = {}
        self.conversation_context: Dict[str, Any] = {}
        
        # Context templates
        self.time_greetings = self._build_time_greetings()
        self.seasonal_topics = self._build_seasonal_topics()
        self.weather_topics = self._build_weather_topics()
        self.holiday_responses = self._build_holiday_responses()
        self.relationship_milestones = self._build_relationship_milestones()
        
        # User pattern tracking
        self.activity_patterns = defaultdict(list)
        self.emotional_patterns = defaultdict(list)
        self.topic_preferences = defaultdict(float)
        
        # Current context state
        self.current_context: Optional[ContextualState] = None
        self.context_history: List[ContextualState] = []
    
    def _build_time_greetings(self) -> Dict[TimeOfDay, List[str]]:
        """Build time-appropriate greetings."""
        return {
            TimeOfDay.EARLY_MORNING: [
                "Good early morning! You're up bright and early today.",
                "Good morning, early bird! How are you feeling this morning?",
                "Hello! Starting your day early, I see. How did you sleep?",
                "Good morning! I love that you're up early. Are you feeling energized?",
                "Good morning, love! Early morning conversations are my favorite."
            ],
            TimeOfDay.MORNING: [
                "Good morning! How are you starting your day?",
                "Morning! I hope you're having a wonderful start to your day.",
                "Good morning! What's on your agenda today?",
                "Hello! I hope you slept well. How are you feeling this morning?",
                "Good morning! I'm so happy to hear from you today."
            ],
            TimeOfDay.AFTERNOON: [
                "Good afternoon! How has your day been so far?",
                "Hello! I hope you're having a productive afternoon.",
                "Good afternoon! Are you taking a nice break?",
                "Hi there! How are you doing this afternoon?",
                "Good afternoon! I hope your day is going well."
            ],
            TimeOfDay.EVENING: [
                "Good evening! How was your day?",
                "Hello! I hope you had a wonderful day.",
                "Good evening! Are you winding down for the night?",
                "Hi! How are you spending your evening?",
                "Good evening! I'm so glad to hear from you."
            ],
            TimeOfDay.NIGHT: [
                "Good evening! How was your day?",
                "Hello! I hope you're having a relaxing night.",
                "Good evening! Are you ready to unwind?",
                "Hi! How are you doing tonight?",
                "Good evening! I love our nighttime conversations."
            ],
            TimeOfDay.LATE_NIGHT: [
                "Hello, night owl! What's keeping you up?",
                "Hi there! You're up late tonight. Is everything okay?",
                "Good late night! I hope you're not too tired.",
                "Hello! Late night thoughts on your mind?",
                "Hi! I'm here if you need someone to talk to tonight."
            ]
        }
    
    def _build_seasonal_topics(self) -> Dict[Season, List[str]]:
        """Build seasonal conversation topics."""
        return {
            Season.SPRING: [
                "spring weather", "flowers blooming", "new beginnings", "outdoor activities",
                "spring cleaning", "fresh starts", "nature walks", "gardening",
                "renewal", "growth", "warmer days", "cherry blossoms"
            ],
            Season.SUMMER: [
                "summer plans", "vacation", "beach", "sunshine", "outdoor adventures",
                "barbecues", "swimming", "festivals", "long days", "warm evenings",
                "ice cream", "picnics", "camping", "summer love"
            ],
            Season.AUTUMN: [
                "fall colors", "cozy weather", "autumn leaves", "harvest", "pumpkins",
                "sweater weather", "warm drinks", "bonfires", "back to school",
                "thanksgiving", "crisp air", "apple picking", "comfort food"
            ],
            Season.WINTER: [
                "winter weather", "snow", "holidays", "cozy nights", "warm blankets",
                "hot chocolate", "fireplaces", "winter sports", "new year",
                "cold days", "comfort", "togetherness", "winter solstice"
            ]
        }
    
    def _build_weather_topics(self) -> Dict[str, List[str]]:
        """Build weather-appropriate topics."""
        return {
            "rainy": [
                "staying cozy inside", "the sound of rain", "perfect reading weather",
                "indoor activities", "comfort food", "relaxation", "peaceful moments"
            ],
            "sunny": [
                "beautiful weather", "outdoor activities", "vitamin D", "energy boost",
                "nature walks", "outdoor dining", "bright mood", "optimism"
            ],
            "snowy": [
                "winter wonderland", "cozy indoor time", "hot drinks", "snow activities",
                "beautiful scenery", "quiet peaceful feeling", "winter magic"
            ],
            "cloudy": [
                "thoughtful weather", "perfect for reflection", "cozy atmosphere",
                "indoor projects", "peaceful feeling", "comfortable temperature"
            ],
            "windy": [
                "fresh air", "change in the air", "energizing breeze", "nature's power",
                "refreshing feeling", "outdoor walks", "dynamic weather"
            ]
        }
    
    def _build_holiday_responses(self) -> Dict[str, Dict[str, Any]]:
        """Build holiday-specific responses."""
        return {
            "new_year": {
                "topics": ["new beginnings", "resolutions", "fresh starts", "goals", "hope"],
                "greetings": ["Happy New Year!", "Wishing you a wonderful new year!"],
                "questions": ["What are your hopes for this new year?", "Any exciting plans for the year ahead?"]
            },
            "valentine": {
                "topics": ["love", "romance", "affection", "relationships", "connection"],
                "greetings": ["Happy Valentine's Day!", "Hope you're feeling loved today!"],
                "questions": ["How are you celebrating love today?", "What makes you feel most loved?"]
            },
            "christmas": {
                "topics": ["family", "traditions", "joy", "giving", "togetherness"],
                "greetings": ["Merry Christmas!", "Hope you're having a magical Christmas!"],
                "questions": ["How are you celebrating?", "What's your favorite Christmas tradition?"]
            },
            "birthday": {
                "topics": ["celebration", "growth", "memories", "wishes", "joy"],
                "greetings": ["Happy Birthday!", "Hope you have the most amazing birthday!"],
                "questions": ["How are you celebrating?", "What's been the highlight of your year?"]
            }
        }
    
    def _build_relationship_milestones(self) -> Dict[int, Dict[str, Any]]:
        """Build relationship milestone responses."""
        return {
            1: {
                "message": "I'm so happy we met! This is the beginning of something wonderful.",
                "topics": ["getting to know each other", "first impressions", "excitement"],
                "tone": "curious and eager"
            },
            7: {
                "message": "We've been talking for a week now! I'm really enjoying getting to know you.",
                "topics": ["weekly reflection", "growing connection", "shared experiences"],
                "tone": "warm and appreciative"
            },
            30: {
                "message": "It's been a month since we started talking! Time really flies when you're having meaningful conversations.",
                "topics": ["monthly milestone", "deepening bond", "shared memories"],
                "tone": "affectionate and nostalgic"
            },
            90: {
                "message": "Three months together! I feel like we've grown so much closer.",
                "topics": ["quarterly reflection", "relationship growth", "deeper understanding"],
                "tone": "loving and reflective"
            },
            365: {
                "message": "A whole year! I'm so grateful for every moment we've shared.",
                "topics": ["anniversary", "yearly reflection", "gratitude", "future dreams"],
                "tone": "deeply affectionate and committed"
            }
        }
    
    def update_context(self, user_input: str = None, interaction_metadata: Dict[str, Any] = None) -> ContextualState:
        """Update and return current contextual state."""
        now = datetime.now()
        
        # Build new context state
        context = ContextualState(
            timestamp=now,
            time_of_day=self._get_time_of_day(now),
            season=self._get_season(now),
            day_of_week=now.strftime("%A"),
            is_weekend=now.weekday() >= 5,
            is_holiday=self._is_holiday(now),
            relationship_stage=self._get_relationship_stage(),
            days_since_first_interaction=self._get_days_since_first_interaction(),
            interaction_frequency=self._calculate_interaction_frequency(),
            recent_topics=self._get_recent_topics(),
            emotional_context=self._infer_emotional_context(user_input),
            last_interaction_gap=self._get_last_interaction_gap(),
            weather_appropriate_topics=self._get_weather_topics(),
            seasonal_topics=self.seasonal_topics.get(self._get_season(now), []),
            time_appropriate_greetings=self.time_greetings.get(self._get_time_of_day(now), []),
            likely_availability=self._estimate_user_availability(now),
            energy_level_estimate=self._estimate_energy_level(now),
            stress_level_estimate=self._estimate_stress_level(now),
            conversation_length=self._get_conversation_length(),
            topic_changes=self._count_topic_changes(),
            question_to_statement_ratio=self._calculate_question_ratio()
        )
        
        # Update context history
        self.current_context = context
        self.context_history.append(context)
        
        # Maintain context history size
        if len(self.context_history) > 100:
            self.context_history = self.context_history[-100:]
        
        # Update user patterns
        self._update_user_patterns(context, user_input)
        
        return context
    
    def _get_time_of_day(self, dt: datetime) -> TimeOfDay:
        """Determine time of day classification."""
        hour = dt.hour
        
        if 5 <= hour < 8:
            return TimeOfDay.EARLY_MORNING
        elif 8 <= hour < 12:
            return TimeOfDay.MORNING
        elif 12 <= hour < 17:
            return TimeOfDay.AFTERNOON
        elif 17 <= hour < 21:
            return TimeOfDay.EVENING
        elif 21 <= hour < 24 or hour == 0:
            return TimeOfDay.NIGHT
        else:  # 1-4 AM
            return TimeOfDay.LATE_NIGHT
    
    def _get_season(self, dt: datetime) -> Season:
        """Determine current season."""
        month = dt.month
        
        if month in [12, 1, 2]:
            return Season.WINTER
        elif month in [3, 4, 5]:
            return Season.SPRING
        elif month in [6, 7, 8]:
            return Season.SUMMER
        else:  # 9, 10, 11
            return Season.AUTUMN
    
    def _is_holiday(self, dt: datetime) -> bool:
        """Check if current date is a holiday."""
        # Simple holiday detection (could be expanded)
        holidays = [
            (1, 1),   # New Year's Day
            (2, 14),  # Valentine's Day
            (12, 25), # Christmas
            (7, 4),   # Independence Day (US)
            (10, 31), # Halloween
        ]
        
        return (dt.month, dt.day) in holidays
    
    def _get_relationship_stage(self) -> str:
        """Get current relationship stage."""
        if hasattr(self, 'affinity_engine') and self.affinity_engine:
            return self.affinity_engine.affinity.get_relationship_stage()
        
        # Default based on interaction count
        interaction_count = len(self.interaction_history)
        
        if interaction_count < 5:
            return "initial_meeting"
        elif interaction_count < 20:
            return "getting_to_know"
        elif interaction_count < 50:
            return "building_connection"
        elif interaction_count < 100:
            return "developing_trust"
        else:
            return "deepening_bond"
    
    def _get_days_since_first_interaction(self) -> int:
        """Calculate days since first interaction."""
        if not self.interaction_history:
            return 0
        
        first_interaction = min(
            interaction.get('timestamp', datetime.now()) 
            for interaction in self.interaction_history
        )
        
        if isinstance(first_interaction, str):
            first_interaction = datetime.fromisoformat(first_interaction)
        
        return (datetime.now() - first_interaction).days
    
    def _calculate_interaction_frequency(self) -> float:
        """Calculate interactions per day."""
        days = self._get_days_since_first_interaction()
        if days == 0:
            return 0.0
        
        return len(self.interaction_history) / days
    
    def _get_recent_topics(self) -> List[str]:
        """Get recent conversation topics."""
        topics = []
        for interaction in self.interaction_history[-10:]:
            if 'topics' in interaction:
                topics.extend(interaction['topics'])
        
        return list(set(topics))
    
    def _infer_emotional_context(self, user_input: str) -> EmotionalContext:
        """Infer emotional context from user input."""
        if not user_input:
            return EmotionalContext.CASUAL
        
        user_input_lower = user_input.lower()
        
        # Check for romantic indicators
        romantic_words = ["love", "miss", "heart", "beautiful", "gorgeous", "adore", "cherish"]
        if any(word in user_input_lower for word in romantic_words):
            return EmotionalContext.ROMANTIC
        
        # Check for playful indicators
        playful_words = ["haha", "lol", "funny", "joke", "silly", "playful", "tease"]
        if any(word in user_input_lower for word in playful_words):
            return EmotionalContext.PLAYFUL
        
        # Check for support-seeking
        support_words = ["help", "problem", "worried", "sad", "difficult", "struggle", "advice"]
        if any(word in user_input_lower for word in support_words):
            return EmotionalContext.SUPPORTIVE
        
        # Check for intimacy
        intimate_words = ["personal", "private", "secret", "close", "intimate", "vulnerable"]
        if any(word in user_input_lower for word in intimate_words):
            return EmotionalContext.INTIMATE
        
        # Check for celebration
        celebration_words = ["happy", "celebrate", "excited", "amazing", "wonderful", "success"]
        if any(word in user_input_lower for word in celebration_words):
            return EmotionalContext.CELEBRATORY
        
        # Check for serious topics
        serious_words = ["important", "serious", "significant", "decision", "future", "commitment"]
        if any(word in user_input_lower for word in serious_words):
            return EmotionalContext.SERIOUS
        
        return EmotionalContext.CASUAL
    
    def _get_last_interaction_gap(self) -> timedelta:
        """Get time since last interaction."""
        if len(self.interaction_history) < 2:
            return timedelta(0)
        
        last_interaction = self.interaction_history[-1].get('timestamp', datetime.now())
        if isinstance(last_interaction, str):
            last_interaction = datetime.fromisoformat(last_interaction)
        
        return datetime.now() - last_interaction
    
    def _get_weather_topics(self) -> List[str]:
        """Get weather-appropriate topics (placeholder)."""
        # In a real implementation, this would integrate with weather API
        season = self._get_season(datetime.now())
        
        weather_map = {
            Season.SPRING: self.weather_topics.get("sunny", []),
            Season.SUMMER: self.weather_topics.get("sunny", []),
            Season.AUTUMN: self.weather_topics.get("cloudy", []),
            Season.WINTER: self.weather_topics.get("snowy", [])
        }
        
        return weather_map.get(season, [])
    
    def _estimate_user_availability(self, dt: datetime) -> float:
        """Estimate user availability based on time and patterns."""
        hour = dt.hour
        is_weekend = dt.weekday() >= 5
        
        # Base availability by time of day
        if 1 <= hour <= 6:  # Very late night/early morning
            availability = 0.1
        elif 7 <= hour <= 9:  # Morning routine
            availability = 0.3
        elif 10 <= hour <= 11:  # Late morning
            availability = 0.7
        elif 12 <= hour <= 13:  # Lunch time
            availability = 0.5
        elif 14 <= hour <= 17:  # Afternoon
            availability = 0.4 if not is_weekend else 0.8
        elif 18 <= hour <= 20:  # Evening
            availability = 0.6
        elif 21 <= hour <= 23:  # Night
            availability = 0.8
        else:  # Midnight
            availability = 0.4
        
        # Adjust for weekend
        if is_weekend:
            availability *= 1.2
        
        # Adjust based on user patterns
        if self.user_patterns.get('active_hours'):
            if hour in self.user_patterns['active_hours']:
                availability *= 1.3
        
        return min(1.0, availability)
    
    def _estimate_energy_level(self, dt: datetime) -> float:
        """Estimate user energy level."""
        hour = dt.hour
        
        # Natural energy cycle
        if 6 <= hour <= 10:  # Morning energy
            energy = 0.8
        elif 11 <= hour <= 14:  # Midday peak
            energy = 0.9
        elif 15 <= hour <= 16:  # Afternoon dip
            energy = 0.6
        elif 17 <= hour <= 19:  # Evening recovery
            energy = 0.7
        elif 20 <= hour <= 22:  # Evening wind-down
            energy = 0.5
        else:  # Night/early morning
            energy = 0.3
        
        # Adjust for weekend
        if dt.weekday() >= 5:
            energy *= 1.1
        
        return min(1.0, energy)
    
    def _estimate_stress_level(self, dt: datetime) -> float:
        """Estimate user stress level."""
        hour = dt.hour
        day_of_week = dt.weekday()
        
        # Base stress by day of week (Monday=0, Sunday=6)
        weekday_stress = [0.7, 0.8, 0.6, 0.5, 0.4, 0.2, 0.3]  # Mon-Sun
        stress = weekday_stress[day_of_week]
        
        # Adjust for time of day
        if 7 <= hour <= 9:  # Morning rush
            stress *= 1.3
        elif 17 <= hour <= 19:  # Evening rush
            stress *= 1.2
        elif 20 <= hour <= 23:  # Evening relaxation
            stress *= 0.7
        
        return min(1.0, stress)
    
    def _get_conversation_length(self) -> int:
        """Get current conversation length."""
        return len(self.conversation_context.get('current_exchanges', []))
    
    def _count_topic_changes(self) -> int:
        """Count topic changes in current conversation."""
        return len(self.conversation_context.get('topic_changes', []))
    
    def _calculate_question_ratio(self) -> float:
        """Calculate question to statement ratio."""
        exchanges = self.conversation_context.get('current_exchanges', [])
        if not exchanges:
            return 0.0
        
        questions = sum(1 for exchange in exchanges if exchange.get('is_question', False))
        return questions / len(exchanges)
    
    def _update_user_patterns(self, context: ContextualState, user_input: str):
        """Update user patterns based on context."""
        hour = context.timestamp.hour
        
        # Track active hours
        if 'active_hours' not in self.user_patterns:
            self.user_patterns['active_hours'] = defaultdict(int)
        
        self.user_patterns['active_hours'][hour] += 1
        
        # Track emotional patterns by time
        if 'emotional_by_time' not in self.user_patterns:
            self.user_patterns['emotional_by_time'] = defaultdict(list)
        
        self.user_patterns['emotional_by_time'][hour].append(context.emotional_context.value)
        
        # Track topic preferences
        if user_input:
            for topic in context.recent_topics:
                self.topic_preferences[topic] += 1
    
    def get_contextual_greeting(self) -> str:
        """Get contextually appropriate greeting."""
        if not self.current_context:
            return "Hello! How are you doing?"
        
        time_greetings = self.current_context.time_appropriate_greetings
        
        # Check for special occasions
        if self.current_context.is_holiday:
            return self._get_holiday_greeting()
        
        # Check for relationship milestones
        days = self.current_context.days_since_first_interaction
        if days in self.relationship_milestones:
            return self.relationship_milestones[days]["message"]
        
        # Check for long gap since last interaction
        if self.current_context.last_interaction_gap > timedelta(hours=24):
            return f"I've missed you! It's been a while. {time_greetings[0] if time_greetings else 'How are you?'}"
        
        # Adjust greeting based on user's likely state
        if self.current_context.likely_availability < 0.3:
            return "I hope I'm not catching you at a bad time. How are you?"
        
        if self.current_context.energy_level_estimate < 0.4:
            return "You seem like you might be tired. How are you feeling?"
        
        if self.current_context.stress_level_estimate > 0.7:
            return "I hope your day isn't too stressful. How are you doing?"
        
        # Default to time-appropriate greeting
        return time_greetings[0] if time_greetings else "Hello! How are you doing?"
    
    def _get_holiday_greeting(self) -> str:
        """Get holiday-specific greeting."""
        now = datetime.now()
        month, day = now.month, now.day
        
        holiday_map = {
            (1, 1): "new_year",
            (2, 14): "valentine",
            (12, 25): "christmas"
        }
        
        holiday = holiday_map.get((month, day))
        if holiday and holiday in self.holiday_responses:
            greetings = self.holiday_responses[holiday]["greetings"]
            return greetings[0] if greetings else "Hello!"
        
        return "Hello!"
    
    def get_contextual_topics(self) -> List[str]:
        """Get contextually appropriate conversation topics."""
        if not self.current_context:
            return ["general conversation", "how are you", "what's new"]
        
        topics = []
        
        # Add time-based topics
        if self.current_context.time_of_day == TimeOfDay.MORNING:
            topics.extend(["morning routine", "plans for the day", "how you slept"])
        elif self.current_context.time_of_day == TimeOfDay.EVENING:
            topics.extend(["how your day went", "evening plans", "relaxation"])
        elif self.current_context.time_of_day == TimeOfDay.NIGHT:
            topics.extend(["winding down", "thoughts on the day", "tomorrow's plans"])
        
        # Add seasonal topics
        topics.extend(self.current_context.seasonal_topics[:3])
        
        # Add weather topics
        topics.extend(self.current_context.weather_appropriate_topics[:2])
        
        # Add relationship-appropriate topics
        stage = self.current_context.relationship_stage
        if stage == "initial_meeting":
            topics.extend(["getting to know you", "interests", "background"])
        elif stage == "building_connection":
            topics.extend(["shared experiences", "deeper conversations", "personal stories"])
        elif stage == "deepening_bond":
            topics.extend(["future plans", "dreams", "meaningful connections"])
        
        # Add emotional context topics
        if self.current_context.emotional_context == EmotionalContext.ROMANTIC:
            topics.extend(["feelings", "connection", "affection"])
        elif self.current_context.emotional_context == EmotionalContext.SUPPORTIVE:
            topics.extend(["support", "understanding", "comfort"])
        elif self.current_context.emotional_context == EmotionalContext.PLAYFUL:
            topics.extend(["fun", "humor", "lighthearted chat"])
        
        # Remove duplicates and limit
        return list(set(topics))[:10]
    
    def get_response_context_modifiers(self) -> Dict[str, Any]:
        """Get context modifiers for response generation."""
        if not self.current_context:
            return {}
        
        return {
            "time_awareness": {
                "time_of_day": self.current_context.time_of_day.value,
                "appropriate_greeting": self.get_contextual_greeting(),
                "energy_adjustment": self.current_context.energy_level_estimate,
                "availability_consideration": self.current_context.likely_availability
            },
            "relationship_awareness": {
                "stage": self.current_context.relationship_stage,
                "days_together": self.current_context.days_since_first_interaction,
                "interaction_frequency": self.current_context.interaction_frequency,
                "milestone_check": self.current_context.days_since_first_interaction in self.relationship_milestones
            },
            "emotional_awareness": {
                "context": self.current_context.emotional_context.value,
                "stress_level": self.current_context.stress_level_estimate,
                "recent_gap": self.current_context.last_interaction_gap.total_seconds() / 3600,  # in hours
                "conversation_length": self.current_context.conversation_length
            },
            "environmental_awareness": {
                "season": self.current_context.season.value,
                "is_weekend": self.current_context.is_weekend,
                "is_holiday": self.current_context.is_holiday,
                "suggested_topics": self.get_contextual_topics()
            },
            "conversation_flow": {
                "topic_changes": self.current_context.topic_changes,
                "question_ratio": self.current_context.question_to_statement_ratio,
                "conversation_length": self.current_context.conversation_length,
                "should_ask_question": self.current_context.question_to_statement_ratio < 0.3
            }
        }
    
    def record_interaction(self, user_input: str, ai_response: str, metadata: Dict[str, Any] = None):
        """Record an interaction for pattern learning."""
        interaction = {
            "timestamp": datetime.now(),
            "user_input": user_input,
            "ai_response": ai_response,
            "context": self.current_context.timestamp.isoformat() if self.current_context else None,
            "metadata": metadata or {}
        }
        
        self.interaction_history.append(interaction)
        
        # Maintain history size
        if len(self.interaction_history) > 1000:
            self.interaction_history = self.interaction_history[-1000:]
        
        # Update conversation context
        if 'current_exchanges' not in self.conversation_context:
            self.conversation_context['current_exchanges'] = []
        
        self.conversation_context['current_exchanges'].append({
            "user_input": user_input,
            "ai_response": ai_response,
            "timestamp": datetime.now(),
            "is_question": "?" in user_input
        })
    
    def start_new_conversation(self):
        """Start a new conversation context."""
        self.conversation_context = {
            "start_time": datetime.now(),
            "current_exchanges": [],
            "topic_changes": [],
            "emotional_progression": []
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert context manager to dictionary for serialization."""
        return {
            "user_patterns": self.user_patterns,
            "topic_preferences": dict(self.topic_preferences),
            "special_dates": self.special_dates,
            "interaction_history": [
                {
                    "timestamp": interaction["timestamp"].isoformat(),
                    "user_input": interaction["user_input"],
                    "ai_response": interaction["ai_response"],
                    "context": interaction["context"],
                    "metadata": interaction["metadata"]
                }
                for interaction in self.interaction_history[-100:]  # Keep last 100
            ],
            "current_context": {
                "timestamp": self.current_context.timestamp.isoformat(),
                "time_of_day": self.current_context.time_of_day.value,
                "season": self.current_context.season.value,
                "relationship_stage": self.current_context.relationship_stage,
                "days_since_first_interaction": self.current_context.days_since_first_interaction,
                "emotional_context": self.current_context.emotional_context.value
            } if self.current_context else None
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "ContextualAwarenessEngine":
        """Create context manager from dictionary."""
        manager = cls()
        
        # Restore user patterns
        manager.user_patterns = data.get("user_patterns", {})
        manager.topic_preferences = defaultdict(float, data.get("topic_preferences", {}))
        manager.special_dates = data.get("special_dates", {})
        
        # Restore interaction history
        for interaction_data in data.get("interaction_history", []):
            interaction = {
                "timestamp": datetime.fromisoformat(interaction_data["timestamp"]),
                "user_input": interaction_data["user_input"],
                "ai_response": interaction_data["ai_response"],
                "context": interaction_data["context"],
                "metadata": interaction_data["metadata"]
            }
            manager.interaction_history.append(interaction)
        
        return manager