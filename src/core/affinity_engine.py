from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, field
from datetime import datetime
import json
import math


@dataclass
class AffinityDimension:
    """Represents a single dimension of affinity with tracking capabilities."""
    value: float
    min_value: float
    max_value: float
    volatility: float = 0.1  # How much this dimension can change per interaction
    last_updated: datetime = field(default_factory=datetime.now)
    change_history: List[Tuple[datetime, float, str]] = field(default_factory=list)
    
    def update(self, delta: float, reason: str = "interaction") -> None:
        """Update the dimension value with proper bounds checking."""
        old_value = self.value
        self.value = max(self.min_value, min(self.max_value, self.value + delta))
        self.last_updated = datetime.now()
        self.change_history.append((self.last_updated, self.value - old_value, reason))
        
        # Keep only last 100 changes for memory efficiency
        if len(self.change_history) > 100:
            self.change_history = self.change_history[-100:]


@dataclass
class MultiDimensionalAffinity:
    """Advanced affinity tracking system with multiple relationship dimensions."""
    
    # Core relationship dimensions
    emotional_connection: AffinityDimension = field(
        default_factory=lambda: AffinityDimension(0.0, -100.0, 100.0, 0.15)
    )
    trust_level: AffinityDimension = field(
        default_factory=lambda: AffinityDimension(0.0, 0.0, 100.0, 0.05)
    )
    intimacy: AffinityDimension = field(
        default_factory=lambda: AffinityDimension(0.0, 0.0, 100.0, 0.08)
    )
    compatibility: AffinityDimension = field(
        default_factory=lambda: AffinityDimension(50.0, 0.0, 100.0, 0.03)
    )
    attraction: AffinityDimension = field(
        default_factory=lambda: AffinityDimension(0.0, -100.0, 100.0, 0.12)
    )
    commitment: AffinityDimension = field(
        default_factory=lambda: AffinityDimension(0.0, 0.0, 100.0, 0.02)
    )
    conflict_resolution: AffinityDimension = field(
        default_factory=lambda: AffinityDimension(50.0, 0.0, 100.0, 0.07)
    )
    
    # Counters and metrics
    shared_experiences: int = 0
    total_interactions: int = 0
    positive_interactions: int = 0
    negative_interactions: int = 0
    
    # Temporal tracking
    first_interaction: Optional[datetime] = None
    last_interaction: Optional[datetime] = None
    relationship_duration_days: float = 0.0
    
    def __post_init__(self):
        """Initialize timestamps if not set."""
        if self.first_interaction is None:
            self.first_interaction = datetime.now()
        if self.last_interaction is None:
            self.last_interaction = datetime.now()

    def get_all_dimensions(self) -> Dict[str, AffinityDimension]:
        """Get all affinity dimensions as a dictionary."""
        return {
            "emotional_connection": self.emotional_connection,
            "trust_level": self.trust_level,
            "intimacy": self.intimacy,
            "compatibility": self.compatibility,
            "attraction": self.attraction,
            "commitment": self.commitment,
            "conflict_resolution": self.conflict_resolution
        }
    
    def update_dimension(self, dimension_name: str, delta: float, reason: str = "interaction") -> bool:
        """Update a specific dimension by name."""
        dimensions = self.get_all_dimensions()
        if dimension_name not in dimensions:
            return False
        
        dimensions[dimension_name].update(delta, reason)
        self.last_interaction = datetime.now()
        self.relationship_duration_days = (self.last_interaction - self.first_interaction).days
        return True
    
    def record_interaction(self, emotional_impact: float, trust_impact: float = 0.0, 
                          intimacy_impact: float = 0.0, compatibility_impact: float = 0.0,
                          attraction_impact: float = 0.0, commitment_impact: float = 0.0,
                          conflict_impact: float = 0.0, is_shared_experience: bool = False,
                          reason: str = "general_interaction") -> None:
        """Record a complete interaction with impacts across all dimensions."""
        
        # Update all dimensions
        self.update_dimension("emotional_connection", emotional_impact, reason)
        self.update_dimension("trust_level", trust_impact, reason)
        self.update_dimension("intimacy", intimacy_impact, reason)
        self.update_dimension("compatibility", compatibility_impact, reason)
        self.update_dimension("attraction", attraction_impact, reason)
        self.update_dimension("commitment", commitment_impact, reason)
        self.update_dimension("conflict_resolution", conflict_impact, reason)
        
        # Update counters
        self.total_interactions += 1
        if emotional_impact > 0:
            self.positive_interactions += 1
        elif emotional_impact < 0:
            self.negative_interactions += 1
        
        if is_shared_experience:
            self.shared_experiences += 1
    
    def get_overall_affinity(self) -> float:
        """Calculate overall affinity score using weighted average."""
        weights = {
            "emotional_connection": 0.25,
            "trust_level": 0.20,
            "intimacy": 0.15,
            "compatibility": 0.15,
            "attraction": 0.10,
            "commitment": 0.10,
            "conflict_resolution": 0.05
        }
        
        total_score = 0.0
        for dimension_name, weight in weights.items():
            dimension = self.get_all_dimensions()[dimension_name]
            # Normalize to 0-1 scale
            normalized = (dimension.value - dimension.min_value) / (dimension.max_value - dimension.min_value)
            total_score += normalized * weight
        
        return total_score * 100  # Return as 0-100 scale
    
    def get_relationship_stage(self) -> str:
        """Determine current relationship stage based on affinity dimensions."""
        overall = self.get_overall_affinity()
        trust = self.trust_level.value
        intimacy = self.intimacy.value
        commitment = self.commitment.value
        
        if overall < 20:
            return "initial_meeting"
        elif overall < 35:
            return "getting_to_know"
        elif overall < 50:
            return "building_connection"
        elif overall < 65:
            return "developing_trust"
        elif overall < 80:
            return "deepening_bond"
        elif commitment > 70:
            return "long_term_commitment"
        else:
            return "intimate_partnership"
    
    def get_affinity_summary(self) -> Dict[str, any]:
        """Get a comprehensive summary of current affinity state."""
        return {
            "overall_affinity": self.get_overall_affinity(),
            "relationship_stage": self.get_relationship_stage(),
            "dimensions": {
                name: {
                    "value": dim.value,
                    "last_updated": dim.last_updated.isoformat(),
                    "recent_changes": len(dim.change_history)
                }
                for name, dim in self.get_all_dimensions().items()
            },
            "metrics": {
                "total_interactions": self.total_interactions,
                "positive_interactions": self.positive_interactions,
                "negative_interactions": self.negative_interactions,
                "shared_experiences": self.shared_experiences,
                "relationship_duration_days": self.relationship_duration_days,
                "positivity_ratio": self.positive_interactions / max(1, self.total_interactions)
            }
        }
    
    def apply_temporal_decay(self, decay_rate: float = 0.01) -> None:
        """Apply temporal decay to dimensions that should fade over time."""
        decay_dimensions = ["emotional_connection", "attraction"]
        
        for dim_name in decay_dimensions:
            if dim_name in self.get_all_dimensions():
                dimension = self.get_all_dimensions()[dim_name]
                if dimension.value > 0:
                    decay_amount = dimension.value * decay_rate
                    dimension.update(-decay_amount, "temporal_decay")
    
    def to_dict(self) -> Dict[str, any]:
        """Convert affinity state to dictionary for serialization."""
        return {
            "dimensions": {
                name: {
                    "value": dim.value,
                    "min_value": dim.min_value,
                    "max_value": dim.max_value,
                    "volatility": dim.volatility,
                    "last_updated": dim.last_updated.isoformat(),
                    "change_history": [
                        (ts.isoformat(), delta, reason) 
                        for ts, delta, reason in dim.change_history
                    ]
                }
                for name, dim in self.get_all_dimensions().items()
            },
            "metrics": {
                "shared_experiences": self.shared_experiences,
                "total_interactions": self.total_interactions,
                "positive_interactions": self.positive_interactions,
                "negative_interactions": self.negative_interactions,
                "first_interaction": self.first_interaction.isoformat() if self.first_interaction else None,
                "last_interaction": self.last_interaction.isoformat() if self.last_interaction else None,
                "relationship_duration_days": self.relationship_duration_days
            }
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, any]) -> "MultiDimensionalAffinity":
        """Create affinity instance from dictionary."""
        affinity = cls()
        
        # Restore dimensions
        for dim_name, dim_data in data.get("dimensions", {}).items():
            if dim_name in affinity.get_all_dimensions():
                dimension = affinity.get_all_dimensions()[dim_name]
                dimension.value = dim_data["value"]
                dimension.min_value = dim_data["min_value"]
                dimension.max_value = dim_data["max_value"]
                dimension.volatility = dim_data["volatility"]
                dimension.last_updated = datetime.fromisoformat(dim_data["last_updated"])
                dimension.change_history = [
                    (datetime.fromisoformat(ts), delta, reason)
                    for ts, delta, reason in dim_data["change_history"]
                ]
        
        # Restore metrics
        metrics = data.get("metrics", {})
        affinity.shared_experiences = metrics.get("shared_experiences", 0)
        affinity.total_interactions = metrics.get("total_interactions", 0)
        affinity.positive_interactions = metrics.get("positive_interactions", 0)
        affinity.negative_interactions = metrics.get("negative_interactions", 0)
        
        if metrics.get("first_interaction"):
            affinity.first_interaction = datetime.fromisoformat(metrics["first_interaction"])
        if metrics.get("last_interaction"):
            affinity.last_interaction = datetime.fromisoformat(metrics["last_interaction"])
        
        affinity.relationship_duration_days = metrics.get("relationship_duration_days", 0.0)
        
        return affinity


class AffinityEngine:
    """Main engine for managing multi-dimensional affinity system."""
    
    def __init__(self):
        self.affinity = MultiDimensionalAffinity()
        self.interaction_patterns = {}
        self.learning_rate = 0.1
    
    def process_interaction(self, user_input: str, sentiment: float, 
                          interaction_type: str = "message") -> Dict[str, any]:
        """Process a user interaction and update affinity accordingly."""
        
        # Calculate impacts based on sentiment and interaction type
        emotional_impact = sentiment * 2.0  # -2.0 to 2.0 range
        trust_impact = max(0, sentiment * 0.5)  # Only positive trust impact
        intimacy_impact = sentiment * 0.3 if sentiment > 0.5 else 0
        compatibility_impact = sentiment * 0.2
        attraction_impact = sentiment * 1.0
        commitment_impact = sentiment * 0.1 if sentiment > 0.3 else 0
        conflict_impact = -abs(sentiment) * 0.5 if sentiment < -0.3 else 0.1
        
        # Check if this is a shared experience
        is_shared_experience = interaction_type in ["activity", "story", "memory", "experience"]
        
        # Record the interaction
        self.affinity.record_interaction(
            emotional_impact=emotional_impact,
            trust_impact=trust_impact,
            intimacy_impact=intimacy_impact,
            compatibility_impact=compatibility_impact,
            attraction_impact=attraction_impact,
            commitment_impact=commitment_impact,
            conflict_impact=conflict_impact,
            is_shared_experience=is_shared_experience,
            reason=f"{interaction_type}_{sentiment:.2f}"
        )
        
        # Apply temporal decay periodically
        if self.affinity.total_interactions % 10 == 0:
            self.affinity.apply_temporal_decay()
        
        return self.affinity.get_affinity_summary()
    
    def get_response_modifiers(self) -> Dict[str, float]:
        """Get response modifiers based on current affinity state."""
        stage = self.affinity.get_relationship_stage()
        overall = self.affinity.get_overall_affinity()
        trust = self.affinity.trust_level.value
        intimacy = self.affinity.intimacy.value
        
        return {
            "warmth": min(1.0, overall / 100.0),
            "intimacy_level": min(1.0, intimacy / 100.0),
            "trust_level": min(1.0, trust / 100.0),
            "formality": max(0.1, 1.0 - (overall / 100.0)),
            "playfulness": min(1.0, (overall + intimacy) / 200.0),
            "vulnerability": min(1.0, trust / 100.0),
            "relationship_stage": stage
        }
    
    def save_state(self, filepath: str) -> None:
        """Save affinity state to file."""
        with open(filepath, 'w') as f:
            json.dump(self.affinity.to_dict(), f, indent=2)
    
    def load_state(self, filepath: str) -> None:
        """Load affinity state from file."""
        try:
            with open(filepath, 'r') as f:
                data = json.load(f)
            self.affinity = MultiDimensionalAffinity.from_dict(data)
        except FileNotFoundError:
            # Initialize with default state if file doesn't exist
            self.affinity = MultiDimensionalAffinity()