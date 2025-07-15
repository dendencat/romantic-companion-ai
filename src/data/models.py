"""
Data models for the Romantic Companion AI system.

These models define the structure for user data, interactions, and system state.
"""

from typing import Dict, List, Optional, Any
from dataclasses import dataclass, field, asdict
from datetime import datetime
import json


@dataclass
class UserContext:
    """Complete user context containing all system states."""
    
    # User identification
    user_id: str
    creation_date: datetime
    last_interaction: datetime
    total_interactions: int = 0
    
    # System states (serialized as dictionaries)
    affinity_state: Dict[str, Any] = field(default_factory=dict)
    emotion_state: Dict[str, Any] = field(default_factory=dict)
    memory_state: Dict[str, Any] = field(default_factory=dict)
    personality_state: Dict[str, Any] = field(default_factory=dict)
    context_state: Dict[str, Any] = field(default_factory=dict)
    sentiment_state: Dict[str, Any] = field(default_factory=dict)
    conversation_state: Dict[str, Any] = field(default_factory=dict)
    
    # User preferences and settings
    preferences: Dict[str, Any] = field(default_factory=dict)
    settings: Dict[str, Any] = field(default_factory=dict)
    
    # Metadata
    version: str = "2.0.0"
    encrypted: bool = True
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        data = asdict(self)
        
        # Convert datetime objects to ISO format
        data["creation_date"] = self.creation_date.isoformat()
        data["last_interaction"] = self.last_interaction.isoformat()
        
        return data
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "UserContext":
        """Create instance from dictionary."""
        # Convert datetime strings back to datetime objects
        data["creation_date"] = datetime.fromisoformat(data["creation_date"])
        data["last_interaction"] = datetime.fromisoformat(data["last_interaction"])
        
        return cls(**data)
    
    def get_relationship_duration(self) -> int:
        """Get relationship duration in days."""
        return (self.last_interaction - self.creation_date).days
    
    def get_interaction_frequency(self) -> float:
        """Get average interactions per day."""
        duration = self.get_relationship_duration()
        if duration == 0:
            return 0.0
        return self.total_interactions / duration


@dataclass
class InteractionRecord:
    """Record of a single interaction between user and AI."""
    
    # Basic interaction data
    user_id: str
    timestamp: datetime
    user_input: str
    ai_response: str
    
    # Context and metadata
    context: Dict[str, Any] = field(default_factory=dict)
    sentiment_analysis: Dict[str, Any] = field(default_factory=dict)
    emotional_state: Dict[str, Any] = field(default_factory=dict)
    
    # Metrics
    response_time: float = 0.0
    user_satisfaction: Optional[float] = None
    interaction_type: str = "conversation"
    
    # System metadata
    system_version: str = "2.0.0"
    record_id: Optional[str] = None
    
    def __post_init__(self):
        """Generate record ID if not provided."""
        if not self.record_id:
            self.record_id = f"{self.user_id}_{self.timestamp.strftime('%Y%m%d_%H%M%S')}"
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        data = asdict(self)
        data["timestamp"] = self.timestamp.isoformat()
        return data
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "InteractionRecord":
        """Create instance from dictionary."""
        data["timestamp"] = datetime.fromisoformat(data["timestamp"])
        return cls(**data)
    
    def get_interaction_quality_score(self) -> float:
        """Calculate interaction quality score."""
        score = 0.5  # Base score
        
        # Adjust based on user satisfaction
        if self.user_satisfaction:
            score = (score + self.user_satisfaction) / 2
        
        # Adjust based on response time (faster is better up to a point)
        if self.response_time > 0:
            optimal_time = 2.0  # 2 seconds
            time_factor = min(1.0, optimal_time / self.response_time)
            score = (score + time_factor) / 2
        
        # Adjust based on context richness
        context_richness = min(1.0, len(self.context) / 10.0)
        score = (score + context_richness) / 2
        
        return score


@dataclass
class SystemMetrics:
    """System performance and usage metrics."""
    
    # Usage statistics
    total_interactions: int = 0
    active_users: int = 0
    average_session_length: float = 0.0
    
    # Performance metrics
    average_response_time: float = 0.0
    system_uptime: float = 0.0
    memory_usage: float = 0.0
    
    # Quality metrics
    user_satisfaction_average: float = 0.0
    conversation_success_rate: float = 0.0
    error_rate: float = 0.0
    
    # Timestamp
    timestamp: datetime = field(default_factory=datetime.now)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        data = asdict(self)
        data["timestamp"] = self.timestamp.isoformat()
        return data
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "SystemMetrics":
        """Create instance from dictionary."""
        data["timestamp"] = datetime.fromisoformat(data["timestamp"])
        return cls(**data)


@dataclass
class ConversationSession:
    """Complete conversation session data."""
    
    # Session identification
    session_id: str
    user_id: str
    start_time: datetime
    end_time: Optional[datetime] = None
    
    # Session data
    interactions: List[InteractionRecord] = field(default_factory=list)
    session_context: Dict[str, Any] = field(default_factory=dict)
    
    # Metrics
    total_turns: int = 0
    session_duration: float = 0.0
    session_quality: float = 0.0
    
    # Metadata
    session_type: str = "standard"
    version: str = "2.0.0"
    
    def add_interaction(self, interaction: InteractionRecord):
        """Add interaction to session."""
        self.interactions.append(interaction)
        self.total_turns += 1
        
        # Update session quality
        self._update_session_quality()
    
    def end_session(self):
        """End the session and calculate final metrics."""
        self.end_time = datetime.now()
        
        if self.interactions:
            self.session_duration = (self.end_time - self.start_time).total_seconds()
            self._update_session_quality()
    
    def _update_session_quality(self):
        """Update session quality score."""
        if not self.interactions:
            self.session_quality = 0.0
            return
        
        # Calculate average interaction quality
        quality_scores = [
            interaction.get_interaction_quality_score() 
            for interaction in self.interactions
        ]
        
        self.session_quality = sum(quality_scores) / len(quality_scores)
    
    def get_session_summary(self) -> Dict[str, Any]:
        """Get session summary statistics."""
        if not self.interactions:
            return {}
        
        # Calculate statistics
        user_messages = [i for i in self.interactions if i.user_input]
        ai_messages = [i for i in self.interactions if i.ai_response]
        
        avg_user_length = sum(len(i.user_input.split()) for i in user_messages) / len(user_messages) if user_messages else 0
        avg_ai_length = sum(len(i.ai_response.split()) for i in ai_messages) / len(ai_messages) if ai_messages else 0
        
        return {
            "session_id": self.session_id,
            "user_id": self.user_id,
            "start_time": self.start_time.isoformat(),
            "end_time": self.end_time.isoformat() if self.end_time else None,
            "total_turns": self.total_turns,
            "session_duration": self.session_duration,
            "session_quality": self.session_quality,
            "average_user_message_length": avg_user_length,
            "average_ai_message_length": avg_ai_length,
            "session_type": self.session_type
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        data = asdict(self)
        data["start_time"] = self.start_time.isoformat()
        if self.end_time:
            data["end_time"] = self.end_time.isoformat()
        
        # Convert interactions
        data["interactions"] = [interaction.to_dict() for interaction in self.interactions]
        
        return data
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "ConversationSession":
        """Create instance from dictionary."""
        data["start_time"] = datetime.fromisoformat(data["start_time"])
        if data.get("end_time"):
            data["end_time"] = datetime.fromisoformat(data["end_time"])
        
        # Convert interactions
        interactions_data = data.pop("interactions", [])
        session = cls(**data)
        
        for interaction_data in interactions_data:
            interaction = InteractionRecord.from_dict(interaction_data)
            session.interactions.append(interaction)
        
        return session


@dataclass
class UserProfile:
    """User profile with preferences and learned characteristics."""
    
    # Basic information
    user_id: str
    display_name: Optional[str] = None
    creation_date: datetime = field(default_factory=datetime.now)
    last_active: datetime = field(default_factory=datetime.now)
    
    # Learned characteristics
    communication_style: Dict[str, float] = field(default_factory=dict)
    emotional_patterns: Dict[str, float] = field(default_factory=dict)
    topic_preferences: Dict[str, float] = field(default_factory=dict)
    interaction_preferences: Dict[str, Any] = field(default_factory=dict)
    
    # User preferences
    preferred_name: Optional[str] = None
    preferred_ai_name: Optional[str] = None
    conversation_style: str = "balanced"
    privacy_settings: Dict[str, bool] = field(default_factory=dict)
    
    # Statistics
    total_conversations: int = 0
    favorite_topics: List[str] = field(default_factory=list)
    relationship_milestones: List[Dict[str, Any]] = field(default_factory=list)
    
    def update_activity(self):
        """Update last active timestamp."""
        self.last_active = datetime.now()
    
    def add_milestone(self, milestone_type: str, description: str):
        """Add relationship milestone."""
        milestone = {
            "type": milestone_type,
            "description": description,
            "timestamp": datetime.now().isoformat(),
            "conversation_count": self.total_conversations
        }
        self.relationship_milestones.append(milestone)
    
    def get_activity_summary(self) -> Dict[str, Any]:
        """Get user activity summary."""
        days_since_creation = (datetime.now() - self.creation_date).days
        days_since_last_active = (datetime.now() - self.last_active).days
        
        return {
            "user_id": self.user_id,
            "display_name": self.display_name,
            "days_since_creation": days_since_creation,
            "days_since_last_active": days_since_last_active,
            "total_conversations": self.total_conversations,
            "conversation_frequency": self.total_conversations / max(1, days_since_creation),
            "favorite_topics": self.favorite_topics[:5],  # Top 5
            "recent_milestones": self.relationship_milestones[-3:]  # Last 3
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        data = asdict(self)
        data["creation_date"] = self.creation_date.isoformat()
        data["last_active"] = self.last_active.isoformat()
        return data
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "UserProfile":
        """Create instance from dictionary."""
        data["creation_date"] = datetime.fromisoformat(data["creation_date"])
        data["last_active"] = datetime.fromisoformat(data["last_active"])
        return cls(**data)


@dataclass
class SystemConfiguration:
    """System configuration settings."""
    
    # System identification
    system_name: str = "Romantic Companion AI"
    system_version: str = "2.0.0"
    config_version: str = "1.0.0"
    
    # AI personality configuration
    ai_name: str = "Aria"
    ai_personality: Dict[str, Any] = field(default_factory=dict)
    ai_capabilities: List[str] = field(default_factory=list)
    
    # System limits
    max_conversation_length: int = 100
    max_memory_items: int = 10000
    max_users: int = 1000
    
    # Performance settings
    response_timeout: float = 30.0
    auto_save_interval: int = 300
    cleanup_interval: int = 3600
    
    # Security settings
    encryption_enabled: bool = True
    data_retention_days: int = 365
    privacy_mode: bool = True
    
    # Feature flags
    advanced_features: Dict[str, bool] = field(default_factory=dict)
    experimental_features: Dict[str, bool] = field(default_factory=dict)
    
    # Paths and directories
    data_directory: str = "./data"
    log_directory: str = "./logs"
    backup_directory: str = "./backups"
    
    # Timestamp
    created_at: datetime = field(default_factory=datetime.now)
    updated_at: datetime = field(default_factory=datetime.now)
    
    def update_timestamp(self):
        """Update the updated_at timestamp."""
        self.updated_at = datetime.now()
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        data = asdict(self)
        data["created_at"] = self.created_at.isoformat()
        data["updated_at"] = self.updated_at.isoformat()
        return data
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "SystemConfiguration":
        """Create instance from dictionary."""
        data["created_at"] = datetime.fromisoformat(data["created_at"])
        data["updated_at"] = datetime.fromisoformat(data["updated_at"])
        return cls(**data)


# Export all models
__all__ = [
    "UserContext",
    "InteractionRecord", 
    "SystemMetrics",
    "ConversationSession",
    "UserProfile",
    "SystemConfiguration"
]