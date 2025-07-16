"""
Database models for the Romantic Companion AI system.

This module defines all SQLAlchemy models that correspond to the database schema,
providing ORM access to users, relationships, interactions, analytics, and content data.
"""

from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Text, JSON,
    ForeignKey, Index, UniqueConstraint, CheckConstraint, Date
)
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship, validates
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func
from datetime import datetime, date
from typing import Optional, Dict, Any, List
import uuid
import re

# Base class for all models
Base = declarative_base()


class UserProfile(Base):
    """User profile information."""
    __tablename__ = 'profiles'
    __table_args__ = (
        {'schema': 'users'},
        Index('idx_users_email', 'email'),
        Index('idx_users_username', 'username'),
        Index('idx_users_created_at', 'created_at'),
        Index('idx_users_last_login', 'last_login'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    username = Column(String(50), unique=True, nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(100))
    birth_date = Column(Date)
    timezone = Column(String(50), default='UTC')
    language = Column(String(10), default='en')
    created_at = Column(DateTime(timezone=True), default=func.now())
    updated_at = Column(DateTime(timezone=True), default=func.now(), onupdate=func.now())
    last_login = Column(DateTime(timezone=True))
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    metadata = Column(JSONB, default={})
    
    # Relationships
    preferences = relationship("UserPreferences", back_populates="user", uselist=False)
    affinity = relationship("RelationshipAffinity", back_populates="user", uselist=False)
    emotional_states = relationship("EmotionalState", back_populates="user")
    conversations = relationship("Conversation", back_populates="user")
    voice_sessions = relationship("VoiceSession", back_populates="user")
    media_content = relationship("MediaContent", back_populates="user")
    romantic_features = relationship("RomanticFeatureUsage", back_populates="user")
    analytics_events = relationship("AnalyticsEvent", back_populates="user")
    health_metrics = relationship("HealthMetrics", back_populates="user")
    predictions = relationship("Prediction", back_populates="user")
    insights = relationship("Insight", back_populates="user")
    
    @validates('email')
    def validate_email(self, key, address):
        """Validate email format."""
        if not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', address):
            raise ValueError('Invalid email format')
        return address
    
    @validates('username')
    def validate_username(self, key, username):
        """Validate username format."""
        if not re.match(r'^[a-zA-Z0-9_]{3,50}$', username):
            raise ValueError('Username must be 3-50 characters, alphanumeric and underscores only')
        return username
    
    def __repr__(self):
        return f"<UserProfile(id={self.id}, username={self.username})>"


class UserPreferences(Base):
    """User preferences and settings."""
    __tablename__ = 'preferences'
    __table_args__ = {'schema': 'users'}
    
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    primary_key=True)
    romantic_style = Column(String(20), default='balanced')
    communication_frequency = Column(String(20), default='normal')
    privacy_level = Column(String(20), default='medium')
    notification_preferences = Column(JSONB, default={})
    voice_preferences = Column(JSONB, default={})
    theme_preferences = Column(JSONB, default={})
    created_at = Column(DateTime(timezone=True), default=func.now())
    updated_at = Column(DateTime(timezone=True), default=func.now(), onupdate=func.now())
    
    # Relationships
    user = relationship("UserProfile", back_populates="preferences")
    
    @validates('romantic_style')
    def validate_romantic_style(self, key, style):
        """Validate romantic style."""
        valid_styles = ['gentle', 'balanced', 'passionate', 'playful', 'traditional']
        if style not in valid_styles:
            raise ValueError(f'Romantic style must be one of: {valid_styles}')
        return style
    
    @validates('communication_frequency')
    def validate_communication_frequency(self, key, frequency):
        """Validate communication frequency."""
        valid_frequencies = ['low', 'normal', 'high', 'constant']
        if frequency not in valid_frequencies:
            raise ValueError(f'Communication frequency must be one of: {valid_frequencies}')
        return frequency
    
    @validates('privacy_level')
    def validate_privacy_level(self, key, level):
        """Validate privacy level."""
        valid_levels = ['low', 'medium', 'high', 'maximum']
        if level not in valid_levels:
            raise ValueError(f'Privacy level must be one of: {valid_levels}')
        return level
    
    def __repr__(self):
        return f"<UserPreferences(user_id={self.user_id}, romantic_style={self.romantic_style})>"


class RelationshipAffinity(Base):
    """Multi-dimensional relationship affinity tracking."""
    __tablename__ = 'affinity'
    __table_args__ = {'schema': 'relationships'}
    
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    primary_key=True)
    emotional_connection = Column(Float, default=0.0)
    trust_level = Column(Float, default=0.0)
    intimacy = Column(Float, default=0.0)
    compatibility = Column(Float, default=0.0)
    attraction = Column(Float, default=0.0)
    commitment = Column(Float, default=0.0)
    shared_experiences = Column(Integer, default=0)
    conflict_resolution = Column(Float, default=0.0)
    last_updated = Column(DateTime(timezone=True), default=func.now())
    history = Column(JSONB, default=[])
    
    # Relationships
    user = relationship("UserProfile", back_populates="affinity")
    
    @validates('emotional_connection', 'trust_level', 'intimacy', 'compatibility', 
              'attraction', 'commitment', 'conflict_resolution')
    def validate_affinity_scores(self, key, value):
        """Validate affinity scores are within valid ranges."""
        if key in ['emotional_connection', 'attraction']:
            if not -100.0 <= value <= 100.0:
                raise ValueError(f'{key} must be between -100.0 and 100.0')
        else:
            if not 0.0 <= value <= 100.0:
                raise ValueError(f'{key} must be between 0.0 and 100.0')
        return value
    
    def __repr__(self):
        return f"<RelationshipAffinity(user_id={self.user_id}, emotional_connection={self.emotional_connection})>"


class EmotionalState(Base):
    """Emotional states and mood tracking."""
    __tablename__ = 'emotional_states'
    __table_args__ = (
        {'schema': 'relationships'},
        Index('idx_emotional_states_user_id', 'user_id'),
        Index('idx_emotional_states_created_at', 'created_at'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    primary_emotion = Column(String(20), nullable=False)
    intensity = Column(Float, nullable=False)
    secondary_emotions = Column(JSONB, default=[])
    triggers = Column(JSONB, default=[])
    context = Column(Text)
    created_at = Column(DateTime(timezone=True), default=func.now())
    mood_history = Column(JSONB, default=[])
    
    # Relationships
    user = relationship("UserProfile", back_populates="emotional_states")
    
    @validates('primary_emotion')
    def validate_primary_emotion(self, key, emotion):
        """Validate primary emotion."""
        valid_emotions = [
            'joy', 'sadness', 'anger', 'fear', 'surprise', 'disgust', 'love',
            'anticipation', 'romantic', 'passionate', 'gentle', 'playful',
            'caring', 'intimate', 'neutral'
        ]
        if emotion not in valid_emotions:
            raise ValueError(f'Primary emotion must be one of: {valid_emotions}')
        return emotion
    
    @validates('intensity')
    def validate_intensity(self, key, value):
        """Validate intensity is within valid range."""
        if not 0.0 <= value <= 1.0:
            raise ValueError('Intensity must be between 0.0 and 1.0')
        return value
    
    def __repr__(self):
        return f"<EmotionalState(id={self.id}, primary_emotion={self.primary_emotion})>"


class Conversation(Base):
    """Conversation interactions and messages."""
    __tablename__ = 'conversations'
    __table_args__ = (
        {'schema': 'interactions'},
        Index('idx_conversations_user_id', 'user_id'),
        Index('idx_conversations_session_id', 'session_id'),
        Index('idx_conversations_created_at', 'created_at'),
        Index('idx_conversations_message_type', 'message_type'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    session_id = Column(UUID(as_uuid=True))
    message_type = Column(String(20), nullable=False)
    content = Column(Text, nullable=False)
    emotion = Column(String(20))
    sentiment = Column(Float)
    intent = Column(String(50))
    response_time_ms = Column(Integer)
    created_at = Column(DateTime(timezone=True), default=func.now())
    metadata = Column(JSONB, default={})
    
    # Relationships
    user = relationship("UserProfile", back_populates="conversations")
    
    @validates('message_type')
    def validate_message_type(self, key, msg_type):
        """Validate message type."""
        valid_types = ['user', 'ai', 'system']
        if msg_type not in valid_types:
            raise ValueError(f'Message type must be one of: {valid_types}')
        return msg_type
    
    @validates('sentiment')
    def validate_sentiment(self, key, value):
        """Validate sentiment is within valid range."""
        if value is not None and not -1.0 <= value <= 1.0:
            raise ValueError('Sentiment must be between -1.0 and 1.0')
        return value
    
    def __repr__(self):
        return f"<Conversation(id={self.id}, message_type={self.message_type})>"


class VoiceSession(Base):
    """Voice interaction sessions."""
    __tablename__ = 'voice_sessions'
    __table_args__ = (
        {'schema': 'interactions'},
        Index('idx_voice_sessions_user_id', 'user_id'),
        Index('idx_voice_sessions_session_id', 'session_id'),
        Index('idx_voice_sessions_created_at', 'created_at'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    session_id = Column(UUID(as_uuid=True))
    audio_file_path = Column(String(500))
    transcription = Column(Text)
    detected_emotions = Column(JSONB, default={})
    voice_characteristics = Column(JSONB, default={})
    duration_seconds = Column(Integer)
    created_at = Column(DateTime(timezone=True), default=func.now())
    
    # Relationships
    user = relationship("UserProfile", back_populates="voice_sessions")
    
    @validates('duration_seconds')
    def validate_duration(self, key, value):
        """Validate duration is positive."""
        if value is not None and value < 0:
            raise ValueError('Duration must be non-negative')
        return value
    
    def __repr__(self):
        return f"<VoiceSession(id={self.id}, user_id={self.user_id})>"


class MediaContent(Base):
    """Multi-modal content storage."""
    __tablename__ = 'media_content'
    __table_args__ = (
        {'schema': 'content'},
        Index('idx_media_content_user_id', 'user_id'),
        Index('idx_media_content_type', 'content_type'),
        Index('idx_media_content_created_at', 'created_at'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    content_type = Column(String(20), nullable=False)
    file_path = Column(String(500))
    content_data = Column(JSONB)
    emotion_analysis = Column(JSONB, default={})
    appropriateness_rating = Column(String(20), default='general')
    romantic_relevance = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), default=func.now())
    
    # Relationships
    user = relationship("UserProfile", back_populates="media_content")
    
    @validates('content_type')
    def validate_content_type(self, key, content_type):
        """Validate content type."""
        valid_types = ['image', 'gif', 'emoji', 'sticker', 'video', 'audio', 'text']
        if content_type not in valid_types:
            raise ValueError(f'Content type must be one of: {valid_types}')
        return content_type
    
    @validates('appropriateness_rating')
    def validate_appropriateness_rating(self, key, rating):
        """Validate appropriateness rating."""
        valid_ratings = ['general', 'mild', 'moderate', 'mature', 'inappropriate']
        if rating not in valid_ratings:
            raise ValueError(f'Appropriateness rating must be one of: {valid_ratings}')
        return rating
    
    @validates('romantic_relevance')
    def validate_romantic_relevance(self, key, value):
        """Validate romantic relevance is within valid range."""
        if not 0.0 <= value <= 1.0:
            raise ValueError('Romantic relevance must be between 0.0 and 1.0')
        return value
    
    def __repr__(self):
        return f"<MediaContent(id={self.id}, content_type={self.content_type})>"


class RomanticFeatureUsage(Base):
    """Romantic features usage tracking."""
    __tablename__ = 'romantic_features'
    __table_args__ = (
        {'schema': 'content'},
        Index('idx_romantic_features_user_id', 'user_id'),
        Index('idx_romantic_features_type', 'feature_type'),
        Index('idx_romantic_features_last_used', 'last_used'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    feature_type = Column(String(50), nullable=False)
    feature_data = Column(JSONB, nullable=False)
    usage_count = Column(Integer, default=1)
    satisfaction_rating = Column(Float)
    created_at = Column(DateTime(timezone=True), default=func.now())
    last_used = Column(DateTime(timezone=True), default=func.now())
    
    # Relationships
    user = relationship("UserProfile", back_populates="romantic_features")
    
    @validates('feature_type')
    def validate_feature_type(self, key, feature_type):
        """Validate feature type."""
        valid_types = [
            'virtual_date', 'poem', 'love_letter', 'story', 'activity',
            'anniversary', 'music_playlist', 'journal_entry', 'compliment',
            'gift_suggestion', 'milestone', 'insight'
        ]
        if feature_type not in valid_types:
            raise ValueError(f'Feature type must be one of: {valid_types}')
        return feature_type
    
    @validates('satisfaction_rating')
    def validate_satisfaction_rating(self, key, value):
        """Validate satisfaction rating is within valid range."""
        if value is not None and not 0.0 <= value <= 1.0:
            raise ValueError('Satisfaction rating must be between 0.0 and 1.0')
        return value
    
    @validates('usage_count')
    def validate_usage_count(self, key, value):
        """Validate usage count is positive."""
        if value < 1:
            raise ValueError('Usage count must be positive')
        return value
    
    def __repr__(self):
        return f"<RomanticFeatureUsage(id={self.id}, feature_type={self.feature_type})>"


class AnalyticsEvent(Base):
    """Analytics events tracking."""
    __tablename__ = 'events'
    __table_args__ = (
        {'schema': 'analytics'},
        Index('idx_analytics_events_user_id', 'user_id'),
        Index('idx_analytics_events_type', 'event_type'),
        Index('idx_analytics_events_timestamp', 'timestamp'),
        Index('idx_analytics_events_session_id', 'session_id'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    event_type = Column(String(50), nullable=False)
    event_data = Column(JSONB, nullable=False)
    session_id = Column(UUID(as_uuid=True))
    timestamp = Column(DateTime(timezone=True), default=func.now())
    context = Column(JSONB, default={})
    
    # Relationships
    user = relationship("UserProfile", back_populates="analytics_events")
    
    @validates('event_type')
    def validate_event_type(self, key, event_type):
        """Validate event type."""
        valid_types = [
            'interaction', 'emotional_state', 'affinity_change', 'conflict',
            'resolution', 'milestone', 'gift_exchange', 'performance',
            'error', 'login', 'logout', 'feature_usage', 'voice_interaction',
            'multimodal_interaction', 'relationship_health', 'prediction'
        ]
        if event_type not in valid_types:
            raise ValueError(f'Event type must be one of: {valid_types}')
        return event_type
    
    def __repr__(self):
        return f"<AnalyticsEvent(id={self.id}, event_type={self.event_type})>"


class HealthMetrics(Base):
    """Relationship health metrics."""
    __tablename__ = 'health_metrics'
    __table_args__ = (
        {'schema': 'analytics'},
        Index('idx_health_metrics_user_id', 'user_id'),
        Index('idx_health_metrics_created_at', 'created_at'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    overall_health = Column(Float, nullable=False)
    health_status = Column(String(20), nullable=False)
    dimension_scores = Column(JSONB, nullable=False)
    trend_direction = Column(String(20))
    risk_factors = Column(JSONB, default=[])
    strengths = Column(JSONB, default=[])
    recommendations = Column(JSONB, default=[])
    created_at = Column(DateTime(timezone=True), default=func.now())
    
    # Relationships
    user = relationship("UserProfile", back_populates="health_metrics")
    
    @validates('overall_health')
    def validate_overall_health(self, key, value):
        """Validate overall health is within valid range."""
        if not 0.0 <= value <= 1.0:
            raise ValueError('Overall health must be between 0.0 and 1.0')
        return value
    
    @validates('health_status')
    def validate_health_status(self, key, status):
        """Validate health status."""
        valid_statuses = ['excellent', 'good', 'fair', 'concerning', 'critical']
        if status not in valid_statuses:
            raise ValueError(f'Health status must be one of: {valid_statuses}')
        return status
    
    @validates('trend_direction')
    def validate_trend_direction(self, key, direction):
        """Validate trend direction."""
        if direction is not None:
            valid_directions = ['improving', 'stable', 'declining']
            if direction not in valid_directions:
                raise ValueError(f'Trend direction must be one of: {valid_directions}')
        return direction
    
    def __repr__(self):
        return f"<HealthMetrics(id={self.id}, health_status={self.health_status})>"


class Prediction(Base):
    """Predictive model results."""
    __tablename__ = 'predictions'
    __table_args__ = (
        {'schema': 'analytics'},
        Index('idx_predictions_user_id', 'user_id'),
        Index('idx_predictions_type', 'prediction_type'),
        Index('idx_predictions_expires_at', 'expires_at'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    prediction_type = Column(String(50), nullable=False)
    prediction_value = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False)
    time_horizon_days = Column(Integer, nullable=False)
    factors = Column(JSONB, default=[])
    recommendations = Column(JSONB, default=[])
    created_at = Column(DateTime(timezone=True), default=func.now())
    expires_at = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("UserProfile", back_populates="predictions")
    
    @validates('prediction_type')
    def validate_prediction_type(self, key, pred_type):
        """Validate prediction type."""
        valid_types = [
            'relationship_trajectory', 'conflict_probability', 'engagement_forecast',
            'satisfaction_trend', 'milestone_prediction', 'feature_adoption',
            'churn_risk', 'satisfaction_score'
        ]
        if pred_type not in valid_types:
            raise ValueError(f'Prediction type must be one of: {valid_types}')
        return pred_type
    
    @validates('prediction_value')
    def validate_prediction_value(self, key, value):
        """Validate prediction value is within valid range."""
        if not 0.0 <= value <= 1.0:
            raise ValueError('Prediction value must be between 0.0 and 1.0')
        return value
    
    @validates('confidence')
    def validate_confidence(self, key, value):
        """Validate confidence is within valid range."""
        if not 0.0 <= value <= 1.0:
            raise ValueError('Confidence must be between 0.0 and 1.0')
        return value
    
    @validates('time_horizon_days')
    def validate_time_horizon(self, key, value):
        """Validate time horizon is positive."""
        if value <= 0:
            raise ValueError('Time horizon must be positive')
        return value
    
    def __repr__(self):
        return f"<Prediction(id={self.id}, prediction_type={self.prediction_type})>"


class Insight(Base):
    """Proactive insights and recommendations."""
    __tablename__ = 'insights'
    __table_args__ = (
        {'schema': 'analytics'},
        Index('idx_insights_user_id', 'user_id'),
        Index('idx_insights_type', 'insight_type'),
        Index('idx_insights_created_at', 'created_at'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    insight_type = Column(String(50), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    importance = Column(Float, nullable=False)
    actionable_steps = Column(JSONB, default=[])
    expected_impact = Column(Text)
    confidence = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), default=func.now())
    acknowledged_at = Column(DateTime(timezone=True))
    dismissed_at = Column(DateTime(timezone=True))
    
    # Relationships
    user = relationship("UserProfile", back_populates="insights")
    
    @validates('insight_type')
    def validate_insight_type(self, key, insight_type):
        """Validate insight type."""
        valid_types = [
            'relationship_improvement', 'conflict_prevention', 'engagement_enhancement',
            'milestone_preparation', 'performance_optimization', 'feature_recommendation',
            'communication_improvement', 'emotional_support', 'relationship_growth'
        ]
        if insight_type not in valid_types:
            raise ValueError(f'Insight type must be one of: {valid_types}')
        return insight_type
    
    @validates('importance')
    def validate_importance(self, key, value):
        """Validate importance is within valid range."""
        if not 0.0 <= value <= 1.0:
            raise ValueError('Importance must be between 0.0 and 1.0')
        return value
    
    @validates('confidence')
    def validate_confidence(self, key, value):
        """Validate confidence is within valid range."""
        if not 0.0 <= value <= 1.0:
            raise ValueError('Confidence must be between 0.0 and 1.0')
        return value
    
    def __repr__(self):
        return f"<Insight(id={self.id}, insight_type={self.insight_type})>"


class SessionToken(Base):
    """User session tokens for authentication."""
    __tablename__ = 'session_tokens'
    __table_args__ = (
        {'schema': 'users'},
        Index('idx_session_tokens_user_id', 'user_id'),
        Index('idx_session_tokens_token', 'token'),
        Index('idx_session_tokens_expires_at', 'expires_at'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'), 
                    nullable=False)
    token = Column(String(255), nullable=False, unique=True)
    token_type = Column(String(20), nullable=False, default='access')
    expires_at = Column(DateTime(timezone=True), nullable=False)
    is_revoked = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=func.now())
    last_used = Column(DateTime(timezone=True))
    device_info = Column(JSONB, default={})
    
    # Relationships
    user = relationship("UserProfile", foreign_keys=[user_id])
    
    @validates('token_type')
    def validate_token_type(self, key, token_type):
        """Validate token type."""
        valid_types = ['access', 'refresh', 'reset_password', 'verify_email']
        if token_type not in valid_types:
            raise ValueError(f'Token type must be one of: {valid_types}')
        return token_type
    
    def __repr__(self):
        return f"<SessionToken(id={self.id}, token_type={self.token_type})>"


class UserAuditLog(Base):
    """User activity audit logging."""
    __tablename__ = 'audit_logs'
    __table_args__ = (
        {'schema': 'users'},
        Index('idx_audit_logs_user_id', 'user_id'),
        Index('idx_audit_logs_action', 'action'),
        Index('idx_audit_logs_timestamp', 'timestamp'),
    )
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.profiles.id', ondelete='CASCADE'))
    action = Column(String(50), nullable=False)
    resource_type = Column(String(50))
    resource_id = Column(UUID(as_uuid=True))
    details = Column(JSONB, default={})
    ip_address = Column(String(45))
    user_agent = Column(Text)
    timestamp = Column(DateTime(timezone=True), default=func.now())
    
    # Relationships
    user = relationship("UserProfile", foreign_keys=[user_id])
    
    @validates('action')
    def validate_action(self, key, action):
        """Validate action type."""
        valid_actions = [
            'login', 'logout', 'register', 'update_profile', 'change_password',
            'delete_account', 'create_content', 'update_content', 'delete_content',
            'voice_interaction', 'multimodal_interaction', 'feature_usage',
            'settings_change', 'privacy_change', 'data_export', 'data_deletion'
        ]
        if action not in valid_actions:
            raise ValueError(f'Action must be one of: {valid_actions}')
        return action
    
    def __repr__(self):
        return f"<UserAuditLog(id={self.id}, action={self.action})>"


# Database configuration and helper functions
class DatabaseConfig:
    """Database configuration and connection settings."""
    
    def __init__(self):
        self.database_url = "postgresql://romantic_user:romantic_pass@localhost:5432/romantic_companion"
        self.pool_size = 20
        self.max_overflow = 0
        self.pool_timeout = 30
        self.pool_recycle = 3600
        
    def get_engine_config(self):
        """Get SQLAlchemy engine configuration."""
        return {
            'url': self.database_url,
            'pool_size': self.pool_size,
            'max_overflow': self.max_overflow,
            'pool_timeout': self.pool_timeout,
            'pool_recycle': self.pool_recycle,
            'echo': False  # Set to True for SQL query logging
        }


# Model utilities
def get_user_with_relationships(session, user_id: uuid.UUID):
    """Get user with all relationships loaded."""
    return session.query(UserProfile).filter(
        UserProfile.id == user_id
    ).options(
        # Load all relationships
        sqlalchemy.orm.joinedload(UserProfile.preferences),
        sqlalchemy.orm.joinedload(UserProfile.affinity),
        sqlalchemy.orm.selectinload(UserProfile.emotional_states),
        sqlalchemy.orm.selectinload(UserProfile.conversations),
        sqlalchemy.orm.selectinload(UserProfile.voice_sessions),
        sqlalchemy.orm.selectinload(UserProfile.media_content),
        sqlalchemy.orm.selectinload(UserProfile.romantic_features),
        sqlalchemy.orm.selectinload(UserProfile.analytics_events),
        sqlalchemy.orm.selectinload(UserProfile.health_metrics),
        sqlalchemy.orm.selectinload(UserProfile.predictions),
        sqlalchemy.orm.selectinload(UserProfile.insights)
    ).first()


def create_user_with_defaults(session, username: str, email: str, password_hash: str, 
                            full_name: str = None) -> UserProfile:
    """Create a new user with default preferences and affinity."""
    # Create user profile
    user = UserProfile(
        username=username,
        email=email,
        password_hash=password_hash,
        full_name=full_name
    )
    session.add(user)
    session.flush()  # Get the user ID
    
    # Create default preferences
    preferences = UserPreferences(user_id=user.id)
    session.add(preferences)
    
    # Create default affinity
    affinity = RelationshipAffinity(user_id=user.id)
    session.add(affinity)
    
    session.commit()
    return user


def cleanup_expired_data(session):
    """Clean up expired data from the database."""
    from datetime import datetime, timedelta
    
    cutoff_conversations = datetime.now() - timedelta(days=365)
    cutoff_voice_sessions = datetime.now() - timedelta(days=180)
    cutoff_analytics = datetime.now() - timedelta(days=90)
    
    # Delete old conversations
    session.query(Conversation).filter(
        Conversation.created_at < cutoff_conversations
    ).delete()
    
    # Delete old voice sessions
    session.query(VoiceSession).filter(
        VoiceSession.created_at < cutoff_voice_sessions
    ).delete()
    
    # Delete old analytics events
    session.query(AnalyticsEvent).filter(
        AnalyticsEvent.timestamp < cutoff_analytics
    ).delete()
    
    # Delete expired predictions
    session.query(Prediction).filter(
        Prediction.expires_at < datetime.now()
    ).delete()
    
    # Delete expired session tokens
    session.query(SessionToken).filter(
        SessionToken.expires_at < datetime.now()
    ).delete()
    
    session.commit()


def get_user_statistics(session, user_id: uuid.UUID) -> Dict[str, Any]:
    """Get comprehensive user statistics."""
    from sqlalchemy import func
    
    # Basic counts
    conversation_count = session.query(func.count(Conversation.id)).filter(
        Conversation.user_id == user_id
    ).scalar()
    
    voice_session_count = session.query(func.count(VoiceSession.id)).filter(
        VoiceSession.user_id == user_id
    ).scalar()
    
    media_content_count = session.query(func.count(MediaContent.id)).filter(
        MediaContent.user_id == user_id
    ).scalar()
    
    feature_usage_count = session.query(func.count(RomanticFeatureUsage.id)).filter(
        RomanticFeatureUsage.user_id == user_id
    ).scalar()
    
    # Recent activity
    recent_conversations = session.query(func.count(Conversation.id)).filter(
        Conversation.user_id == user_id,
        Conversation.created_at >= datetime.now() - timedelta(days=7)
    ).scalar()
    
    # Latest health metrics
    latest_health = session.query(HealthMetrics).filter(
        HealthMetrics.user_id == user_id
    ).order_by(HealthMetrics.created_at.desc()).first()
    
    return {
        'conversation_count': conversation_count,
        'voice_session_count': voice_session_count,
        'media_content_count': media_content_count,
        'feature_usage_count': feature_usage_count,
        'recent_conversations': recent_conversations,
        'latest_health_score': latest_health.overall_health if latest_health else 0.0,
        'health_status': latest_health.health_status if latest_health else 'unknown'
    }


# Export all models for easy import
__all__ = [
    'Base', 'UserProfile', 'UserPreferences', 'RelationshipAffinity', 'EmotionalState',
    'Conversation', 'VoiceSession', 'MediaContent', 'RomanticFeatureUsage',
    'AnalyticsEvent', 'HealthMetrics', 'Prediction', 'Insight', 'SessionToken',
    'UserAuditLog', 'DatabaseConfig', 'get_user_with_relationships',
    'create_user_with_defaults', 'cleanup_expired_data', 'get_user_statistics'
]