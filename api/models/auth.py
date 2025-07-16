"""
Authentication models for the Romantic Companion AI API.

This module provides Pydantic models for authentication-related requests and responses.
"""

from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum


class UserRegistration(BaseModel):
    """User registration request model."""
    username: str = Field(..., min_length=3, max_length=50, description="Unique username")
    email: EmailStr = Field(..., description="Valid email address")
    password: str = Field(..., min_length=8, max_length=128, description="Strong password")
    full_name: Optional[str] = Field(None, max_length=100, description="User's full name")
    
    @validator('username')
    def validate_username(cls, v):
        if not v.isalnum() and '_' not in v:
            raise ValueError('Username must contain only alphanumeric characters and underscores')
        return v.lower()
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v


class UserLogin(BaseModel):
    """User login request model."""
    username_or_email: str = Field(..., description="Username or email address")
    password: str = Field(..., description="User password")
    remember_me: bool = Field(False, description="Remember login for extended period")


class AuthResponse(BaseModel):
    """Authentication response model."""
    success: bool = Field(..., description="Authentication success status")
    message: str = Field(..., description="Response message")
    user_id: Optional[str] = Field(None, description="User ID if successful")
    access_token: Optional[str] = Field(None, description="JWT access token")
    refresh_token: Optional[str] = Field(None, description="JWT refresh token")
    token_type: Optional[str] = Field("bearer", description="Token type")
    expires_in: Optional[int] = Field(None, description="Token expiration in seconds")
    user_profile: Optional[Dict[str, Any]] = Field(None, description="User profile information")
    requires_verification: Optional[bool] = Field(None, description="Whether email verification is required")


class TokenRefresh(BaseModel):
    """Token refresh request and response model."""
    refresh_token: str = Field(..., description="Refresh token")
    access_token: Optional[str] = Field(None, description="New access token")
    token_type: Optional[str] = Field("bearer", description="Token type")


class PasswordReset(BaseModel):
    """Password reset request model."""
    email: EmailStr = Field(..., description="Email address for password reset")


class PasswordChange(BaseModel):
    """Password change request model."""
    token: str = Field(..., description="Password reset token")
    new_password: str = Field(..., min_length=8, max_length=128, description="New password")
    
    @validator('new_password')
    def validate_new_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one digit')
        return v


class EmailVerification(BaseModel):
    """Email verification request model."""
    token: str = Field(..., description="Email verification token")


class SessionInfo(BaseModel):
    """Session information model."""
    session_id: str = Field(..., description="Session ID")
    device_type: str = Field(..., description="Device type")
    device_name: Optional[str] = Field(None, description="Device name")
    ip_address: str = Field(..., description="IP address")
    user_agent: str = Field(..., description="User agent string")
    created_at: datetime = Field(..., description="Session creation time")
    last_activity: datetime = Field(..., description="Last activity time")
    is_current: bool = Field(..., description="Whether this is the current session")


class UserProfile(BaseModel):
    """User profile model."""
    id: str = Field(..., description="User ID")
    username: str = Field(..., description="Username")
    email: str = Field(..., description="Email address")
    full_name: Optional[str] = Field(None, description="Full name")
    avatar_url: Optional[str] = Field(None, description="Avatar image URL")
    bio: Optional[str] = Field(None, description="User biography")
    location: Optional[str] = Field(None, description="User location")
    website: Optional[str] = Field(None, description="User website")
    birth_date: Optional[datetime] = Field(None, description="Birth date")
    gender: Optional[str] = Field(None, description="Gender")
    relationship_status: Optional[str] = Field(None, description="Relationship status")
    interests: List[str] = Field(default_factory=list, description="User interests")
    preferences: Dict[str, Any] = Field(default_factory=dict, description="User preferences")
    is_verified: bool = Field(False, description="Email verification status")
    is_active: bool = Field(True, description="Account active status")
    created_at: datetime = Field(..., description="Account creation time")
    updated_at: datetime = Field(..., description="Last update time")
    last_login: Optional[datetime] = Field(None, description="Last login time")


class PrivacySettings(BaseModel):
    """Privacy settings model."""
    profile_visibility: str = Field("public", description="Profile visibility level")
    show_online_status: bool = Field(True, description="Show online status")
    allow_messages: str = Field("everyone", description="Who can send messages")
    show_location: bool = Field(False, description="Show location in profile")
    data_sharing: bool = Field(False, description="Allow data sharing for improvements")
    marketing_emails: bool = Field(False, description="Receive marketing emails")
    activity_notifications: bool = Field(True, description="Activity notifications")


class NotificationSettings(BaseModel):
    """Notification settings model."""
    email_notifications: bool = Field(True, description="Email notifications")
    push_notifications: bool = Field(True, description="Push notifications")
    sms_notifications: bool = Field(False, description="SMS notifications")
    message_notifications: bool = Field(True, description="Message notifications")
    voice_notifications: bool = Field(True, description="Voice interaction notifications")
    feature_updates: bool = Field(True, description="Feature update notifications")
    relationship_insights: bool = Field(True, description="Relationship insight notifications")


class UserPreferences(BaseModel):
    """User preferences model."""
    language: str = Field("en", description="Preferred language")
    timezone: str = Field("UTC", description="User timezone")
    theme: str = Field("light", description="UI theme preference")
    voice_gender: str = Field("female", description="Preferred voice gender")
    voice_accent: str = Field("neutral", description="Preferred voice accent")
    conversation_style: str = Field("balanced", description="Conversation style preference")
    romantic_intensity: int = Field(50, ge=0, le=100, description="Romantic intensity level")
    humor_level: int = Field(50, ge=0, le=100, description="Humor level preference")
    emotional_depth: int = Field(50, ge=0, le=100, description="Emotional depth preference")
    privacy_settings: PrivacySettings = Field(default_factory=PrivacySettings, description="Privacy settings")
    notification_settings: NotificationSettings = Field(default_factory=NotificationSettings, description="Notification settings")


class TokenInfo(BaseModel):
    """Token information model."""
    token: str = Field(..., description="Token value")
    token_type: str = Field(..., description="Token type")
    user_id: str = Field(..., description="User ID")
    expires_at: datetime = Field(..., description="Token expiration time")
    scopes: List[str] = Field(default_factory=list, description="Token scopes")
    is_active: bool = Field(..., description="Token active status")


class SecurityEvent(BaseModel):
    """Security event model."""
    event_type: str = Field(..., description="Event type")
    timestamp: datetime = Field(..., description="Event timestamp")
    ip_address: str = Field(..., description="IP address")
    user_agent: str = Field(..., description="User agent")
    success: bool = Field(..., description="Event success status")
    details: Dict[str, Any] = Field(default_factory=dict, description="Event details")


class AccountSecurity(BaseModel):
    """Account security information model."""
    two_factor_enabled: bool = Field(False, description="Two-factor authentication status")
    backup_codes_remaining: int = Field(0, description="Remaining backup codes")
    last_password_change: Optional[datetime] = Field(None, description="Last password change")
    recent_logins: List[SecurityEvent] = Field(default_factory=list, description="Recent login events")
    active_sessions: List[SessionInfo] = Field(default_factory=list, description="Active sessions")
    security_score: int = Field(0, ge=0, le=100, description="Security score")
    recommendations: List[str] = Field(default_factory=list, description="Security recommendations")


class UserStats(BaseModel):
    """User statistics model."""
    total_conversations: int = Field(0, description="Total conversations")
    total_messages: int = Field(0, description="Total messages sent")
    total_voice_minutes: int = Field(0, description="Total voice interaction minutes")
    relationship_duration: int = Field(0, description="Relationship duration in days")
    favorite_activities: List[str] = Field(default_factory=list, description="Favorite activities")
    emotional_trends: Dict[str, float] = Field(default_factory=dict, description="Emotional trends")
    engagement_score: float = Field(0.0, ge=0.0, le=1.0, description="Engagement score")
    satisfaction_score: float = Field(0.0, ge=0.0, le=1.0, description="Satisfaction score")