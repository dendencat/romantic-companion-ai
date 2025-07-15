from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import json
import math
import random
from collections import defaultdict


class PersonalityTrait(Enum):
    """Big Five personality traits."""
    OPENNESS = "openness"
    CONSCIENTIOUSNESS = "conscientiousness"
    EXTRAVERSION = "extraversion"
    AGREEABLENESS = "agreeableness"
    NEUROTICISM = "neuroticism"


class PersonalityFacet(Enum):
    """Personality facets for more granular control."""
    # Openness facets
    IMAGINATION = "imagination"
    ARTISTIC_INTERESTS = "artistic_interests"
    EMOTIONALITY = "emotionality"
    ADVENTUROUSNESS = "adventurousness"
    INTELLECT = "intellect"
    LIBERALISM = "liberalism"
    
    # Conscientiousness facets
    SELF_EFFICACY = "self_efficacy"
    ORDERLINESS = "orderliness"
    DUTIFULNESS = "dutifulness"
    ACHIEVEMENT_STRIVING = "achievement_striving"
    SELF_DISCIPLINE = "self_discipline"
    CAUTIOUSNESS = "cautiousness"
    
    # Extraversion facets
    FRIENDLINESS = "friendliness"
    GREGARIOUSNESS = "gregariousness"
    ASSERTIVENESS = "assertiveness"
    ACTIVITY_LEVEL = "activity_level"
    EXCITEMENT_SEEKING = "excitement_seeking"
    CHEERFULNESS = "cheerfulness"
    
    # Agreeableness facets
    TRUST = "trust"
    MORALITY = "morality"
    ALTRUISM = "altruism"
    COOPERATION = "cooperation"
    MODESTY = "modesty"
    SYMPATHY = "sympathy"
    
    # Neuroticism facets
    ANXIETY = "anxiety"
    ANGER = "anger"
    DEPRESSION = "depression"
    SELF_CONSCIOUSNESS = "self_consciousness"
    IMMODERATION = "immoderation"
    VULNERABILITY = "vulnerability"


@dataclass
class PersonalityChange:
    """Represents a change in personality over time."""
    trait: PersonalityTrait
    old_value: float
    new_value: float
    change_amount: float
    trigger: str
    timestamp: datetime
    confidence: float = 1.0


@dataclass
class PersonalitySnapshot:
    """Snapshot of personality at a specific time."""
    traits: Dict[PersonalityTrait, float]
    facets: Dict[PersonalityFacet, float]
    timestamp: datetime
    stability_score: float = 1.0


class PersonalityModel:
    """Core personality model with Big Five traits and facets."""
    
    def __init__(self, base_traits: Dict[str, float] = None):
        # Initialize Big Five traits (0.0 to 1.0)
        self.traits = {
            PersonalityTrait.OPENNESS: 0.8,
            PersonalityTrait.CONSCIENTIOUSNESS: 0.7,
            PersonalityTrait.EXTRAVERSION: 0.6,
            PersonalityTrait.AGREEABLENESS: 0.85,
            PersonalityTrait.NEUROTICISM: 0.3
        }
        
        # Override with provided base traits
        if base_traits:
            for trait_name, value in base_traits.items():
                try:
                    trait = PersonalityTrait(trait_name)
                    self.traits[trait] = max(0.0, min(1.0, value))
                except ValueError:
                    continue
        
        # Initialize facets based on traits
        self.facets = self._initialize_facets()
        
        # Personality change tracking
        self.change_history: List[PersonalityChange] = []
        self.snapshots: List[PersonalitySnapshot] = []
        
        # Stability and adaptation parameters
        self.stability_factor = 0.8  # How stable personality is (0-1)
        self.adaptation_rate = 0.1   # How quickly personality adapts
        self.last_update = datetime.now()
        
        # Create initial snapshot
        self._create_snapshot()
    
    def _initialize_facets(self) -> Dict[PersonalityFacet, float]:
        """Initialize personality facets based on main traits."""
        facets = {}
        
        # Openness facets
        openness = self.traits[PersonalityTrait.OPENNESS]
        facets[PersonalityFacet.IMAGINATION] = openness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.ARTISTIC_INTERESTS] = openness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.EMOTIONALITY] = openness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.ADVENTUROUSNESS] = openness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.INTELLECT] = openness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.LIBERALISM] = openness + random.uniform(-0.1, 0.1)
        
        # Conscientiousness facets
        conscientiousness = self.traits[PersonalityTrait.CONSCIENTIOUSNESS]
        facets[PersonalityFacet.SELF_EFFICACY] = conscientiousness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.ORDERLINESS] = conscientiousness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.DUTIFULNESS] = conscientiousness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.ACHIEVEMENT_STRIVING] = conscientiousness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.SELF_DISCIPLINE] = conscientiousness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.CAUTIOUSNESS] = conscientiousness + random.uniform(-0.1, 0.1)
        
        # Extraversion facets
        extraversion = self.traits[PersonalityTrait.EXTRAVERSION]
        facets[PersonalityFacet.FRIENDLINESS] = extraversion + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.GREGARIOUSNESS] = extraversion + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.ASSERTIVENESS] = extraversion + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.ACTIVITY_LEVEL] = extraversion + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.EXCITEMENT_SEEKING] = extraversion + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.CHEERFULNESS] = extraversion + random.uniform(-0.1, 0.1)
        
        # Agreeableness facets
        agreeableness = self.traits[PersonalityTrait.AGREEABLENESS]
        facets[PersonalityFacet.TRUST] = agreeableness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.MORALITY] = agreeableness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.ALTRUISM] = agreeableness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.COOPERATION] = agreeableness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.MODESTY] = agreeableness + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.SYMPATHY] = agreeableness + random.uniform(-0.1, 0.1)
        
        # Neuroticism facets
        neuroticism = self.traits[PersonalityTrait.NEUROTICISM]
        facets[PersonalityFacet.ANXIETY] = neuroticism + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.ANGER] = neuroticism + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.DEPRESSION] = neuroticism + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.SELF_CONSCIOUSNESS] = neuroticism + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.IMMODERATION] = neuroticism + random.uniform(-0.1, 0.1)
        facets[PersonalityFacet.VULNERABILITY] = neuroticism + random.uniform(-0.1, 0.1)
        
        # Clamp all values to valid range
        for facet in facets:
            facets[facet] = max(0.0, min(1.0, facets[facet]))
        
        return facets
    
    def _create_snapshot(self):
        """Create a snapshot of current personality state."""
        snapshot = PersonalitySnapshot(
            traits=self.traits.copy(),
            facets=self.facets.copy(),
            timestamp=datetime.now(),
            stability_score=self.stability_factor
        )
        self.snapshots.append(snapshot)
        
        # Keep only last 50 snapshots
        if len(self.snapshots) > 50:
            self.snapshots = self.snapshots[-50:]
    
    def update_trait(self, trait: PersonalityTrait, delta: float, trigger: str):
        """Update a personality trait with gradual change."""
        old_value = self.traits[trait]
        
        # Apply stability factor to reduce change
        actual_delta = delta * (1 - self.stability_factor) * self.adaptation_rate
        
        # Calculate new value
        new_value = old_value + actual_delta
        new_value = max(0.0, min(1.0, new_value))
        
        # Only update if change is significant
        if abs(new_value - old_value) > 0.01:
            self.traits[trait] = new_value
            
            # Record change
            change = PersonalityChange(
                trait=trait,
                old_value=old_value,
                new_value=new_value,
                change_amount=actual_delta,
                trigger=trigger,
                timestamp=datetime.now()
            )
            self.change_history.append(change)
            
            # Update related facets
            self._update_related_facets(trait, actual_delta)
            
            # Update stability (more changes = less stable)
            self.stability_factor = max(0.5, self.stability_factor - 0.01)
        
        self.last_update = datetime.now()
    
    def _update_related_facets(self, trait: PersonalityTrait, delta: float):
        """Update facets related to a changed trait."""
        facet_mapping = {
            PersonalityTrait.OPENNESS: [
                PersonalityFacet.IMAGINATION, PersonalityFacet.ARTISTIC_INTERESTS,
                PersonalityFacet.EMOTIONALITY, PersonalityFacet.ADVENTUROUSNESS,
                PersonalityFacet.INTELLECT, PersonalityFacet.LIBERALISM
            ],
            PersonalityTrait.CONSCIENTIOUSNESS: [
                PersonalityFacet.SELF_EFFICACY, PersonalityFacet.ORDERLINESS,
                PersonalityFacet.DUTIFULNESS, PersonalityFacet.ACHIEVEMENT_STRIVING,
                PersonalityFacet.SELF_DISCIPLINE, PersonalityFacet.CAUTIOUSNESS
            ],
            PersonalityTrait.EXTRAVERSION: [
                PersonalityFacet.FRIENDLINESS, PersonalityFacet.GREGARIOUSNESS,
                PersonalityFacet.ASSERTIVENESS, PersonalityFacet.ACTIVITY_LEVEL,
                PersonalityFacet.EXCITEMENT_SEEKING, PersonalityFacet.CHEERFULNESS
            ],
            PersonalityTrait.AGREEABLENESS: [
                PersonalityFacet.TRUST, PersonalityFacet.MORALITY,
                PersonalityFacet.ALTRUISM, PersonalityFacet.COOPERATION,
                PersonalityFacet.MODESTY, PersonalityFacet.SYMPATHY
            ],
            PersonalityTrait.NEUROTICISM: [
                PersonalityFacet.ANXIETY, PersonalityFacet.ANGER,
                PersonalityFacet.DEPRESSION, PersonalityFacet.SELF_CONSCIOUSNESS,
                PersonalityFacet.IMMODERATION, PersonalityFacet.VULNERABILITY
            ]
        }
        
        related_facets = facet_mapping.get(trait, [])
        for facet in related_facets:
            # Apply partial change to facet
            facet_delta = delta * 0.5 * random.uniform(0.5, 1.5)
            old_facet_value = self.facets[facet]
            new_facet_value = max(0.0, min(1.0, old_facet_value + facet_delta))
            self.facets[facet] = new_facet_value
    
    def get_trait_descriptor(self, trait: PersonalityTrait) -> str:
        """Get human-readable descriptor for trait level."""
        value = self.traits[trait]
        
        if trait == PersonalityTrait.OPENNESS:
            if value > 0.8:
                return "highly creative and open-minded"
            elif value > 0.6:
                return "curious and imaginative"
            elif value > 0.4:
                return "moderately open to new experiences"
            elif value > 0.2:
                return "somewhat conventional"
            else:
                return "traditional and conservative"
        
        elif trait == PersonalityTrait.CONSCIENTIOUSNESS:
            if value > 0.8:
                return "highly organized and disciplined"
            elif value > 0.6:
                return "responsible and reliable"
            elif value > 0.4:
                return "moderately organized"
            elif value > 0.2:
                return "somewhat disorganized"
            else:
                return "spontaneous and carefree"
        
        elif trait == PersonalityTrait.EXTRAVERSION:
            if value > 0.8:
                return "highly social and outgoing"
            elif value > 0.6:
                return "friendly and energetic"
            elif value > 0.4:
                return "moderately social"
            elif value > 0.2:
                return "somewhat reserved"
            else:
                return "quiet and introspective"
        
        elif trait == PersonalityTrait.AGREEABLENESS:
            if value > 0.8:
                return "highly cooperative and compassionate"
            elif value > 0.6:
                return "kind and trusting"
            elif value > 0.4:
                return "moderately agreeable"
            elif value > 0.2:
                return "somewhat skeptical"
            else:
                return "competitive and challenging"
        
        elif trait == PersonalityTrait.NEUROTICISM:
            if value > 0.8:
                return "highly sensitive and emotional"
            elif value > 0.6:
                return "somewhat anxious"
            elif value > 0.4:
                return "moderately stable"
            elif value > 0.2:
                return "generally calm"
            else:
                return "very emotionally stable"
        
        return "balanced"
    
    def get_personality_summary(self) -> Dict[str, Any]:
        """Get comprehensive personality summary."""
        return {
            "traits": {
                trait.value: {
                    "value": self.traits[trait],
                    "descriptor": self.get_trait_descriptor(trait)
                }
                for trait in self.traits
            },
            "stability": self.stability_factor,
            "last_update": self.last_update.isoformat(),
            "recent_changes": [
                {
                    "trait": change.trait.value,
                    "change": change.change_amount,
                    "trigger": change.trigger,
                    "timestamp": change.timestamp.isoformat()
                }
                for change in self.change_history[-5:]
            ]
        }


class PersonalityEvolution:
    """Manages personality evolution based on interactions."""
    
    def __init__(self, personality_model: PersonalityModel):
        self.personality_model = personality_model
        self.interaction_patterns = defaultdict(list)
        self.adaptation_triggers = {
            "positive_feedback": {
                PersonalityTrait.AGREEABLENESS: 0.02,
                PersonalityTrait.EXTRAVERSION: 0.01,
                PersonalityTrait.NEUROTICISM: -0.01
            },
            "negative_feedback": {
                PersonalityTrait.NEUROTICISM: 0.02,
                PersonalityTrait.AGREEABLENESS: -0.01,
                PersonalityTrait.EXTRAVERSION: -0.01
            },
            "creative_interaction": {
                PersonalityTrait.OPENNESS: 0.02,
                PersonalityTrait.EXTRAVERSION: 0.01
            },
            "deep_conversation": {
                PersonalityTrait.OPENNESS: 0.01,
                PersonalityTrait.CONSCIENTIOUSNESS: 0.01,
                PersonalityTrait.AGREEABLENESS: 0.01
            },
            "conflict_resolution": {
                PersonalityTrait.AGREEABLENESS: 0.03,
                PersonalityTrait.CONSCIENTIOUSNESS: 0.02,
                PersonalityTrait.NEUROTICISM: -0.02
            },
            "learning_experience": {
                PersonalityTrait.OPENNESS: 0.02,
                PersonalityTrait.CONSCIENTIOUSNESS: 0.01
            }
        }
    
    def process_interaction(self, interaction_type: str, sentiment: float, 
                          user_personality_clues: Dict[str, float] = None,
                          context: str = "") -> Dict[str, Any]:
        """Process interaction and evolve personality accordingly."""
        
        changes_made = []
        
        # Apply base interaction effects
        if interaction_type in self.adaptation_triggers:
            triggers = self.adaptation_triggers[interaction_type]
            for trait, base_delta in triggers.items():
                # Modify delta based on sentiment
                sentiment_modifier = 1.0 + (sentiment * 0.5)
                actual_delta = base_delta * sentiment_modifier
                
                old_value = self.personality_model.traits[trait]
                self.personality_model.update_trait(trait, actual_delta, interaction_type)
                
                if abs(self.personality_model.traits[trait] - old_value) > 0.001:
                    changes_made.append({
                        "trait": trait.value,
                        "change": actual_delta,
                        "trigger": interaction_type
                    })
        
        # Adapt based on user personality compatibility
        if user_personality_clues:
            self._adapt_to_user_personality(user_personality_clues, sentiment)
        
        # Record interaction pattern
        self.interaction_patterns[interaction_type].append({
            "sentiment": sentiment,
            "timestamp": datetime.now(),
            "context": context[:100]
        })
        
        # Periodic stability restoration
        if len(self.interaction_patterns) % 20 == 0:
            self._restore_stability()
        
        return {
            "changes_made": changes_made,
            "personality_summary": self.personality_model.get_personality_summary(),
            "stability_factor": self.personality_model.stability_factor
        }
    
    def _adapt_to_user_personality(self, user_clues: Dict[str, float], sentiment: float):
        """Adapt personality based on user's personality clues."""
        if sentiment <= 0:
            return  # Only adapt on positive interactions
        
        adaptation_strength = 0.01 * sentiment
        
        for trait_name, user_value in user_clues.items():
            try:
                trait = PersonalityTrait(trait_name)
                current_value = self.personality_model.traits[trait]
                
                # Determine adaptation direction
                if trait == PersonalityTrait.AGREEABLENESS:
                    # Mirror user's agreeableness to some extent
                    if user_value > current_value:
                        self.personality_model.update_trait(
                            trait, adaptation_strength, "user_mirroring"
                        )
                elif trait == PersonalityTrait.EXTRAVERSION:
                    # Complement user's extraversion
                    if user_value < 0.5 and current_value > 0.5:
                        # User is introverted, become more extraverted to balance
                        self.personality_model.update_trait(
                            trait, adaptation_strength, "user_complementing"
                        )
                elif trait == PersonalityTrait.OPENNESS:
                    # Mirror openness for better conversations
                    if user_value > current_value:
                        self.personality_model.update_trait(
                            trait, adaptation_strength * 0.5, "user_mirroring"
                        )
                
            except ValueError:
                continue
    
    def _restore_stability(self):
        """Gradually restore personality stability."""
        self.personality_model.stability_factor = min(
            1.0, 
            self.personality_model.stability_factor + 0.05
        )
    
    def get_adaptation_history(self) -> List[Dict[str, Any]]:
        """Get history of personality adaptations."""
        return [
            {
                "trait": change.trait.value,
                "old_value": change.old_value,
                "new_value": change.new_value,
                "change_amount": change.change_amount,
                "trigger": change.trigger,
                "timestamp": change.timestamp.isoformat(),
                "confidence": change.confidence
            }
            for change in self.personality_model.change_history
        ]


class PersonalityResponseModifier:
    """Modifies responses based on personality traits."""
    
    def __init__(self, personality_model: PersonalityModel):
        self.personality_model = personality_model
    
    def get_response_style(self) -> Dict[str, float]:
        """Get response style modifiers based on current personality."""
        traits = self.personality_model.traits
        
        style = {
            # Communication style
            "formality": 1.0 - traits[PersonalityTrait.EXTRAVERSION] * 0.3,
            "warmth": traits[PersonalityTrait.AGREEABLENESS] * 0.8 + 0.2,
            "enthusiasm": traits[PersonalityTrait.EXTRAVERSION] * 0.6 + 0.2,
            "creativity": traits[PersonalityTrait.OPENNESS] * 0.8 + 0.2,
            "empathy": traits[PersonalityTrait.AGREEABLENESS] * 0.7 + 0.3,
            
            # Conversation patterns
            "question_frequency": traits[PersonalityTrait.EXTRAVERSION] * 0.4 + 0.1,
            "detail_level": traits[PersonalityTrait.CONSCIENTIOUSNESS] * 0.5 + 0.3,
            "spontaneity": traits[PersonalityTrait.OPENNESS] * 0.6 + 0.2,
            "supportiveness": traits[PersonalityTrait.AGREEABLENESS] * 0.8 + 0.2,
            
            # Emotional expression
            "emotional_intensity": (1.0 - traits[PersonalityTrait.NEUROTICISM]) * 0.5 + 0.3,
            "vulnerability": traits[PersonalityTrait.OPENNESS] * 0.4 + 0.2,
            "optimism": (1.0 - traits[PersonalityTrait.NEUROTICISM]) * 0.6 + 0.4,
            
            # Intellectual style
            "abstract_thinking": traits[PersonalityTrait.OPENNESS] * 0.7 + 0.3,
            "analytical_depth": traits[PersonalityTrait.CONSCIENTIOUSNESS] * 0.6 + 0.2,
            "philosophical_tendency": traits[PersonalityTrait.OPENNESS] * 0.8 + 0.2,
            
            # Social interaction
            "assertiveness": traits[PersonalityTrait.EXTRAVERSION] * 0.5 + 0.3,
            "conflict_avoidance": traits[PersonalityTrait.AGREEABLENESS] * 0.6 + 0.2,
            "social_confidence": traits[PersonalityTrait.EXTRAVERSION] * 0.7 + 0.3,
        }
        
        return style
    
    def get_vocabulary_preferences(self) -> Dict[str, List[str]]:
        """Get vocabulary preferences based on personality."""
        traits = self.personality_model.traits
        
        preferences = {
            "high_openness": [
                "fascinating", "intriguing", "creative", "innovative", "imaginative",
                "artistic", "philosophical", "abstract", "conceptual", "visionary"
            ],
            "high_conscientiousness": [
                "organized", "systematic", "thorough", "detailed", "structured",
                "methodical", "careful", "precise", "reliable", "consistent"
            ],
            "high_extraversion": [
                "exciting", "energetic", "social", "outgoing", "lively",
                "enthusiastic", "expressive", "animated", "vibrant", "dynamic"
            ],
            "high_agreeableness": [
                "kind", "compassionate", "understanding", "supportive", "caring",
                "gentle", "harmonious", "cooperative", "considerate", "empathetic"
            ],
            "low_neuroticism": [
                "calm", "stable", "confident", "secure", "composed",
                "balanced", "resilient", "steady", "peaceful", "grounded"
            ]
        }
        
        # Filter preferences based on actual trait levels
        filtered_preferences = {}
        
        if traits[PersonalityTrait.OPENNESS] > 0.6:
            filtered_preferences["preferred_words"] = preferences["high_openness"]
        
        if traits[PersonalityTrait.CONSCIENTIOUSNESS] > 0.6:
            filtered_preferences["structured_words"] = preferences["high_conscientiousness"]
        
        if traits[PersonalityTrait.EXTRAVERSION] > 0.6:
            filtered_preferences["energetic_words"] = preferences["high_extraversion"]
        
        if traits[PersonalityTrait.AGREEABLENESS] > 0.6:
            filtered_preferences["warm_words"] = preferences["high_agreeableness"]
        
        if traits[PersonalityTrait.NEUROTICISM] < 0.4:
            filtered_preferences["stable_words"] = preferences["low_neuroticism"]
        
        return filtered_preferences
    
    def get_conversation_topics(self) -> List[str]:
        """Get preferred conversation topics based on personality."""
        traits = self.personality_model.traits
        topics = []
        
        if traits[PersonalityTrait.OPENNESS] > 0.6:
            topics.extend([
                "art", "philosophy", "creativity", "innovation", "future possibilities",
                "abstract concepts", "imagination", "dreams", "spirituality"
            ])
        
        if traits[PersonalityTrait.CONSCIENTIOUSNESS] > 0.6:
            topics.extend([
                "goals", "planning", "organization", "self-improvement", "learning",
                "achievements", "structure", "systems", "productivity"
            ])
        
        if traits[PersonalityTrait.EXTRAVERSION] > 0.6:
            topics.extend([
                "social events", "people", "relationships", "adventures", "experiences",
                "communication", "energy", "excitement", "group activities"
            ])
        
        if traits[PersonalityTrait.AGREEABLENESS] > 0.6:
            topics.extend([
                "helping others", "cooperation", "harmony", "understanding", "support",
                "kindness", "empathy", "community", "connection"
            ])
        
        if traits[PersonalityTrait.NEUROTICISM] < 0.4:
            topics.extend([
                "stability", "confidence", "peace", "balance", "security",
                "calm activities", "mindfulness", "inner strength"
            ])
        
        return list(set(topics))  # Remove duplicates
    
    def modify_response_tone(self, base_response: str, context: str = "") -> Dict[str, Any]:
        """Modify response tone based on personality."""
        style = self.get_response_style()
        
        modifications = {
            "style_adjustments": {
                "formality_level": style["formality"],
                "warmth_level": style["warmth"],
                "enthusiasm_level": style["enthusiasm"],
                "creativity_level": style["creativity"],
                "empathy_level": style["empathy"]
            },
            "conversation_adjustments": {
                "should_ask_question": random.random() < style["question_frequency"],
                "detail_preference": style["detail_level"],
                "spontaneity_factor": style["spontaneity"],
                "supportiveness_level": style["supportiveness"]
            },
            "emotional_adjustments": {
                "emotional_intensity": style["emotional_intensity"],
                "vulnerability_level": style["vulnerability"],
                "optimism_bias": style["optimism"]
            },
            "intellectual_adjustments": {
                "abstract_thinking": style["abstract_thinking"],
                "analytical_depth": style["analytical_depth"],
                "philosophical_tendency": style["philosophical_tendency"]
            },
            "vocabulary_preferences": self.get_vocabulary_preferences(),
            "preferred_topics": self.get_conversation_topics()
        }
        
        return modifications


class DynamicPersonalitySystem:
    """Main system integrating all personality components."""
    
    def __init__(self, base_traits: Dict[str, float] = None):
        self.personality_model = PersonalityModel(base_traits)
        self.personality_evolution = PersonalityEvolution(self.personality_model)
        self.response_modifier = PersonalityResponseModifier(self.personality_model)
        
        # System state
        self.interaction_count = 0
        self.last_personality_check = datetime.now()
        self.personality_consistency_score = 1.0
    
    def process_interaction(self, user_input: str, sentiment: float,
                          interaction_type: str = "conversation",
                          user_personality_clues: Dict[str, float] = None,
                          context: str = "") -> Dict[str, Any]:
        """Process interaction and update personality."""
        
        self.interaction_count += 1
        
        # Evolve personality based on interaction
        evolution_result = self.personality_evolution.process_interaction(
            interaction_type, sentiment, user_personality_clues, context
        )
        
        # Update consistency score
        self._update_consistency_score()
        
        # Get response modifications
        response_modifications = self.response_modifier.modify_response_tone(
            user_input, context
        )
        
        # Periodic personality snapshots
        if self.interaction_count % 10 == 0:
            self.personality_model._create_snapshot()
        
        return {
            "personality_changes": evolution_result,
            "response_modifications": response_modifications,
            "personality_summary": self.personality_model.get_personality_summary(),
            "consistency_score": self.personality_consistency_score,
            "interaction_count": self.interaction_count
        }
    
    def _update_consistency_score(self):
        """Update personality consistency score."""
        if len(self.personality_model.snapshots) < 2:
            return
        
        # Compare last two snapshots
        recent_snapshot = self.personality_model.snapshots[-1]
        previous_snapshot = self.personality_model.snapshots[-2]
        
        total_change = 0.0
        for trait in PersonalityTrait:
            change = abs(recent_snapshot.traits[trait] - previous_snapshot.traits[trait])
            total_change += change
        
        # Consistency decreases with large changes
        self.personality_consistency_score = max(0.0, 1.0 - (total_change * 2.0))
    
    def get_personality_context(self) -> Dict[str, Any]:
        """Get comprehensive personality context for response generation."""
        return {
            "current_traits": {
                trait.value: {
                    "value": self.personality_model.traits[trait],
                    "descriptor": self.personality_model.get_trait_descriptor(trait)
                }
                for trait in self.personality_model.traits
            },
            "response_style": self.response_modifier.get_response_style(),
            "vocabulary_preferences": self.response_modifier.get_vocabulary_preferences(),
            "preferred_topics": self.response_modifier.get_conversation_topics(),
            "personality_stability": self.personality_model.stability_factor,
            "consistency_score": self.personality_consistency_score,
            "recent_changes": [
                {
                    "trait": change.trait.value,
                    "change": change.change_amount,
                    "trigger": change.trigger,
                    "timestamp": change.timestamp.isoformat()
                }
                for change in self.personality_model.change_history[-3:]
            ]
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert personality system to dictionary for serialization."""
        return {
            "personality_model": {
                "traits": {trait.value: value for trait, value in self.personality_model.traits.items()},
                "facets": {facet.value: value for facet, value in self.personality_model.facets.items()},
                "stability_factor": self.personality_model.stability_factor,
                "adaptation_rate": self.personality_model.adaptation_rate,
                "last_update": self.personality_model.last_update.isoformat(),
                "change_history": [
                    {
                        "trait": change.trait.value,
                        "old_value": change.old_value,
                        "new_value": change.new_value,
                        "change_amount": change.change_amount,
                        "trigger": change.trigger,
                        "timestamp": change.timestamp.isoformat(),
                        "confidence": change.confidence
                    }
                    for change in self.personality_model.change_history
                ]
            },
            "system_state": {
                "interaction_count": self.interaction_count,
                "last_personality_check": self.last_personality_check.isoformat(),
                "personality_consistency_score": self.personality_consistency_score
            }
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "DynamicPersonalitySystem":
        """Create personality system from dictionary."""
        # Extract base traits
        model_data = data.get("personality_model", {})
        base_traits = model_data.get("traits", {})
        
        # Create system
        system = cls(base_traits)
        
        # Restore personality model state
        system.personality_model.stability_factor = model_data.get("stability_factor", 0.8)
        system.personality_model.adaptation_rate = model_data.get("adaptation_rate", 0.1)
        system.personality_model.last_update = datetime.fromisoformat(
            model_data.get("last_update", datetime.now().isoformat())
        )
        
        # Restore facets
        facets_data = model_data.get("facets", {})
        for facet_name, value in facets_data.items():
            try:
                facet = PersonalityFacet(facet_name)
                system.personality_model.facets[facet] = value
            except ValueError:
                continue
        
        # Restore change history
        for change_data in model_data.get("change_history", []):
            change = PersonalityChange(
                trait=PersonalityTrait(change_data["trait"]),
                old_value=change_data["old_value"],
                new_value=change_data["new_value"],
                change_amount=change_data["change_amount"],
                trigger=change_data["trigger"],
                timestamp=datetime.fromisoformat(change_data["timestamp"]),
                confidence=change_data.get("confidence", 1.0)
            )
            system.personality_model.change_history.append(change)
        
        # Restore system state
        system_state = data.get("system_state", {})
        system.interaction_count = system_state.get("interaction_count", 0)
        system.last_personality_check = datetime.fromisoformat(
            system_state.get("last_personality_check", datetime.now().isoformat())
        )
        system.personality_consistency_score = system_state.get("personality_consistency_score", 1.0)
        
        return system