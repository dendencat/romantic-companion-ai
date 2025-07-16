"""
User management API routes for the Romantic Companion AI.

This module provides endpoints for user profile management, preferences,
and account settings.
"""

from fastapi import APIRouter, HTTPException, Depends, Query, Body
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, Dict, Any, List
import logging
from datetime import datetime, date

from ...database.connection import get_database_manager
from ...auth.authentication import get_auth_manager
from ..models.auth import (
    UserProfile, UserPreferences, PrivacySettings, NotificationSettings,
    AccountSecurity, UserStats
)
from ..dependencies import (
    get_current_user, get_current_active_user, get_verified_user,
    get_user_permissions, get_device_info, verified_required
)
from ..exceptions import (
    ValidationException, NotFoundException, ConflictException,
    AuthorizationException, DatabaseException
)

logger = logging.getLogger(__name__)

router = APIRouter()
security = HTTPBearer()


class UserProfileUpdate(BaseModel):
    """User profile update request model."""
    full_name: Optional[str] = Field(None, max_length=100, description="Full name")
    bio: Optional[str] = Field(None, max_length=500, description="User biography")
    location: Optional[str] = Field(None, max_length=100, description="User location")
    website: Optional[str] = Field(None, max_length=200, description="User website")
    birth_date: Optional[date] = Field(None, description="Birth date")
    gender: Optional[str] = Field(None, description="Gender")
    relationship_status: Optional[str] = Field(None, description="Relationship status")
    interests: Optional[List[str]] = Field(None, description="User interests")
    
    @validator('website')
    def validate_website(cls, v):
        if v and not (v.startswith('http://') or v.startswith('https://')):
            v = f'https://{v}'
        return v
    
    @validator('interests')
    def validate_interests(cls, v):
        if v and len(v) > 20:
            raise ValueError('Maximum 20 interests allowed')
        return v


class UserPreferencesUpdate(BaseModel):
    """User preferences update request model."""
    language: Optional[str] = Field(None, description="Preferred language")
    timezone: Optional[str] = Field(None, description="User timezone")
    theme: Optional[str] = Field(None, description="UI theme preference")
    voice_gender: Optional[str] = Field(None, description="Preferred voice gender")
    voice_accent: Optional[str] = Field(None, description="Preferred voice accent")
    conversation_style: Optional[str] = Field(None, description="Conversation style preference")
    romantic_intensity: Optional[int] = Field(None, ge=0, le=100, description="Romantic intensity level")
    humor_level: Optional[int] = Field(None, ge=0, le=100, description="Humor level preference")
    emotional_depth: Optional[int] = Field(None, ge=0, le=100, description="Emotional depth preference")
    privacy_settings: Optional[PrivacySettings] = Field(None, description="Privacy settings")
    notification_settings: Optional[NotificationSettings] = Field(None, description="Notification settings")


class PasswordUpdate(BaseModel):
    """Password update request model."""
    current_password: str = Field(..., description="Current password")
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


class EmailUpdate(BaseModel):
    """Email update request model."""
    new_email: EmailStr = Field(..., description="New email address")
    password: str = Field(..., description="Current password for verification")


class AvatarUpload(BaseModel):
    """Avatar upload request model."""
    avatar_data: str = Field(..., description="Base64 encoded avatar image")
    filename: str = Field(..., description="Original filename")
    content_type: str = Field(..., description="Image content type")


class UserSearch(BaseModel):
    """User search request model."""
    query: str = Field(..., min_length=1, max_length=100, description="Search query")
    filters: Optional[Dict[str, Any]] = Field(None, description="Search filters")
    limit: Optional[int] = Field(10, ge=1, le=100, description="Results limit")
    offset: Optional[int] = Field(0, ge=0, description="Results offset")


@router.get("/profile", response_model=UserProfile)
async def get_user_profile(
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get current user's profile.
    
    Returns the complete user profile including all personal information,
    preferences, and account settings.
    """
    try:
        db_manager = get_database_manager()
        
        # Get user profile data
        user_data = db_manager.get_user_profile(current_user["id"])
        
        if not user_data:
            raise NotFoundException("User profile not found")
        
        return UserProfile(
            id=user_data.id,
            username=user_data.username,
            email=user_data.email,
            full_name=user_data.full_name,
            avatar_url=user_data.avatar_url,
            bio=user_data.bio,
            location=user_data.location,
            website=user_data.website,
            birth_date=user_data.birth_date,
            gender=user_data.gender,
            relationship_status=user_data.relationship_status,
            interests=user_data.interests or [],
            preferences=user_data.preferences or {},
            is_verified=user_data.is_verified,
            is_active=user_data.is_active,
            created_at=user_data.created_at,
            updated_at=user_data.updated_at,
            last_login=user_data.last_login
        )
        
    except NotFoundException:
        raise
    except Exception as e:
        logger.error(f"Error getting user profile: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve user profile"
        )


@router.put("/profile", response_model=UserProfile)
async def update_user_profile(
    profile_update: UserProfileUpdate,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Update current user's profile.
    
    Updates the user's profile information including personal details,
    interests, and public information.
    """
    try:
        db_manager = get_database_manager()
        
        # Prepare update data
        update_data = profile_update.dict(exclude_unset=True)
        
        # Update user profile
        updated_user = db_manager.update_user_profile(
            user_id=current_user["id"],
            update_data=update_data
        )
        
        if not updated_user:
            raise NotFoundException("User profile not found")
        
        logger.info(f"User profile updated: {current_user['username']}")
        
        return UserProfile(
            id=updated_user.id,
            username=updated_user.username,
            email=updated_user.email,
            full_name=updated_user.full_name,
            avatar_url=updated_user.avatar_url,
            bio=updated_user.bio,
            location=updated_user.location,
            website=updated_user.website,
            birth_date=updated_user.birth_date,
            gender=updated_user.gender,
            relationship_status=updated_user.relationship_status,
            interests=updated_user.interests or [],
            preferences=updated_user.preferences or {},
            is_verified=updated_user.is_verified,
            is_active=updated_user.is_active,
            created_at=updated_user.created_at,
            updated_at=updated_user.updated_at,
            last_login=updated_user.last_login
        )
        
    except NotFoundException:
        raise
    except Exception as e:
        logger.error(f"Error updating user profile: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to update user profile"
        )


@router.get("/preferences", response_model=UserPreferences)
async def get_user_preferences(
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get current user's preferences.
    
    Returns all user preferences including language, theme, voice settings,
    and notification preferences.
    """
    try:
        db_manager = get_database_manager()
        
        # Get user preferences
        preferences = db_manager.get_user_preferences(current_user["id"])
        
        if not preferences:
            # Return default preferences if none exist
            preferences = UserPreferences()
        
        return preferences
        
    except Exception as e:
        logger.error(f"Error getting user preferences: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve user preferences"
        )


@router.put("/preferences", response_model=UserPreferences)
async def update_user_preferences(
    preferences_update: UserPreferencesUpdate,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Update current user's preferences.
    
    Updates user preferences including language, theme, voice settings,
    and notification preferences.
    """
    try:
        db_manager = get_database_manager()
        
        # Prepare update data
        update_data = preferences_update.dict(exclude_unset=True)
        
        # Update user preferences
        updated_preferences = db_manager.update_user_preferences(
            user_id=current_user["id"],
            preferences_data=update_data
        )
        
        logger.info(f"User preferences updated: {current_user['username']}")
        
        return updated_preferences
        
    except Exception as e:
        logger.error(f"Error updating user preferences: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to update user preferences"
        )


@router.post("/avatar")
async def upload_avatar(
    avatar_upload: AvatarUpload,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Upload user avatar image.
    
    Uploads and sets a new avatar image for the user.
    """
    try:
        db_manager = get_database_manager()
        
        # TODO: Implement image processing and storage
        # For now, just simulate the upload
        
        # Validate image
        if not avatar_upload.content_type.startswith('image/'):
            raise ValidationException("Invalid image format")
        
        # Process and store avatar
        avatar_url = f"/avatars/{current_user['id']}/{avatar_upload.filename}"
        
        # Update user avatar URL
        db_manager.update_user_avatar(
            user_id=current_user["id"],
            avatar_url=avatar_url
        )
        
        logger.info(f"Avatar uploaded for user: {current_user['username']}")
        
        return {
            "success": True,
            "message": "Avatar uploaded successfully",
            "avatar_url": avatar_url
        }
        
    except ValidationException:
        raise
    except Exception as e:
        logger.error(f"Error uploading avatar: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to upload avatar"
        )


@router.delete("/avatar")
async def delete_avatar(
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Delete user avatar image.
    
    Removes the user's current avatar image.
    """
    try:
        db_manager = get_database_manager()
        
        # Remove avatar URL
        db_manager.update_user_avatar(
            user_id=current_user["id"],
            avatar_url=None
        )
        
        logger.info(f"Avatar deleted for user: {current_user['username']}")
        
        return {
            "success": True,
            "message": "Avatar deleted successfully"
        }
        
    except Exception as e:
        logger.error(f"Error deleting avatar: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to delete avatar"
        )


@router.put("/password")
async def update_password(
    password_update: PasswordUpdate,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Update user password.
    
    Updates the user's password after verifying the current password.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Verify current password
        if not auth_manager.verify_password(
            current_user["id"],
            password_update.current_password
        ):
            raise AuthorizationException("Current password is incorrect")
        
        # Update password
        success = auth_manager.update_password(
            user_id=current_user["id"],
            new_password=password_update.new_password
        )
        
        if not success:
            raise DatabaseException("Failed to update password")
        
        logger.info(f"Password updated for user: {current_user['username']}")
        
        return {
            "success": True,
            "message": "Password updated successfully"
        }
        
    except (AuthorizationException, DatabaseException):
        raise
    except Exception as e:
        logger.error(f"Error updating password: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to update password"
        )


@router.put("/email")
async def update_email(
    email_update: EmailUpdate,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Update user email address.
    
    Updates the user's email address after verifying the current password.
    Requires email verification for the new address.
    """
    try:
        auth_manager = get_auth_manager()
        db_manager = get_database_manager()
        
        # Verify current password
        if not auth_manager.verify_password(
            current_user["id"],
            email_update.password
        ):
            raise AuthorizationException("Password is incorrect")
        
        # Check if email is already taken
        existing_user = db_manager.get_user_by_email(email_update.new_email)
        if existing_user:
            raise ConflictException("Email address is already in use")
        
        # Update email (mark as unverified)
        success = db_manager.update_user_email(
            user_id=current_user["id"],
            new_email=email_update.new_email
        )
        
        if not success:
            raise DatabaseException("Failed to update email")
        
        # Send verification email
        auth_manager.send_verification_email(
            user_id=current_user["id"],
            email=email_update.new_email
        )
        
        logger.info(f"Email updated for user: {current_user['username']}")
        
        return {
            "success": True,
            "message": "Email updated successfully. Please verify your new email address.",
            "requires_verification": True
        }
        
    except (AuthorizationException, ConflictException, DatabaseException):
        raise
    except Exception as e:
        logger.error(f"Error updating email: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to update email"
        )


@router.get("/security", response_model=AccountSecurity)
async def get_account_security(
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get account security information.
    
    Returns security information including active sessions, recent logins,
    and security recommendations.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Get security information
        security_info = auth_manager.get_account_security(current_user["id"])
        
        return security_info
        
    except Exception as e:
        logger.error(f"Error getting account security: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve account security information"
        )


@router.get("/stats", response_model=UserStats)
async def get_user_stats(
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get user statistics.
    
    Returns user activity statistics including conversation counts,
    voice usage, and engagement metrics.
    """
    try:
        db_manager = get_database_manager()
        
        # Get user statistics
        stats = db_manager.get_user_stats(current_user["id"])
        
        return stats
        
    except Exception as e:
        logger.error(f"Error getting user stats: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve user statistics"
        )


@router.get("/export")
async def export_user_data(
    format: str = Query("json", description="Export format (json, csv)"),
    current_user: Dict[str, Any] = Depends(get_verified_user)
):
    """
    Export user data.
    
    Exports all user data in the specified format for data portability.
    """
    try:
        db_manager = get_database_manager()
        
        # Get all user data
        user_data = db_manager.export_user_data(current_user["id"])
        
        if format.lower() == "json":
            return {
                "success": True,
                "data": user_data,
                "format": "json",
                "exported_at": datetime.utcnow().isoformat()
            }
        elif format.lower() == "csv":
            # TODO: Implement CSV export
            raise HTTPException(
                status_code=501,
                detail="CSV export not yet implemented"
            )
        else:
            raise ValidationException("Unsupported export format")
        
    except ValidationException:
        raise
    except Exception as e:
        logger.error(f"Error exporting user data: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to export user data"
        )


@router.delete("/account")
async def delete_account(
    password: str = Body(..., embed=True),
    current_user: Dict[str, Any] = Depends(get_verified_user)
):
    """
    Delete user account.
    
    Permanently deletes the user account and all associated data.
    This action cannot be undone.
    """
    try:
        auth_manager = get_auth_manager()
        db_manager = get_database_manager()
        
        # Verify password
        if not auth_manager.verify_password(current_user["id"], password):
            raise AuthorizationException("Password is incorrect")
        
        # Delete user account
        success = db_manager.delete_user_account(current_user["id"])
        
        if not success:
            raise DatabaseException("Failed to delete account")
        
        logger.info(f"Account deleted for user: {current_user['username']}")
        
        return {
            "success": True,
            "message": "Account deleted successfully"
        }
        
    except (AuthorizationException, DatabaseException):
        raise
    except Exception as e:
        logger.error(f"Error deleting account: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to delete account"
        )


@router.get("/search")
async def search_users(
    q: str = Query(..., min_length=1, max_length=100, description="Search query"),
    limit: int = Query(10, ge=1, le=100, description="Results limit"),
    offset: int = Query(0, ge=0, description="Results offset"),
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Search for users.
    
    Searches for users based on username, full name, or bio content.
    Respects user privacy settings.
    """
    try:
        db_manager = get_database_manager()
        
        # Search users
        search_results = db_manager.search_users(
            query=q,
            limit=limit,
            offset=offset,
            requesting_user_id=current_user["id"]
        )
        
        return {
            "success": True,
            "results": search_results,
            "query": q,
            "limit": limit,
            "offset": offset
        }
        
    except Exception as e:
        logger.error(f"Error searching users: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to search users"
        )


@router.get("/{user_id}/profile")
async def get_public_profile(
    user_id: str,
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Get public profile of another user.
    
    Returns the public profile information of the specified user,
    respecting their privacy settings.
    """
    try:
        db_manager = get_database_manager()
        
        # Get public profile
        profile = db_manager.get_public_profile(
            user_id=user_id,
            requesting_user_id=current_user["id"]
        )
        
        if not profile:
            raise NotFoundException("User not found or profile not public")
        
        return {
            "success": True,
            "profile": profile
        }
        
    except NotFoundException:
        raise
    except Exception as e:
        logger.error(f"Error getting public profile: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve public profile"
        )


@router.post("/deactivate")
async def deactivate_account(
    password: str = Body(..., embed=True),
    current_user: Dict[str, Any] = Depends(get_current_active_user)
):
    """
    Deactivate user account.
    
    Temporarily deactivates the user account. The account can be
    reactivated by logging in again.
    """
    try:
        auth_manager = get_auth_manager()
        db_manager = get_database_manager()
        
        # Verify password
        if not auth_manager.verify_password(current_user["id"], password):
            raise AuthorizationException("Password is incorrect")
        
        # Deactivate account
        success = db_manager.deactivate_user_account(current_user["id"])
        
        if not success:
            raise DatabaseException("Failed to deactivate account")
        
        logger.info(f"Account deactivated for user: {current_user['username']}")
        
        return {
            "success": True,
            "message": "Account deactivated successfully"
        }
        
    except (AuthorizationException, DatabaseException):
        raise
    except Exception as e:
        logger.error(f"Error deactivating account: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to deactivate account"
        )


@router.post("/reactivate")
async def reactivate_account(
    password: str = Body(..., embed=True),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Reactivate user account.
    
    Reactivates a previously deactivated user account.
    """
    try:
        auth_manager = get_auth_manager()
        db_manager = get_database_manager()
        
        # Verify password
        if not auth_manager.verify_password(current_user["id"], password):
            raise AuthorizationException("Password is incorrect")
        
        # Reactivate account
        success = db_manager.reactivate_user_account(current_user["id"])
        
        if not success:
            raise DatabaseException("Failed to reactivate account")
        
        logger.info(f"Account reactivated for user: {current_user['username']}")
        
        return {
            "success": True,
            "message": "Account reactivated successfully"
        }
        
    except (AuthorizationException, DatabaseException):
        raise
    except Exception as e:
        logger.error(f"Error reactivating account: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to reactivate account"
        )