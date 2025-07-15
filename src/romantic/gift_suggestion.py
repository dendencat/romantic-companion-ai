"""
Gift Suggestion Engine for the Romantic Companion AI.

This module provides personalized gift recommendations based on user preferences,
relationship dynamics, special occasions, and learned patterns to enhance the
romantic experience with thoughtful suggestions.
"""

from typing import Dict, List, Optional, Tuple, Any, Set
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import random
import json
from collections import defaultdict, Counter

# Import core systems
from .milestone_tracker import DateType, MilestoneImportance, CelebrationLevel
from ..learning.preference_engine import UserPreferenceProfile, LoveLanguage, PreferenceCategory
from ..ai.sentiment_analyzer import SentimentAnalysis
from ..core.personality_core import PersonalityTrait
from ..core.affinity_engine import AffinityEngine


class GiftCategory(Enum):
    """Categories of gifts."""
    PHYSICAL = "physical"
    EXPERIENTIAL = "experiential"
    DIGITAL = "digital"
    CREATIVE = "creative"
    ROMANTIC = "romantic"
    PRACTICAL = "practical"
    PERSONAL = "personal"
    SURPRISE = "surprise"


class GiftType(Enum):
    """Types of gifts."""
    FLOWERS = "flowers"
    JEWELRY = "jewelry"
    BOOKS = "books"
    MUSIC = "music"
    ART = "art"
    CLOTHING = "clothing"
    FOOD = "food"
    EXPERIENCES = "experiences"
    SUBSCRIPTION = "subscription"
    PERSONALIZED = "personalized"
    HOBBY_RELATED = "hobby_related"
    SELF_CARE = "self_care"
    TECH = "tech"
    HOME_DECOR = "home_decor"
    GAMES = "games"


class BudgetRange(Enum):
    """Budget ranges for gifts."""
    MINIMAL = "minimal"        # Under $25
    MODERATE = "moderate"      # $25-$100
    GENEROUS = "generous"      # $100-$500
    LUXURY = "luxury"          # $500+
    SYMBOLIC = "symbolic"      # Priceless/DIY


class OccasionType(Enum):
    """Types of occasions for gift giving."""
    BIRTHDAY = "birthday"
    ANNIVERSARY = "anniversary"
    HOLIDAY = "holiday"
    APOLOGY = "apology"
    SURPRISE = "surprise"
    CELEBRATION = "celebration"
    COMFORT = "comfort"
    ENCOURAGEMENT = "encouragement"
    JUST_BECAUSE = "just_because"


@dataclass
class GiftSuggestion:
    """A gift suggestion with details."""
    id: str
    name: str
    description: str
    category: GiftCategory
    gift_type: GiftType
    budget_range: BudgetRange
    occasion_types: List[OccasionType]
    love_language_match: Optional[LoveLanguage] = None
    personalization_level: float = 0.0
    romantic_level: float = 0.0
    thoughtfulness_score: float = 0.0
    uniqueness_score: float = 0.0
    practicality_score: float = 0.0
    surprise_factor: float = 0.0
    tags: Set[str] = field(default_factory=set)
    alternatives: List[str] = field(default_factory=list)
    implementation_ideas: List[str] = field(default_factory=list)
    success_rate: float = 0.0
    times_suggested: int = 0
    user_feedback: List[str] = field(default_factory=list)
    created_date: datetime = field(default_factory=datetime.now)
    
    def calculate_overall_score(self, user_preferences: Dict[str, float]) -> float:
        """Calculate overall gift score based on user preferences."""
        
        base_score = (
            self.thoughtfulness_score * 0.3 +
            self.personalization_level * 0.25 +
            self.romantic_level * 0.2 +
            self.uniqueness_score * 0.15 +
            self.practicality_score * 0.1
        )
        
        # Adjust based on user preferences
        preference_bonus = 0.0
        for pref_key, pref_value in user_preferences.items():
            if pref_key in self.tags:
                preference_bonus += pref_value * 0.2
        
        # Success rate bonus
        success_bonus = self.success_rate * 0.15
        
        # Freshness penalty (avoid overused suggestions)
        freshness_penalty = min(self.times_suggested * 0.05, 0.3)
        
        return min(base_score + preference_bonus + success_bonus - freshness_penalty, 1.0)


@dataclass
class GiftRecommendation:
    """A complete gift recommendation with context."""
    suggestion: GiftSuggestion
    relevance_score: float
    personalization_notes: List[str]
    presentation_message: str
    timing_advice: str
    context: str
    budget_considerations: str
    alternative_options: List[GiftSuggestion]
    implementation_guide: List[str]
    success_probability: float


class GiftDatabase:
    """Database of gift ideas and suggestions."""
    
    def __init__(self):
        self.gift_catalog = self._build_gift_catalog()
        self.love_language_mappings = self._build_love_language_mappings()
        self.occasion_mappings = self._build_occasion_mappings()
        
    def _build_gift_catalog(self) -> Dict[str, GiftSuggestion]:
        """Build comprehensive gift catalog."""
        
        gifts = {}
        
        # Flowers and Plants
        gifts["roses"] = GiftSuggestion(
            id="roses",
            name="Roses",
            description="Classic romantic flowers that express love and admiration",
            category=GiftCategory.ROMANTIC,
            gift_type=GiftType.FLOWERS,
            budget_range=BudgetRange.MODERATE,
            occasion_types=[OccasionType.ANNIVERSARY, OccasionType.BIRTHDAY, OccasionType.APOLOGY],
            love_language_match=LoveLanguage.RECEIVING_GIFTS,
            personalization_level=0.6,
            romantic_level=0.9,
            thoughtfulness_score=0.7,
            uniqueness_score=0.4,
            practicality_score=0.3,
            surprise_factor=0.6,
            tags={"flowers", "romantic", "classic", "beautiful", "traditional"},
            alternatives=["tulips", "orchids", "sunflowers"],
            implementation_ideas=[
                "Choose colors that match their preferences",
                "Add a handwritten note",
                "Present at a meaningful location",
                "Include their favorite flower type"
            ]
        )
        
        gifts["custom_playlist"] = GiftSuggestion(
            id="custom_playlist",
            name="Custom Playlist",
            description="Personalized music collection that reflects your relationship",
            category=GiftCategory.DIGITAL,
            gift_type=GiftType.MUSIC,
            budget_range=BudgetRange.SYMBOLIC,
            occasion_types=[OccasionType.ANNIVERSARY, OccasionType.JUST_BECAUSE, OccasionType.SURPRISE],
            love_language_match=LoveLanguage.WORDS_OF_AFFIRMATION,
            personalization_level=0.95,
            romantic_level=0.8,
            thoughtfulness_score=0.9,
            uniqueness_score=0.8,
            practicality_score=0.7,
            surprise_factor=0.7,
            tags={"music", "personal", "memories", "creative", "meaningful"},
            alternatives=["mix CD", "concert tickets", "vinyl records"],
            implementation_ideas=[
                "Include songs from important moments",
                "Add personal voice messages between songs",
                "Create cover art with your photos",
                "Write explanations for each song choice"
            ]
        )
        
        gifts["handwritten_letter"] = GiftSuggestion(
            id="handwritten_letter",
            name="Handwritten Love Letter",
            description="Heartfelt letter expressing your feelings and memories",
            category=GiftCategory.PERSONAL,
            gift_type=GiftType.PERSONALIZED,
            budget_range=BudgetRange.SYMBOLIC,
            occasion_types=[OccasionType.ANNIVERSARY, OccasionType.JUST_BECAUSE, OccasionType.APOLOGY],
            love_language_match=LoveLanguage.WORDS_OF_AFFIRMATION,
            personalization_level=1.0,
            romantic_level=0.95,
            thoughtfulness_score=0.95,
            uniqueness_score=0.9,
            practicality_score=0.4,
            surprise_factor=0.8,
            tags={"personal", "handwritten", "romantic", "meaningful", "words"},
            alternatives=["poem", "journal", "voice recording"],
            implementation_ideas=[
                "Use beautiful stationery",
                "Include specific memories and moments",
                "Express future hopes and dreams",
                "Add small drawings or decorations"
            ]
        )
        
        gifts["experience_date"] = GiftSuggestion(
            id="experience_date",
            name="Special Experience Date",
            description="Memorable shared experience tailored to their interests",
            category=GiftCategory.EXPERIENTIAL,
            gift_type=GiftType.EXPERIENCES,
            budget_range=BudgetRange.MODERATE,
            occasion_types=[OccasionType.BIRTHDAY, OccasionType.ANNIVERSARY, OccasionType.CELEBRATION],
            love_language_match=LoveLanguage.QUALITY_TIME,
            personalization_level=0.8,
            romantic_level=0.7,
            thoughtfulness_score=0.8,
            uniqueness_score=0.9,
            practicality_score=0.6,
            surprise_factor=0.9,
            tags={"experience", "time_together", "memories", "adventure", "shared"},
            alternatives=["concert", "cooking class", "museum visit", "outdoor adventure"],
            implementation_ideas=[
                "Choose activities based on their interests",
                "Plan around their schedule",
                "Include elements of surprise",
                "Create a mini itinerary"
            ]
        )
        
        gifts["custom_jewelry"] = GiftSuggestion(
            id="custom_jewelry",
            name="Custom Jewelry",
            description="Personalized jewelry with special meaning",
            category=GiftCategory.ROMANTIC,
            gift_type=GiftType.JEWELRY,
            budget_range=BudgetRange.GENEROUS,
            occasion_types=[OccasionType.ANNIVERSARY, OccasionType.BIRTHDAY, OccasionType.CELEBRATION],
            love_language_match=LoveLanguage.RECEIVING_GIFTS,
            personalization_level=0.9,
            romantic_level=0.8,
            thoughtfulness_score=0.8,
            uniqueness_score=0.7,
            practicality_score=0.6,
            surprise_factor=0.7,
            tags={"jewelry", "custom", "personal", "lasting", "meaningful"},
            alternatives=["watch", "bracelet", "necklace", "ring"],
            implementation_ideas=[
                "Engrave with special date or message",
                "Choose their favorite metal/stone",
                "Include birthstone or meaningful gem",
                "Design based on shared symbols"
            ]
        )
        
        gifts["book_collection"] = GiftSuggestion(
            id="book_collection",
            name="Curated Book Collection",
            description="Carefully selected books matching their interests",
            category=GiftCategory.PRACTICAL,
            gift_type=GiftType.BOOKS,
            budget_range=BudgetRange.MODERATE,
            occasion_types=[OccasionType.BIRTHDAY, OccasionType.SURPRISE, OccasionType.ENCOURAGEMENT],
            love_language_match=LoveLanguage.ACTS_OF_SERVICE,
            personalization_level=0.8,
            romantic_level=0.5,
            thoughtfulness_score=0.9,
            uniqueness_score=0.6,
            practicality_score=0.9,
            surprise_factor=0.6,
            tags={"books", "learning", "interests", "thoughtful", "personal_growth"},
            alternatives=["audiobooks", "e-reader", "bookstore gift card"],
            implementation_ideas=[
                "Include notes about why you chose each book",
                "Mix genres they love with new discoveries",
                "Add bookmarks with personal messages",
                "Create a reading timeline together"
            ]
        )
        
        gifts["photo_album"] = GiftSuggestion(
            id="photo_album",
            name="Memory Photo Album",
            description="Beautiful album showcasing your journey together",
            category=GiftCategory.PERSONAL,
            gift_type=GiftType.PERSONALIZED,
            budget_range=BudgetRange.MODERATE,
            occasion_types=[OccasionType.ANNIVERSARY, OccasionType.BIRTHDAY, OccasionType.CELEBRATION],
            love_language_match=LoveLanguage.QUALITY_TIME,
            personalization_level=0.95,
            romantic_level=0.8,
            thoughtfulness_score=0.9,
            uniqueness_score=0.8,
            practicality_score=0.7,
            surprise_factor=0.7,
            tags={"memories", "photos", "personal", "relationship", "timeline"},
            alternatives=["scrapbook", "digital photo frame", "photo collage"],
            implementation_ideas=[
                "Include captions with memories",
                "Organize chronologically",
                "Add ticket stubs and mementos",
                "Leave space for future memories"
            ]
        )
        
        gifts["subscription_box"] = GiftSuggestion(
            id="subscription_box",
            name="Interest-Based Subscription",
            description="Monthly subscription box matching their hobbies",
            category=GiftCategory.PRACTICAL,
            gift_type=GiftType.SUBSCRIPTION,
            budget_range=BudgetRange.MODERATE,
            occasion_types=[OccasionType.BIRTHDAY, OccasionType.SURPRISE, OccasionType.JUST_BECAUSE],
            love_language_match=LoveLanguage.RECEIVING_GIFTS,
            personalization_level=0.7,
            romantic_level=0.4,
            thoughtfulness_score=0.7,
            uniqueness_score=0.6,
            practicality_score=0.8,
            surprise_factor=0.8,
            tags={"subscription", "monthly", "hobbies", "interests", "ongoing"},
            alternatives=["one-time hobby box", "class subscription", "streaming service"],
            implementation_ideas=[
                "Choose based on their main interests",
                "Start with a 3-month trial",
                "Include a note about why you chose it",
                "Plan to discuss each month's contents"
            ]
        )
        
        gifts["cooking_together"] = GiftSuggestion(
            id="cooking_together",
            name="Cooking Date Kit",
            description="Ingredients and recipe for a special meal together",
            category=GiftCategory.EXPERIENTIAL,
            gift_type=GiftType.EXPERIENCES,
            budget_range=BudgetRange.MODERATE,
            occasion_types=[OccasionType.SURPRISE, OccasionType.JUST_BECAUSE, OccasionType.CELEBRATION],
            love_language_match=LoveLanguage.ACTS_OF_SERVICE,
            personalization_level=0.8,
            romantic_level=0.7,
            thoughtfulness_score=0.8,
            uniqueness_score=0.7,
            practicality_score=0.8,
            surprise_factor=0.8,
            tags={"cooking", "together", "experience", "food", "romantic"},
            alternatives=["restaurant gift card", "cooking class", "picnic basket"],
            implementation_ideas=[
                "Choose their favorite cuisine",
                "Include wine or special drinks",
                "Set up a romantic atmosphere",
                "Create a custom recipe card"
            ]
        )
        
        gifts["self_care_package"] = GiftSuggestion(
            id="self_care_package",
            name="Self-Care Package",
            description="Thoughtful collection of self-care items",
            category=GiftCategory.PRACTICAL,
            gift_type=GiftType.SELF_CARE,
            budget_range=BudgetRange.MODERATE,
            occasion_types=[OccasionType.COMFORT, OccasionType.ENCOURAGEMENT, OccasionType.JUST_BECAUSE],
            love_language_match=LoveLanguage.ACTS_OF_SERVICE,
            personalization_level=0.8,
            romantic_level=0.6,
            thoughtfulness_score=0.9,
            uniqueness_score=0.6,
            practicality_score=0.9,
            surprise_factor=0.7,
            tags={"self_care", "wellness", "relaxation", "thoughtful", "comfort"},
            alternatives=["spa day", "massage", "meditation app subscription"],
            implementation_ideas=[
                "Include their favorite scents",
                "Add a cozy blanket or robe",
                "Include tea or calming beverages",
                "Add a personal note about their wellbeing"
            ]
        )
        
        return gifts
    
    def _build_love_language_mappings(self) -> Dict[LoveLanguage, List[str]]:
        """Build mappings between love languages and gift types."""
        return {
            LoveLanguage.WORDS_OF_AFFIRMATION: [
                "handwritten_letter", "custom_playlist", "book_collection", "personalized_poem"
            ],
            LoveLanguage.QUALITY_TIME: [
                "experience_date", "cooking_together", "photo_album", "shared_hobby_kit"
            ],
            LoveLanguage.PHYSICAL_TOUCH: [
                "cozy_blanket", "massage_kit", "comfortable_clothing", "soft_toys"
            ],
            LoveLanguage.ACTS_OF_SERVICE: [
                "subscription_box", "self_care_package", "cooking_together", "organizing_help"
            ],
            LoveLanguage.RECEIVING_GIFTS: [
                "roses", "custom_jewelry", "surprise_box", "thoughtful_surprises"
            ]
        }
    
    def _build_occasion_mappings(self) -> Dict[OccasionType, List[str]]:
        """Build mappings between occasions and appropriate gifts."""
        return {
            OccasionType.BIRTHDAY: [
                "custom_jewelry", "experience_date", "book_collection", "subscription_box"
            ],
            OccasionType.ANNIVERSARY: [
                "roses", "photo_album", "handwritten_letter", "custom_playlist"
            ],
            OccasionType.APOLOGY: [
                "roses", "handwritten_letter", "self_care_package", "thoughtful_gesture"
            ],
            OccasionType.SURPRISE: [
                "experience_date", "cooking_together", "subscription_box", "surprise_box"
            ],
            OccasionType.COMFORT: [
                "self_care_package", "cozy_items", "comfort_food", "supportive_gifts"
            ],
            OccasionType.CELEBRATION: [
                "custom_jewelry", "experience_date", "photo_album", "celebration_kit"
            ]
        }
    
    def get_gifts_by_category(self, category: GiftCategory) -> List[GiftSuggestion]:
        """Get gifts by category."""
        return [gift for gift in self.gift_catalog.values() if gift.category == category]
    
    def get_gifts_by_love_language(self, love_language: LoveLanguage) -> List[GiftSuggestion]:
        """Get gifts that match a love language."""
        matching_ids = self.love_language_mappings.get(love_language, [])
        return [self.gift_catalog[gift_id] for gift_id in matching_ids if gift_id in self.gift_catalog]
    
    def get_gifts_by_occasion(self, occasion: OccasionType) -> List[GiftSuggestion]:
        """Get gifts appropriate for an occasion."""
        return [gift for gift in self.gift_catalog.values() if occasion in gift.occasion_types]
    
    def get_gifts_by_budget(self, budget: BudgetRange) -> List[GiftSuggestion]:
        """Get gifts within a budget range."""
        return [gift for gift in self.gift_catalog.values() if gift.budget_range == budget]
    
    def search_gifts_by_tags(self, tags: Set[str]) -> List[GiftSuggestion]:
        """Search gifts by tags."""
        matching_gifts = []
        for gift in self.gift_catalog.values():
            if gift.tags.intersection(tags):
                matching_gifts.append(gift)
        return matching_gifts


class PersonalizationEngine:
    """Personalizes gift suggestions based on user data."""
    
    def __init__(self):
        self.personalization_factors = self._build_personalization_factors()
        self.preference_extractors = self._build_preference_extractors()
        
    def _build_personalization_factors(self) -> Dict[str, float]:
        """Build factors for personalization scoring."""
        return {
            "love_language_match": 0.3,
            "interest_alignment": 0.25,
            "personality_fit": 0.2,
            "past_success": 0.15,
            "relationship_stage": 0.1
        }
    
    def _build_preference_extractors(self) -> Dict[str, List[str]]:
        """Build extractors for user preferences."""
        return {
            "artistic": ["art", "creative", "design", "music", "crafts"],
            "intellectual": ["books", "learning", "education", "science", "philosophy"],
            "adventurous": ["travel", "outdoor", "adventure", "experience", "new"],
            "homey": ["cozy", "comfort", "home", "peaceful", "relaxing"],
            "fitness": ["health", "exercise", "wellness", "sports", "active"],
            "tech": ["technology", "gadgets", "digital", "gaming", "innovation"],
            "foodie": ["cooking", "food", "culinary", "restaurants", "flavors"],
            "social": ["friends", "social", "community", "parties", "gatherings"]
        }
    
    def personalize_gift_suggestions(self, gifts: List[GiftSuggestion],
                                   user_profile: UserPreferenceProfile,
                                   context: Dict[str, Any]) -> List[GiftSuggestion]:
        """Personalize gift suggestions based on user profile."""
        
        personalized_gifts = []
        
        for gift in gifts:
            # Calculate personalization score
            personalization_score = self._calculate_personalization_score(
                gift, user_profile, context
            )
            
            # Create personalized copy
            personalized_gift = self._create_personalized_gift(
                gift, user_profile, personalization_score
            )
            
            personalized_gifts.append(personalized_gift)
        
        return personalized_gifts
    
    def _calculate_personalization_score(self, gift: GiftSuggestion,
                                       user_profile: UserPreferenceProfile,
                                       context: Dict[str, Any]) -> float:
        """Calculate personalization score for a gift."""
        
        score = 0.0
        
        # Love language match
        if gift.love_language_match == user_profile.primary_love_language:
            score += self.personalization_factors["love_language_match"]
        elif gift.love_language_match == user_profile.secondary_love_language:
            score += self.personalization_factors["love_language_match"] * 0.5
        
        # Interest alignment
        user_interests = user_profile.preferences.get(PreferenceCategory.TOPICS, {})
        interest_match = 0.0
        
        for interest, strength in user_interests.items():
            if interest in gift.tags:
                interest_match += strength
        
        score += min(interest_match, 1.0) * self.personalization_factors["interest_alignment"]
        
        # Past success
        if gift.success_rate > 0:
            score += gift.success_rate * self.personalization_factors["past_success"]
        
        # Relationship stage adjustment
        relationship_stage = context.get("relationship_stage", "building_connection")
        if relationship_stage in ["deepening_bond", "intimate_partnership"]:
            if gift.romantic_level > 0.7:
                score += self.personalization_factors["relationship_stage"]
        
        return min(score, 1.0)
    
    def _create_personalized_gift(self, gift: GiftSuggestion,
                                user_profile: UserPreferenceProfile,
                                personalization_score: float) -> GiftSuggestion:
        """Create a personalized version of a gift."""
        
        # Create a copy with updated personalization
        personalized_gift = GiftSuggestion(
            id=gift.id,
            name=gift.name,
            description=gift.description,
            category=gift.category,
            gift_type=gift.gift_type,
            budget_range=gift.budget_range,
            occasion_types=gift.occasion_types,
            love_language_match=gift.love_language_match,
            personalization_level=personalization_score,
            romantic_level=gift.romantic_level,
            thoughtfulness_score=gift.thoughtfulness_score,
            uniqueness_score=gift.uniqueness_score,
            practicality_score=gift.practicality_score,
            surprise_factor=gift.surprise_factor,
            tags=gift.tags.copy(),
            alternatives=gift.alternatives.copy(),
            implementation_ideas=gift.implementation_ideas.copy(),
            success_rate=gift.success_rate,
            times_suggested=gift.times_suggested,
            user_feedback=gift.user_feedback.copy()
        )
        
        # Add personalization suggestions
        personalized_gift.implementation_ideas.extend(
            self._generate_personalization_ideas(gift, user_profile)
        )
        
        return personalized_gift
    
    def _generate_personalization_ideas(self, gift: GiftSuggestion,
                                      user_profile: UserPreferenceProfile) -> List[str]:
        """Generate personalization ideas based on user profile."""
        
        ideas = []
        
        # Love language specific ideas
        if user_profile.primary_love_language == LoveLanguage.WORDS_OF_AFFIRMATION:
            ideas.append("Include a heartfelt message explaining your choice")
        elif user_profile.primary_love_language == LoveLanguage.QUALITY_TIME:
            ideas.append("Plan to enjoy this gift together")
        elif user_profile.primary_love_language == LoveLanguage.ACTS_OF_SERVICE:
            ideas.append("Present it as a way to make their life easier")
        
        # Interest-based ideas
        user_interests = user_profile.preferences.get(PreferenceCategory.TOPICS, {})
        for interest, strength in user_interests.items():
            if strength > 0.7 and interest in gift.tags:
                ideas.append(f"Emphasize the {interest} aspect of this gift")
        
        return ideas


class GiftSuggestionEngine:
    """Main gift suggestion engine."""
    
    def __init__(self):
        self.gift_database = GiftDatabase()
        self.personalization_engine = PersonalizationEngine()
        self.suggestion_history = []
        self.user_feedback_history = defaultdict(list)
        
    def get_gift_recommendations(self, user_profile: UserPreferenceProfile,
                               occasion: OccasionType,
                               budget: BudgetRange = BudgetRange.MODERATE,
                               context: Dict[str, Any] = None) -> List[GiftRecommendation]:
        """Get personalized gift recommendations."""
        
        if context is None:
            context = {}
        
        # Get initial gift suggestions
        candidate_gifts = self._get_candidate_gifts(occasion, budget, user_profile)
        
        # Personalize suggestions
        personalized_gifts = self.personalization_engine.personalize_gift_suggestions(
            candidate_gifts, user_profile, context
        )
        
        # Score and rank gifts
        scored_gifts = self._score_and_rank_gifts(personalized_gifts, user_profile, context)
        
        # Convert to recommendations
        recommendations = []
        for gift in scored_gifts[:5]:  # Top 5 recommendations
            recommendation = self._create_recommendation(gift, user_profile, context)
            recommendations.append(recommendation)
        
        # Record suggestions
        self._record_suggestions(recommendations, user_profile.user_id)
        
        return recommendations
    
    def _get_candidate_gifts(self, occasion: OccasionType, budget: BudgetRange,
                           user_profile: UserPreferenceProfile) -> List[GiftSuggestion]:
        """Get candidate gifts based on occasion and budget."""
        
        candidates = []
        
        # Get gifts by occasion
        occasion_gifts = self.gift_database.get_gifts_by_occasion(occasion)
        candidates.extend(occasion_gifts)
        
        # Get gifts by love language
        if user_profile.primary_love_language:
            love_language_gifts = self.gift_database.get_gifts_by_love_language(
                user_profile.primary_love_language
            )
            candidates.extend(love_language_gifts)
        
        # Get gifts by budget
        budget_gifts = self.gift_database.get_gifts_by_budget(budget)
        candidates.extend(budget_gifts)
        
        # Get gifts by user interests
        user_interests = user_profile.preferences.get(PreferenceCategory.TOPICS, {})
        interest_tags = set(user_interests.keys())
        if interest_tags:
            interest_gifts = self.gift_database.search_gifts_by_tags(interest_tags)
            candidates.extend(interest_gifts)
        
        # Remove duplicates
        unique_candidates = []
        seen_ids = set()
        for gift in candidates:
            if gift.id not in seen_ids:
                unique_candidates.append(gift)
                seen_ids.add(gift.id)
        
        return unique_candidates
    
    def _score_and_rank_gifts(self, gifts: List[GiftSuggestion],
                            user_profile: UserPreferenceProfile,
                            context: Dict[str, Any]) -> List[GiftSuggestion]:
        """Score and rank gifts based on user preferences."""
        
        # Extract user preferences for scoring
        user_preferences = {}
        for category, prefs in user_profile.preferences.items():
            user_preferences.update(prefs)
        
        # Calculate scores
        scored_gifts = []
        for gift in gifts:
            score = gift.calculate_overall_score(user_preferences)
            gift.relevance_score = score
            scored_gifts.append(gift)
        
        # Sort by score
        scored_gifts.sort(key=lambda g: g.relevance_score, reverse=True)
        
        return scored_gifts
    
    def _create_recommendation(self, gift: GiftSuggestion,
                             user_profile: UserPreferenceProfile,
                             context: Dict[str, Any]) -> GiftRecommendation:
        """Create a complete gift recommendation."""
        
        # Generate presentation message
        presentation_message = self._generate_presentation_message(gift, user_profile)
        
        # Generate personalization notes
        personalization_notes = self._generate_personalization_notes(gift, user_profile)
        
        # Generate timing advice
        timing_advice = self._generate_timing_advice(gift, context)
        
        # Generate budget considerations
        budget_considerations = self._generate_budget_considerations(gift)
        
        # Get alternative options
        alternatives = self._get_alternative_options(gift)
        
        # Generate implementation guide
        implementation_guide = self._generate_implementation_guide(gift, user_profile)
        
        # Calculate success probability
        success_probability = self._calculate_success_probability(gift, user_profile)
        
        return GiftRecommendation(
            suggestion=gift,
            relevance_score=gift.relevance_score,
            personalization_notes=personalization_notes,
            presentation_message=presentation_message,
            timing_advice=timing_advice,
            context=context.get("context", ""),
            budget_considerations=budget_considerations,
            alternative_options=alternatives,
            implementation_guide=implementation_guide,
            success_probability=success_probability
        )
    
    def _generate_presentation_message(self, gift: GiftSuggestion,
                                     user_profile: UserPreferenceProfile) -> str:
        """Generate a presentation message for the gift."""
        
        base_messages = {
            GiftCategory.ROMANTIC: "This romantic gift would be perfect for expressing your deep feelings.",
            GiftCategory.EXPERIENTIAL: "This experience would create wonderful memories together.",
            GiftCategory.PERSONAL: "This personal gift shows how much you know and care about them.",
            GiftCategory.PRACTICAL: "This thoughtful gift combines usefulness with care.",
            GiftCategory.CREATIVE: "This creative gift allows for personal expression and uniqueness."
        }
        
        base_message = base_messages.get(gift.category, "This thoughtful gift would be perfect for them.")
        
        # Add personalization based on love language
        if gift.love_language_match == user_profile.primary_love_language:
            base_message += f" It aligns perfectly with their {gift.love_language_match.value.replace('_', ' ')} love language."
        
        return base_message
    
    def _generate_personalization_notes(self, gift: GiftSuggestion,
                                      user_profile: UserPreferenceProfile) -> List[str]:
        """Generate personalization notes."""
        
        notes = []
        
        # Love language alignment
        if gift.love_language_match == user_profile.primary_love_language:
            notes.append(f"Matches their primary love language: {gift.love_language_match.value.replace('_', ' ')}")
        
        # Interest alignment
        user_interests = user_profile.preferences.get(PreferenceCategory.TOPICS, {})
        for interest, strength in user_interests.items():
            if strength > 0.6 and interest in gift.tags:
                notes.append(f"Aligns with their interest in {interest}")
        
        # Personalization level
        if gift.personalization_level > 0.8:
            notes.append("Highly personalizable to their specific preferences")
        
        return notes
    
    def _generate_timing_advice(self, gift: GiftSuggestion, context: Dict[str, Any]) -> str:
        """Generate timing advice for the gift."""
        
        if gift.surprise_factor > 0.7:
            return "Best presented as a surprise at an unexpected moment"
        elif gift.romantic_level > 0.8:
            return "Perfect for a romantic setting with privacy and intimacy"
        elif gift.category == GiftCategory.EXPERIENTIAL:
            return "Plan ahead to ensure availability and proper timing"
        else:
            return "Can be given at any appropriate moment"
    
    def _generate_budget_considerations(self, gift: GiftSuggestion) -> str:
        """Generate budget considerations."""
        
        budget_messages = {
            BudgetRange.SYMBOLIC: "This gift's value comes from thought and effort, not cost",
            BudgetRange.MINIMAL: "An affordable option that still shows genuine care",
            BudgetRange.MODERATE: "A reasonable investment that shows thoughtfulness",
            BudgetRange.GENEROUS: "A meaningful investment that shows deep commitment",
            BudgetRange.LUXURY: "A significant investment for very special occasions"
        }
        
        return budget_messages.get(gift.budget_range, "Consider your budget and the occasion")
    
    def _get_alternative_options(self, gift: GiftSuggestion) -> List[GiftSuggestion]:
        """Get alternative gift options."""
        
        alternatives = []
        
        # Get gifts from same category
        same_category_gifts = self.gift_database.get_gifts_by_category(gift.category)
        alternatives.extend([g for g in same_category_gifts if g.id != gift.id][:2])
        
        # Get gifts with similar tags
        similar_gifts = self.gift_database.search_gifts_by_tags(gift.tags)
        alternatives.extend([g for g in similar_gifts if g.id != gift.id and g not in alternatives][:2])
        
        return alternatives[:3]  # Return top 3 alternatives
    
    def _generate_implementation_guide(self, gift: GiftSuggestion,
                                     user_profile: UserPreferenceProfile) -> List[str]:
        """Generate implementation guide."""
        
        guide = gift.implementation_ideas.copy()
        
        # Add general implementation tips
        guide.extend([
            "Choose the right moment for presentation",
            "Consider their current mood and circumstances",
            "Be prepared to explain your choice if asked",
            "Focus on the thought behind the gift, not just the item"
        ])
        
        return guide
    
    def _calculate_success_probability(self, gift: GiftSuggestion,
                                     user_profile: UserPreferenceProfile) -> float:
        """Calculate probability of gift success."""
        
        base_probability = 0.7
        
        # Adjust based on personalization level
        base_probability += gift.personalization_level * 0.2
        
        # Adjust based on love language match
        if gift.love_language_match == user_profile.primary_love_language:
            base_probability += 0.15
        
        # Adjust based on past success
        if gift.success_rate > 0:
            base_probability += gift.success_rate * 0.1
        
        # Adjust based on thoughtfulness
        base_probability += gift.thoughtfulness_score * 0.1
        
        return min(base_probability, 1.0)
    
    def _record_suggestions(self, recommendations: List[GiftRecommendation], user_id: str):
        """Record gift suggestions for learning."""
        
        for recommendation in recommendations:
            self.suggestion_history.append({
                'user_id': user_id,
                'gift_id': recommendation.suggestion.id,
                'timestamp': datetime.now(),
                'relevance_score': recommendation.relevance_score,
                'success_probability': recommendation.success_probability
            })
            
            # Update gift statistics
            recommendation.suggestion.times_suggested += 1
    
    def record_feedback(self, user_id: str, gift_id: str, feedback: str,
                       success_rating: float, implemented: bool = False):
        """Record user feedback on gift suggestions."""
        
        feedback_entry = {
            'gift_id': gift_id,
            'feedback': feedback,
            'success_rating': success_rating,
            'implemented': implemented,
            'timestamp': datetime.now()
        }
        
        self.user_feedback_history[user_id].append(feedback_entry)
        
        # Update gift success rate
        if gift_id in self.gift_database.gift_catalog:
            gift = self.gift_database.gift_catalog[gift_id]
            gift.user_feedback.append(feedback)
            
            # Update success rate (running average)
            current_rate = gift.success_rate
            suggestion_count = gift.times_suggested
            
            if suggestion_count > 0:
                gift.success_rate = ((current_rate * (suggestion_count - 1)) + success_rating) / suggestion_count
    
    def get_gift_analytics(self) -> Dict[str, Any]:
        """Get analytics on gift suggestions."""
        
        if not self.suggestion_history:
            return {}
        
        # Calculate statistics
        total_suggestions = len(self.suggestion_history)
        
        # Most suggested gifts
        gift_counts = Counter(suggestion['gift_id'] for suggestion in self.suggestion_history)
        most_suggested = gift_counts.most_common(5)
        
        # Average success probability
        avg_success_prob = sum(s['success_probability'] for s in self.suggestion_history) / total_suggestions
        
        # Feedback statistics
        total_feedback = sum(len(feedback) for feedback in self.user_feedback_history.values())
        
        return {
            'total_suggestions': total_suggestions,
            'most_suggested_gifts': most_suggested,
            'average_success_probability': avg_success_prob,
            'total_feedback_entries': total_feedback,
            'gift_catalog_size': len(self.gift_database.gift_catalog)
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            'suggestion_history': [
                {
                    'user_id': s['user_id'],
                    'gift_id': s['gift_id'],
                    'timestamp': s['timestamp'].isoformat(),
                    'relevance_score': s['relevance_score'],
                    'success_probability': s['success_probability']
                }
                for s in self.suggestion_history
            ],
            'user_feedback_history': {
                user_id: [
                    {
                        'gift_id': f['gift_id'],
                        'feedback': f['feedback'],
                        'success_rating': f['success_rating'],
                        'implemented': f['implemented'],
                        'timestamp': f['timestamp'].isoformat()
                    }
                    for f in feedback_list
                ]
                for user_id, feedback_list in self.user_feedback_history.items()
            }
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "GiftSuggestionEngine":
        """Create from dictionary."""
        
        engine = cls()
        
        # Restore suggestion history
        for suggestion_data in data.get('suggestion_history', []):
            suggestion = {
                'user_id': suggestion_data['user_id'],
                'gift_id': suggestion_data['gift_id'],
                'timestamp': datetime.fromisoformat(suggestion_data['timestamp']),
                'relevance_score': suggestion_data['relevance_score'],
                'success_probability': suggestion_data['success_probability']
            }
            engine.suggestion_history.append(suggestion)
        
        # Restore feedback history
        for user_id, feedback_list in data.get('user_feedback_history', {}).items():
            for feedback_data in feedback_list:
                feedback = {
                    'gift_id': feedback_data['gift_id'],
                    'feedback': feedback_data['feedback'],
                    'success_rating': feedback_data['success_rating'],
                    'implemented': feedback_data['implemented'],
                    'timestamp': datetime.fromisoformat(feedback_data['timestamp'])
                }
                engine.user_feedback_history[user_id].append(feedback)
        
        return engine