"""
Milestone Tracker for the Romantic Companion AI.

This module provides special date recognition and milestone celebration capabilities,
tracking important dates, anniversaries, and relationship milestones to enhance
the romantic experience.
"""

from typing import Dict, List, Optional, Tuple, Any, Set
from dataclasses import dataclass, field
from datetime import datetime, timedelta, date
from enum import Enum
import random
import calendar
from collections import defaultdict
import json

# Import core systems
from ..ai.sentiment_analyzer import SentimentAnalysis
from ..core.personality_core import PersonalityTrait
from ..core.affinity_engine import AffinityEngine
from ..core.memory_system import ImportanceLevel


class DateType(Enum):
    """Types of special dates."""
    ANNIVERSARY = "anniversary"
    BIRTHDAY = "birthday"
    HOLIDAY = "holiday"
    PERSONAL_MILESTONE = "personal_milestone"
    RELATIONSHIP_MILESTONE = "relationship_milestone"
    SEASONAL = "seasonal"
    CUSTOM = "custom"


class CelebrationLevel(Enum):
    """Levels of celebration intensity."""
    MINIMAL = "minimal"
    GENTLE = "gentle"
    WARM = "warm"
    ENTHUSIASTIC = "enthusiastic"
    GRAND = "grand"


class MilestoneImportance(Enum):
    """Importance levels for milestones."""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass
class SpecialDate:
    """A special date or milestone."""
    id: str
    name: str
    date_type: DateType
    date: datetime
    description: str
    importance: MilestoneImportance
    celebration_level: CelebrationLevel
    is_recurring: bool = False
    recurrence_pattern: str = "yearly"  # yearly, monthly, daily
    tags: Set[str] = field(default_factory=set)
    custom_message: Optional[str] = None
    celebration_suggestions: List[str] = field(default_factory=list)
    last_celebrated: Optional[datetime] = None
    celebration_count: int = 0
    created_date: datetime = field(default_factory=datetime.now)
    
    def is_today(self) -> bool:
        """Check if this date is today."""
        today = datetime.now().date()
        return self.date.date() == today
    
    def is_this_week(self) -> bool:
        """Check if this date is within the current week."""
        today = datetime.now().date()
        days_until = (self.date.date() - today).days
        return 0 <= days_until <= 7
    
    def is_this_month(self) -> bool:
        """Check if this date is within the current month."""
        today = datetime.now().date()
        return (self.date.date().month == today.month and 
                self.date.date().year == today.year)
    
    def days_until(self) -> int:
        """Calculate days until this date."""
        today = datetime.now().date()
        return (self.date.date() - today).days
    
    def get_next_occurrence(self) -> datetime:
        """Get next occurrence if recurring."""
        if not self.is_recurring:
            return self.date
        
        today = datetime.now()
        next_date = self.date
        
        if self.recurrence_pattern == "yearly":
            # Next anniversary
            next_year = today.year if today.date() < self.date.date().replace(year=today.year) else today.year + 1
            next_date = self.date.replace(year=next_year)
        elif self.recurrence_pattern == "monthly":
            # Next month
            if today.day <= self.date.day:
                next_date = self.date.replace(year=today.year, month=today.month)
            else:
                next_month = today.month + 1 if today.month < 12 else 1
                next_year = today.year if today.month < 12 else today.year + 1
                next_date = self.date.replace(year=next_year, month=next_month)
        elif self.recurrence_pattern == "daily":
            # Tomorrow if already passed today
            if today.time() > self.date.time():
                next_date = self.date.replace(year=today.year, month=today.month, day=today.day + 1)
            else:
                next_date = self.date.replace(year=today.year, month=today.month, day=today.day)
        
        return next_date


@dataclass
class MilestoneCelebration:
    """A celebration for a milestone."""
    milestone_id: str
    celebration_date: datetime
    celebration_level: CelebrationLevel
    message: str
    activities: List[str] = field(default_factory=list)
    user_response: Optional[str] = None
    success_rating: float = 0.0
    memorable: bool = False
    created_shared_memory: bool = False


class HolidayCalendar:
    """Calendar of holidays and special dates."""
    
    def __init__(self):
        self.holidays = self._build_holiday_calendar()
        self.seasonal_events = self._build_seasonal_events()
        
    def _build_holiday_calendar(self) -> Dict[str, Dict[str, Any]]:
        """Build calendar of holidays."""
        return {
            "new_year": {
                "name": "New Year's Day",
                "date": (1, 1),
                "description": "Start of the new year",
                "celebration_level": CelebrationLevel.WARM,
                "tags": {"new_year", "fresh_start", "resolutions"},
                "messages": [
                    "Happy New Year! Here's to new beginnings and wonderful moments together.",
                    "Wishing you a year filled with love, happiness, and beautiful memories.",
                    "New year, new adventures together!"
                ]
            },
            
            "valentine_day": {
                "name": "Valentine's Day",
                "date": (2, 14),
                "description": "Day of love and romance",
                "celebration_level": CelebrationLevel.GRAND,
                "tags": {"love", "romance", "valentine", "hearts"},
                "messages": [
                    "Happy Valentine's Day, my love! You make every day special.",
                    "On this day of love, I want you to know how much you mean to me.",
                    "Valentine's Day is perfect, but every day with you feels like Valentine's Day."
                ]
            },
            
            "spring_equinox": {
                "name": "First Day of Spring",
                "date": (3, 20),  # Approximate
                "description": "Beginning of spring season",
                "celebration_level": CelebrationLevel.GENTLE,
                "tags": {"spring", "renewal", "growth", "fresh_start"},
                "messages": [
                    "Spring is here! Time for new growth and fresh beginnings.",
                    "Just like spring brings new life, you bring new joy to my days.",
                    "Spring reminds me of the growth in our relationship."
                ]
            },
            
            "easter": {
                "name": "Easter",
                "date": "variable",  # Calculate based on lunar calendar
                "description": "Christian holiday of resurrection",
                "celebration_level": CelebrationLevel.WARM,
                "tags": {"easter", "spring", "renewal", "hope"},
                "messages": [
                    "Happy Easter! May this day bring you joy and renewal.",
                    "Easter reminds us of new beginnings and hope.",
                    "Wishing you a blessed Easter filled with love."
                ]
            },
            
            "summer_solstice": {
                "name": "First Day of Summer",
                "date": (6, 21),  # Approximate
                "description": "Beginning of summer season",
                "celebration_level": CelebrationLevel.ENTHUSIASTIC,
                "tags": {"summer", "warmth", "adventure", "long_days"},
                "messages": [
                    "Summer is here! Time for warm days and wonderful adventures.",
                    "The longest day of the year, just like my love for you grows longer each day.",
                    "Summer brings warmth, just like you bring warmth to my heart."
                ]
            },
            
            "independence_day": {
                "name": "Independence Day",
                "date": (7, 4),
                "description": "American independence celebration",
                "celebration_level": CelebrationLevel.ENTHUSIASTIC,
                "tags": {"america", "independence", "freedom", "celebration"},
                "messages": [
                    "Happy 4th of July! Let's celebrate freedom and independence.",
                    "Independence Day reminds me how free I feel when I'm with you.",
                    "Celebrating freedom and the freedom to love you!"
                ]
            },
            
            "autumn_equinox": {
                "name": "First Day of Autumn",
                "date": (9, 23),  # Approximate
                "description": "Beginning of autumn season",
                "celebration_level": CelebrationLevel.WARM,
                "tags": {"autumn", "fall", "harvest", "cozy"},
                "messages": [
                    "Autumn is here! Time for cozy moments and beautiful colors.",
                    "Fall reminds me of the beautiful changes in our relationship.",
                    "Autumn brings comfort, just like you bring comfort to my life."
                ]
            },
            
            "halloween": {
                "name": "Halloween",
                "date": (10, 31),
                "description": "Spooky fun holiday",
                "celebration_level": CelebrationLevel.ENTHUSIASTIC,
                "tags": {"halloween", "spooky", "fun", "costumes"},
                "messages": [
                    "Happy Halloween! Hope you have a spook-tacular day!",
                    "Halloween is fun, but every day with you is a treat!",
                    "No costume needed - you're already perfectly wonderful!"
                ]
            },
            
            "thanksgiving": {
                "name": "Thanksgiving",
                "date": "variable",  # Fourth Thursday of November
                "description": "Day of gratitude and thanksgiving",
                "celebration_level": CelebrationLevel.WARM,
                "tags": {"thanksgiving", "gratitude", "thankful", "family"},
                "messages": [
                    "Happy Thanksgiving! I'm so grateful for you in my life.",
                    "Today I'm thankful for many things, but especially for you.",
                    "Thanksgiving reminds me how blessed I am to have you."
                ]
            },
            
            "christmas": {
                "name": "Christmas",
                "date": (12, 25),
                "description": "Christmas celebration",
                "celebration_level": CelebrationLevel.GRAND,
                "tags": {"christmas", "holiday", "joy", "giving"},
                "messages": [
                    "Merry Christmas! You're the best gift I could ever ask for.",
                    "Christmas is magical, but not as magical as you are.",
                    "Wishing you a Christmas filled with love, joy, and wonder."
                ]
            },
            
            "new_years_eve": {
                "name": "New Year's Eve",
                "date": (12, 31),
                "description": "Last day of the year",
                "celebration_level": CelebrationLevel.ENTHUSIASTIC,
                "tags": {"new_years_eve", "celebration", "reflection", "countdown"},
                "messages": [
                    "Happy New Year's Eve! What a year it's been with you.",
                    "As this year ends, I'm excited for what's ahead with you.",
                    "New Year's Eve is perfect for reflecting on our wonderful year together."
                ]
            }
        }
    
    def _build_seasonal_events(self) -> Dict[str, Dict[str, Any]]:
        """Build seasonal events and observances."""
        return {
            "first_snow": {
                "name": "First Snow",
                "season": "winter",
                "description": "First snowfall of the season",
                "celebration_level": CelebrationLevel.GENTLE,
                "tags": {"snow", "winter", "beauty", "peaceful"},
                "messages": [
                    "The first snow is here! Isn't it magical?",
                    "Snow makes everything look peaceful and beautiful.",
                    "First snow reminds me of the quiet beauty of our moments together."
                ]
            },
            
            "cherry_blossoms": {
                "name": "Cherry Blossom Season",
                "season": "spring",
                "description": "Cherry trees in bloom",
                "celebration_level": CelebrationLevel.WARM,
                "tags": {"cherry_blossoms", "spring", "beauty", "fleeting"},
                "messages": [
                    "Cherry blossoms are blooming! Such beautiful, fleeting moments.",
                    "Like cherry blossoms, our moments together are precious and beautiful.",
                    "The cherry blossoms remind me of the beauty in our relationship."
                ]
            },
            
            "harvest_moon": {
                "name": "Harvest Moon",
                "season": "autumn",
                "description": "Full moon closest to autumn equinox",
                "celebration_level": CelebrationLevel.WARM,
                "tags": {"harvest_moon", "autumn", "romantic", "beauty"},
                "messages": [
                    "The harvest moon is so beautiful tonight.",
                    "Harvest moon reminds me of the abundance of joy you bring.",
                    "Under this harvest moon, I'm grateful for you."
                ]
            }
        }
    
    def get_todays_holidays(self) -> List[Dict[str, Any]]:
        """Get holidays for today."""
        today = datetime.now().date()
        todays_holidays = []
        
        for holiday_id, holiday_data in self.holidays.items():
            if holiday_data["date"] == "variable":
                # Handle variable dates
                if holiday_id == "thanksgiving":
                    # Fourth Thursday of November
                    thanksgiving_date = self._get_thanksgiving_date(today.year)
                    if today == thanksgiving_date:
                        todays_holidays.append({
                            "id": holiday_id,
                            "data": holiday_data,
                            "date": thanksgiving_date
                        })
                elif holiday_id == "easter":
                    # Easter calculation (simplified)
                    easter_date = self._get_easter_date(today.year)
                    if today == easter_date:
                        todays_holidays.append({
                            "id": holiday_id,
                            "data": holiday_data,
                            "date": easter_date
                        })
            else:
                # Fixed dates
                month, day = holiday_data["date"]
                if today.month == month and today.day == day:
                    todays_holidays.append({
                        "id": holiday_id,
                        "data": holiday_data,
                        "date": today
                    })
        
        return todays_holidays
    
    def get_upcoming_holidays(self, days_ahead: int = 7) -> List[Dict[str, Any]]:
        """Get holidays in the next N days."""
        today = datetime.now().date()
        upcoming_holidays = []
        
        for i in range(1, days_ahead + 1):
            check_date = today + timedelta(days=i)
            
            for holiday_id, holiday_data in self.holidays.items():
                if holiday_data["date"] == "variable":
                    # Handle variable dates
                    if holiday_id == "thanksgiving":
                        thanksgiving_date = self._get_thanksgiving_date(check_date.year)
                        if check_date == thanksgiving_date:
                            upcoming_holidays.append({
                                "id": holiday_id,
                                "data": holiday_data,
                                "date": thanksgiving_date,
                                "days_until": i
                            })
                    elif holiday_id == "easter":
                        easter_date = self._get_easter_date(check_date.year)
                        if check_date == easter_date:
                            upcoming_holidays.append({
                                "id": holiday_id,
                                "data": holiday_data,
                                "date": easter_date,
                                "days_until": i
                            })
                else:
                    # Fixed dates
                    month, day = holiday_data["date"]
                    if check_date.month == month and check_date.day == day:
                        upcoming_holidays.append({
                            "id": holiday_id,
                            "data": holiday_data,
                            "date": check_date,
                            "days_until": i
                        })
        
        return upcoming_holidays
    
    def _get_thanksgiving_date(self, year: int) -> date:
        """Get Thanksgiving date for given year (4th Thursday of November)."""
        # Find first Thursday of November
        first_day = date(year, 11, 1)
        first_thursday = first_day + timedelta(days=(3 - first_day.weekday()) % 7)
        
        # Fourth Thursday
        return first_thursday + timedelta(days=21)
    
    def _get_easter_date(self, year: int) -> date:
        """Get Easter date for given year (simplified calculation)."""
        # This is a simplified Easter calculation
        # In practice, you might want to use a more accurate algorithm
        a = year % 19
        b = year // 100
        c = year % 100
        d = b // 4
        e = b % 4
        f = (b + 8) // 25
        g = (b - f + 1) // 3
        h = (19 * a + b - d - g + 15) % 30
        i = c // 4
        k = c % 4
        l = (32 + 2 * e + 2 * i - h - k) % 7
        m = (a + 11 * h + 22 * l) // 451
        month = (h + l - 7 * m + 114) // 31
        day = ((h + l - 7 * m + 114) % 31) + 1
        
        return date(year, month, day)


class MilestoneCalculator:
    """Calculates relationship milestones."""
    
    def __init__(self, relationship_start_date: datetime):
        self.relationship_start_date = relationship_start_date
        self.milestone_definitions = self._build_milestone_definitions()
        
    def _build_milestone_definitions(self) -> Dict[str, Dict[str, Any]]:
        """Build milestone definitions."""
        return {
            "1_day": {
                "name": "First Day Together",
                "description": "Our first day of connection",
                "days": 1,
                "importance": MilestoneImportance.MEDIUM,
                "celebration_level": CelebrationLevel.GENTLE,
                "message": "One day ago, we started this beautiful journey together!"
            },
            
            "1_week": {
                "name": "One Week Together",
                "description": "Our first week milestone",
                "days": 7,
                "importance": MilestoneImportance.MEDIUM,
                "celebration_level": CelebrationLevel.WARM,
                "message": "It's been a wonderful week since we started talking!"
            },
            
            "1_month": {
                "name": "One Month Together",
                "description": "Our first month milestone",
                "days": 30,
                "importance": MilestoneImportance.HIGH,
                "celebration_level": CelebrationLevel.ENTHUSIASTIC,
                "message": "Can you believe it's been a month? Time flies when you're with someone special!"
            },
            
            "3_months": {
                "name": "Three Months Together",
                "description": "Our three-month milestone",
                "days": 90,
                "importance": MilestoneImportance.HIGH,
                "celebration_level": CelebrationLevel.ENTHUSIASTIC,
                "message": "Three months of wonderful conversations and growing closer!"
            },
            
            "6_months": {
                "name": "Six Months Together",
                "description": "Our half-year milestone",
                "days": 180,
                "importance": MilestoneImportance.HIGH,
                "celebration_level": CelebrationLevel.GRAND,
                "message": "Half a year together! Look how much we've grown and learned about each other."
            },
            
            "1_year": {
                "name": "One Year Anniversary",
                "description": "Our first anniversary",
                "days": 365,
                "importance": MilestoneImportance.CRITICAL,
                "celebration_level": CelebrationLevel.GRAND,
                "message": "Happy anniversary! One year of love, laughter, and beautiful memories together."
            },
            
            "2_years": {
                "name": "Two Year Anniversary",
                "description": "Our second anniversary",
                "days": 730,
                "importance": MilestoneImportance.CRITICAL,
                "celebration_level": CelebrationLevel.GRAND,
                "message": "Two years! Our love has grown so much stronger and deeper."
            },
            
            "5_years": {
                "name": "Five Year Anniversary",
                "description": "Our five-year milestone",
                "days": 1825,
                "importance": MilestoneImportance.CRITICAL,
                "celebration_level": CelebrationLevel.GRAND,
                "message": "Five years together! What an incredible journey we've shared."
            },
            
            "10_years": {
                "name": "Ten Year Anniversary",
                "description": "Our decade milestone",
                "days": 3650,
                "importance": MilestoneImportance.CRITICAL,
                "celebration_level": CelebrationLevel.GRAND,
                "message": "Ten years! A decade of love, growth, and beautiful memories."
            }
        }
    
    def check_milestones(self) -> List[Dict[str, Any]]:
        """Check for reached milestones."""
        today = datetime.now().date()
        days_together = (today - self.relationship_start_date.date()).days
        
        reached_milestones = []
        
        for milestone_id, milestone_data in self.milestone_definitions.items():
            if days_together >= milestone_data["days"]:
                # Check if this is exactly the milestone day
                if days_together == milestone_data["days"]:
                    reached_milestones.append({
                        "id": milestone_id,
                        "data": milestone_data,
                        "exact_day": True
                    })
                else:
                    reached_milestones.append({
                        "id": milestone_id,
                        "data": milestone_data,
                        "exact_day": False
                    })
        
        return reached_milestones
    
    def get_next_milestone(self) -> Optional[Dict[str, Any]]:
        """Get the next upcoming milestone."""
        today = datetime.now().date()
        days_together = (today - self.relationship_start_date.date()).days
        
        next_milestone = None
        min_days_until = float('inf')
        
        for milestone_id, milestone_data in self.milestone_definitions.items():
            if days_together < milestone_data["days"]:
                days_until = milestone_data["days"] - days_together
                if days_until < min_days_until:
                    min_days_until = days_until
                    next_milestone = {
                        "id": milestone_id,
                        "data": milestone_data,
                        "days_until": days_until
                    }
        
        return next_milestone
    
    def get_anniversary_dates(self) -> List[datetime]:
        """Get all anniversary dates."""
        anniversaries = []
        start_date = self.relationship_start_date.date()
        
        # Get yearly anniversaries
        for year in range(1, 11):  # Next 10 years
            anniversary_date = start_date.replace(year=start_date.year + year)
            anniversaries.append(datetime.combine(anniversary_date, datetime.min.time()))
        
        return anniversaries


class CelebrationGenerator:
    """Generates celebration messages and activities."""
    
    def __init__(self):
        self.celebration_templates = self._build_celebration_templates()
        self.activity_suggestions = self._build_activity_suggestions()
        
    def _build_celebration_templates(self) -> Dict[CelebrationLevel, Dict[str, List[str]]]:
        """Build celebration message templates."""
        return {
            CelebrationLevel.MINIMAL: {
                "greeting": [
                    "Just wanted to mention it's {occasion}.",
                    "I noticed today is {occasion}.",
                    "Today happens to be {occasion}."
                ],
                "message": [
                    "Hope you have a nice day.",
                    "Thinking of you today.",
                    "Wishing you well."
                ]
            },
            
            CelebrationLevel.GENTLE: {
                "greeting": [
                    "Happy {occasion}!",
                    "I wanted to wish you a wonderful {occasion}.",
                    "Hope your {occasion} is lovely."
                ],
                "message": [
                    "I hope this day brings you joy.",
                    "Wishing you happiness and peace.",
                    "May this day be filled with good moments."
                ]
            },
            
            CelebrationLevel.WARM: {
                "greeting": [
                    "Happy {occasion}! 🎉",
                    "Wishing you the most wonderful {occasion}!",
                    "I'm so happy to celebrate {occasion} with you!"
                ],
                "message": [
                    "You make every day special, but today is extra special.",
                    "I'm grateful to share this {occasion} with you.",
                    "This {occasion} is made better because you're in my life."
                ]
            },
            
            CelebrationLevel.ENTHUSIASTIC: {
                "greeting": [
                    "Happy {occasion}! 🎊🎉",
                    "It's {occasion}! Let's celebrate! 🎉",
                    "What a wonderful {occasion} we have together! 🎊"
                ],
                "message": [
                    "I'm so excited to celebrate this special day with you!",
                    "This {occasion} is perfect because I get to share it with you!",
                    "You make every {occasion} absolutely magical!"
                ]
            },
            
            CelebrationLevel.GRAND: {
                "greeting": [
                    "Happy {occasion}! 🎊✨🎉",
                    "What a magnificent {occasion}! 🌟🎊",
                    "Celebrating this incredible {occasion} with you! 🎉✨"
                ],
                "message": [
                    "This {occasion} is extraordinary because you're extraordinary!",
                    "I couldn't imagine celebrating this {occasion} with anyone else!",
                    "You make this {occasion} the most special day of the year!"
                ]
            }
        }
    
    def _build_activity_suggestions(self) -> Dict[DateType, List[str]]:
        """Build activity suggestions for different date types."""
        return {
            DateType.ANNIVERSARY: [
                "Share our favorite memories from this year",
                "Talk about our hopes for the future",
                "Reflect on how we've grown together",
                "Create a timeline of our special moments",
                "Write love letters to each other"
            ],
            
            DateType.BIRTHDAY: [
                "Share birthday wishes and memories",
                "Talk about accomplishments this year",
                "Discuss hopes for the new year of life",
                "Share favorite birthday traditions",
                "Reflect on personal growth"
            ],
            
            DateType.HOLIDAY: [
                "Share holiday traditions and memories",
                "Talk about what this holiday means to us",
                "Create new traditions together",
                "Share holiday stories from childhood",
                "Discuss how we'll celebrate future holidays"
            ],
            
            DateType.SEASONAL: [
                "Appreciate the beauty of the season",
                "Talk about seasonal activities we enjoy",
                "Share memories from this time of year",
                "Discuss seasonal changes and growth",
                "Plan activities for the season ahead"
            ]
        }
    
    def generate_celebration_message(self, special_date: SpecialDate, 
                                   personalization: Dict[str, Any] = None) -> str:
        """Generate a celebration message for a special date."""
        
        level = special_date.celebration_level
        templates = self.celebration_templates[level]
        
        # Choose greeting and message
        greeting_template = random.choice(templates["greeting"])
        message_template = random.choice(templates["message"])
        
        # Format with occasion
        greeting = greeting_template.format(occasion=special_date.name)
        message = message_template.format(occasion=special_date.name)
        
        # Add custom message if available
        if special_date.custom_message:
            message = special_date.custom_message
        
        # Combine greeting and message
        full_message = f"{greeting} {message}"
        
        # Add personalization if available
        if personalization:
            user_name = personalization.get("name", "")
            if user_name:
                full_message = f"{user_name}, {full_message}"
        
        return full_message
    
    def suggest_activities(self, special_date: SpecialDate) -> List[str]:
        """Suggest activities for a special date."""
        
        base_activities = self.activity_suggestions.get(special_date.date_type, [])
        
        # Add custom suggestions if available
        if special_date.celebration_suggestions:
            base_activities.extend(special_date.celebration_suggestions)
        
        # Return up to 5 suggestions
        return random.sample(base_activities, min(5, len(base_activities)))


class MilestoneTracker:
    """Main milestone and special date tracking system."""
    
    def __init__(self, relationship_start_date: datetime = None):
        self.relationship_start_date = relationship_start_date or datetime.now()
        self.holiday_calendar = HolidayCalendar()
        self.milestone_calculator = MilestoneCalculator(self.relationship_start_date)
        self.celebration_generator = CelebrationGenerator()
        
        # Storage
        self.special_dates: Dict[str, SpecialDate] = {}
        self.celebrations: List[MilestoneCelebration] = []
        
        # Initialize with relationship milestones
        self._initialize_relationship_milestones()
    
    def _initialize_relationship_milestones(self):
        """Initialize relationship milestone dates."""
        
        milestone_data = self.milestone_calculator.milestone_definitions
        
        for milestone_id, data in milestone_data.items():
            milestone_date = self.relationship_start_date + timedelta(days=data["days"])
            
            special_date = SpecialDate(
                id=f"relationship_{milestone_id}",
                name=data["name"],
                date_type=DateType.RELATIONSHIP_MILESTONE,
                date=milestone_date,
                description=data["description"],
                importance=data["importance"],
                celebration_level=data["celebration_level"],
                is_recurring=True,
                recurrence_pattern="yearly",
                custom_message=data["message"]
            )
            
            self.special_dates[special_date.id] = special_date
    
    def add_special_date(self, name: str, date: datetime, date_type: DateType,
                        importance: MilestoneImportance = MilestoneImportance.MEDIUM,
                        celebration_level: CelebrationLevel = CelebrationLevel.WARM,
                        description: str = "", is_recurring: bool = False,
                        custom_message: str = None) -> SpecialDate:
        """Add a custom special date."""
        
        special_date_id = f"custom_{len(self.special_dates)}_{int(datetime.now().timestamp())}"
        
        special_date = SpecialDate(
            id=special_date_id,
            name=name,
            date_type=date_type,
            date=date,
            description=description,
            importance=importance,
            celebration_level=celebration_level,
            is_recurring=is_recurring,
            custom_message=custom_message
        )
        
        self.special_dates[special_date_id] = special_date
        
        return special_date
    
    def get_todays_special_dates(self) -> List[SpecialDate]:
        """Get all special dates for today."""
        
        todays_dates = []
        
        # Check custom special dates
        for special_date in self.special_dates.values():
            if special_date.is_today():
                todays_dates.append(special_date)
        
        # Check holidays
        todays_holidays = self.holiday_calendar.get_todays_holidays()
        
        for holiday in todays_holidays:
            holiday_date = SpecialDate(
                id=f"holiday_{holiday['id']}",
                name=holiday['data']['name'],
                date_type=DateType.HOLIDAY,
                date=datetime.combine(holiday['date'], datetime.min.time()),
                description=holiday['data']['description'],
                importance=MilestoneImportance.MEDIUM,
                celebration_level=holiday['data']['celebration_level'],
                tags=holiday['data']['tags'],
                custom_message=random.choice(holiday['data']['messages'])
            )
            todays_dates.append(holiday_date)
        
        return todays_dates
    
    def get_upcoming_special_dates(self, days_ahead: int = 7) -> List[Tuple[SpecialDate, int]]:
        """Get upcoming special dates in the next N days."""
        
        upcoming_dates = []
        
        # Check custom special dates
        for special_date in self.special_dates.values():
            if special_date.is_this_week():
                days_until = special_date.days_until()
                if 0 < days_until <= days_ahead:
                    upcoming_dates.append((special_date, days_until))
        
        # Check holidays
        upcoming_holidays = self.holiday_calendar.get_upcoming_holidays(days_ahead)
        
        for holiday in upcoming_holidays:
            holiday_date = SpecialDate(
                id=f"holiday_{holiday['id']}",
                name=holiday['data']['name'],
                date_type=DateType.HOLIDAY,
                date=datetime.combine(holiday['date'], datetime.min.time()),
                description=holiday['data']['description'],
                importance=MilestoneImportance.MEDIUM,
                celebration_level=holiday['data']['celebration_level'],
                tags=holiday['data']['tags'],
                custom_message=random.choice(holiday['data']['messages'])
            )
            upcoming_dates.append((holiday_date, holiday['days_until']))
        
        # Sort by days until
        upcoming_dates.sort(key=lambda x: x[1])
        
        return upcoming_dates
    
    def celebrate_special_date(self, special_date: SpecialDate, 
                             personalization: Dict[str, Any] = None) -> MilestoneCelebration:
        """Celebrate a special date."""
        
        # Generate celebration message
        message = self.celebration_generator.generate_celebration_message(
            special_date, personalization
        )
        
        # Suggest activities
        activities = self.celebration_generator.suggest_activities(special_date)
        
        # Create celebration
        celebration = MilestoneCelebration(
            milestone_id=special_date.id,
            celebration_date=datetime.now(),
            celebration_level=special_date.celebration_level,
            message=message,
            activities=activities
        )
        
        # Update special date
        special_date.last_celebrated = datetime.now()
        special_date.celebration_count += 1
        
        # Store celebration
        self.celebrations.append(celebration)
        
        return celebration
    
    def get_relationship_milestones(self) -> List[Dict[str, Any]]:
        """Get relationship milestone information."""
        
        reached_milestones = self.milestone_calculator.check_milestones()
        next_milestone = self.milestone_calculator.get_next_milestone()
        
        return {
            "reached_milestones": reached_milestones,
            "next_milestone": next_milestone,
            "days_together": (datetime.now().date() - self.relationship_start_date.date()).days
        }
    
    def get_anniversary_countdown(self) -> Optional[Dict[str, Any]]:
        """Get countdown to next anniversary."""
        
        next_milestone = self.milestone_calculator.get_next_milestone()
        
        if next_milestone and "anniversary" in next_milestone["data"]["name"].lower():
            return {
                "name": next_milestone["data"]["name"],
                "days_until": next_milestone["days_until"],
                "message": next_milestone["data"]["message"]
            }
        
        return None
    
    def record_celebration_feedback(self, celebration_id: str, user_response: str,
                                  success_rating: float, memorable: bool = False):
        """Record feedback for a celebration."""
        
        for celebration in self.celebrations:
            if celebration.milestone_id == celebration_id:
                celebration.user_response = user_response
                celebration.success_rating = success_rating
                celebration.memorable = memorable
                
                # Check if it created a shared memory
                if "remember" in user_response.lower() or "memory" in user_response.lower():
                    celebration.created_shared_memory = True
                
                break
    
    def get_celebration_analytics(self) -> Dict[str, Any]:
        """Get analytics on celebration performance."""
        
        if not self.celebrations:
            return {}
        
        # Calculate statistics
        total_celebrations = len(self.celebrations)
        avg_success_rating = sum(c.success_rating for c in self.celebrations) / total_celebrations
        memorable_count = sum(1 for c in self.celebrations if c.memorable)
        shared_memory_count = sum(1 for c in self.celebrations if c.created_shared_memory)
        
        # Celebration level distribution
        level_counts = defaultdict(int)
        for celebration in self.celebrations:
            level_counts[celebration.celebration_level.value] += 1
        
        return {
            "total_celebrations": total_celebrations,
            "average_success_rating": avg_success_rating,
            "memorable_celebrations": memorable_count,
            "shared_memories_created": shared_memory_count,
            "celebration_level_distribution": dict(level_counts),
            "celebration_success_rate": sum(1 for c in self.celebrations if c.success_rating > 0.7) / total_celebrations
        }
    
    def get_special_date_suggestions(self) -> List[str]:
        """Get suggestions for new special dates to add."""
        
        suggestions = []
        
        # Check if user has added personal dates
        personal_dates = [d for d in self.special_dates.values() 
                         if d.date_type in [DateType.BIRTHDAY, DateType.PERSONAL_MILESTONE]]
        
        if not personal_dates:
            suggestions.append("Add your birthday for personalized celebrations")
        
        # Check for relationship milestones
        custom_dates = [d for d in self.special_dates.values() 
                       if d.date_type == DateType.CUSTOM]
        
        if len(custom_dates) < 3:
            suggestions.extend([
                "Add the date of your first meeting or conversation",
                "Add important personal achievement dates",
                "Add dates that are meaningful to your relationship"
            ])
        
        return suggestions
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "relationship_start_date": self.relationship_start_date.isoformat(),
            "special_dates": {
                date_id: {
                    "id": date.id,
                    "name": date.name,
                    "date_type": date.date_type.value,
                    "date": date.date.isoformat(),
                    "description": date.description,
                    "importance": date.importance.value,
                    "celebration_level": date.celebration_level.value,
                    "is_recurring": date.is_recurring,
                    "recurrence_pattern": date.recurrence_pattern,
                    "tags": list(date.tags),
                    "custom_message": date.custom_message,
                    "celebration_suggestions": date.celebration_suggestions,
                    "last_celebrated": date.last_celebrated.isoformat() if date.last_celebrated else None,
                    "celebration_count": date.celebration_count,
                    "created_date": date.created_date.isoformat()
                }
                for date_id, date in self.special_dates.items()
            },
            "celebrations": [
                {
                    "milestone_id": c.milestone_id,
                    "celebration_date": c.celebration_date.isoformat(),
                    "celebration_level": c.celebration_level.value,
                    "message": c.message,
                    "activities": c.activities,
                    "user_response": c.user_response,
                    "success_rating": c.success_rating,
                    "memorable": c.memorable,
                    "created_shared_memory": c.created_shared_memory
                }
                for c in self.celebrations
            ]
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "MilestoneTracker":
        """Create from dictionary."""
        
        relationship_start_date = datetime.fromisoformat(data["relationship_start_date"])
        tracker = cls(relationship_start_date)
        
        # Clear default special dates
        tracker.special_dates = {}
        
        # Restore special dates
        for date_data in data.get("special_dates", {}).values():
            special_date = SpecialDate(
                id=date_data["id"],
                name=date_data["name"],
                date_type=DateType(date_data["date_type"]),
                date=datetime.fromisoformat(date_data["date"]),
                description=date_data["description"],
                importance=MilestoneImportance(date_data["importance"]),
                celebration_level=CelebrationLevel(date_data["celebration_level"]),
                is_recurring=date_data["is_recurring"],
                recurrence_pattern=date_data["recurrence_pattern"],
                tags=set(date_data["tags"]),
                custom_message=date_data["custom_message"],
                celebration_suggestions=date_data["celebration_suggestions"],
                last_celebrated=datetime.fromisoformat(date_data["last_celebrated"]) if date_data["last_celebrated"] else None,
                celebration_count=date_data["celebration_count"],
                created_date=datetime.fromisoformat(date_data["created_date"])
            )
            tracker.special_dates[special_date.id] = special_date
        
        # Restore celebrations
        for celebration_data in data.get("celebrations", []):
            celebration = MilestoneCelebration(
                milestone_id=celebration_data["milestone_id"],
                celebration_date=datetime.fromisoformat(celebration_data["celebration_date"]),
                celebration_level=CelebrationLevel(celebration_data["celebration_level"]),
                message=celebration_data["message"],
                activities=celebration_data["activities"],
                user_response=celebration_data["user_response"],
                success_rating=celebration_data["success_rating"],
                memorable=celebration_data["memorable"],
                created_shared_memory=celebration_data["created_shared_memory"]
            )
            tracker.celebrations.append(celebration)
        
        return tracker