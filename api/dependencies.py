"""
Dependencies for the Romantic Companion AI API.

This module provides dependency injection functions for FastAPI endpoints.
"""

from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Dict, Any, Optional
import logging
from datetime import datetime

from ..auth.authentication import get_auth_manager, AuthenticationError
from ..database.connection import get_database_manager

logger = logging.getLogger(__name__)
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> Dict[str, Any]:
    """
    Get the current authenticated user.
    
    This dependency validates the JWT token and returns the user information.
    
    Args:
        credentials: HTTP bearer token credentials
        
    Returns:
        Dict containing user information
        
    Raises:
        HTTPException: If token is invalid or user not found
    """
    try:
        auth_manager = get_auth_manager()
        
        # Verify token
        auth_token = auth_manager.token_manager.verify_token(credentials.credentials)
        
        if not auth_token or not auth_token.is_active:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired token"
            )
        
        # Get user information
        db_manager = get_database_manager()
        user_data = db_manager.get_user_by_id(auth_token.user_id)
        
        if not user_data:
            raise HTTPException(
                status_code=401,
                detail="User not found"
            )
        
        # Check if user is active
        if not user_data.is_active:
            raise HTTPException(
                status_code=401,
                detail="User account is inactive"
            )
        
        # Return user information
        return {
            "id": user_data.id,
            "username": user_data.username,
            "email": user_data.email,
            "full_name": user_data.full_name,
            "is_verified": user_data.is_verified,
            "is_active": user_data.is_active,
            "created_at": user_data.created_at,
            "last_login": user_data.last_login
        }
        
    except AuthenticationError as e:
        logger.warning(f"Authentication failed: {e}")
        raise HTTPException(
            status_code=401,
            detail="Authentication failed"
        )
    except Exception as e:
        logger.error(f"Error getting current user: {e}")
        raise HTTPException(
            status_code=500,
            detail="Internal server error"
        )


async def get_current_active_user(
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> Dict[str, Any]:
    """
    Get the current active user.
    
    This dependency ensures the user is both authenticated and active.
    
    Args:
        current_user: Current user information
        
    Returns:
        Dict containing active user information
        
    Raises:
        HTTPException: If user is not active
    """
    if not current_user.get("is_active", False):
        raise HTTPException(
            status_code=401,
            detail="User account is inactive"
        )
    
    return current_user


async def get_verified_user(
    current_user: Dict[str, Any] = Depends(get_current_active_user)
) -> Dict[str, Any]:
    """
    Get the current verified user.
    
    This dependency ensures the user is authenticated, active, and verified.
    
    Args:
        current_user: Current user information
        
    Returns:
        Dict containing verified user information
        
    Raises:
        HTTPException: If user is not verified
    """
    if not current_user.get("is_verified", False):
        raise HTTPException(
            status_code=403,
            detail="Email verification required"
        )
    
    return current_user


async def get_optional_user(
    request: Request,
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
) -> Optional[Dict[str, Any]]:
    """
    Get the current user if authenticated, otherwise return None.
    
    This dependency allows endpoints to work with both authenticated and anonymous users.
    
    Args:
        request: HTTP request object
        credentials: Optional HTTP bearer token credentials
        
    Returns:
        Dict containing user information or None
    """
    if not credentials:
        return None
    
    try:
        return await get_current_user(credentials)
    except HTTPException:
        return None


def get_device_info(request: Request) -> Dict[str, Any]:
    """
    Extract device information from request.
    
    This dependency extracts device and client information from the HTTP request.
    
    Args:
        request: HTTP request object
        
    Returns:
        Dict containing device information
    """
    return {
        "ip_address": request.client.host if request.client else "unknown",
        "user_agent": request.headers.get("user-agent", "unknown"),
        "platform": request.headers.get("x-platform", "web"),
        "device_type": request.headers.get("x-device-type", "unknown"),
        "device_name": request.headers.get("x-device-name", "unknown"),
        "app_version": request.headers.get("x-app-version", "unknown"),
        "timestamp": datetime.utcnow().isoformat()
    }


async def get_user_permissions(
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> Dict[str, bool]:
    """
    Get user permissions and capabilities.
    
    This dependency returns the user's permissions and feature access.
    
    Args:
        current_user: Current user information
        
    Returns:
        Dict containing user permissions
    """
    try:
        # Basic permissions for all users
        permissions = {
            "can_send_messages": True,
            "can_upload_voice": True,
            "can_upload_images": True,
            "can_create_conversations": True,
            "can_view_analytics": True,
            "can_use_romantic_features": True,
            "can_customize_preferences": True,
            "can_export_data": True
        }
        
        # Verified user permissions
        if current_user.get("is_verified", False):
            permissions.update({
                "can_use_advanced_features": True,
                "can_access_premium_content": True,
                "can_create_virtual_dates": True,
                "can_use_voice_synthesis": True
            })
        
        # Premium permissions (if user has premium subscription)
        # This would be extended based on subscription status
        
        return permissions
        
    except Exception as e:
        logger.error(f"Error getting user permissions: {e}")
        return {}


async def get_user_context(
    current_user: Dict[str, Any] = Depends(get_current_user),
    device_info: Dict[str, Any] = Depends(get_device_info),
    permissions: Dict[str, bool] = Depends(get_user_permissions)
) -> Dict[str, Any]:
    """
    Get complete user context for requests.
    
    This dependency combines user information, device info, and permissions.
    
    Args:
        current_user: Current user information
        device_info: Device information
        permissions: User permissions
        
    Returns:
        Dict containing complete user context
    """
    return {
        "user": current_user,
        "device": device_info,
        "permissions": permissions,
        "request_timestamp": datetime.utcnow().isoformat()
    }


async def require_permission(permission: str):
    """
    Dependency factory for requiring specific permissions.
    
    This creates a dependency that checks for a specific permission.
    
    Args:
        permission: Required permission name
        
    Returns:
        Dependency function
    """
    async def permission_checker(
        permissions: Dict[str, bool] = Depends(get_user_permissions)
    ) -> bool:
        if not permissions.get(permission, False):
            raise HTTPException(
                status_code=403,
                detail=f"Permission required: {permission}"
            )
        return True
    
    return permission_checker


async def get_rate_limit_info(request: Request) -> Dict[str, Any]:
    """
    Get rate limiting information for the request.
    
    This dependency provides rate limiting context for endpoints.
    
    Args:
        request: HTTP request object
        
    Returns:
        Dict containing rate limit information
    """
    return {
        "client_ip": request.client.host if request.client else "unknown",
        "endpoint": request.url.path,
        "method": request.method,
        "timestamp": datetime.utcnow().isoformat()
    }


async def get_analytics_context(
    current_user: Optional[Dict[str, Any]] = Depends(get_optional_user),
    device_info: Dict[str, Any] = Depends(get_device_info),
    request: Request = None
) -> Dict[str, Any]:
    """
    Get analytics context for request tracking.
    
    This dependency provides context for analytics and monitoring.
    
    Args:
        current_user: Current user information (optional)
        device_info: Device information
        request: HTTP request object
        
    Returns:
        Dict containing analytics context
    """
    return {
        "user_id": current_user.get("id") if current_user else None,
        "session_id": request.headers.get("x-session-id") if request else None,
        "device_info": device_info,
        "endpoint": request.url.path if request else None,
        "method": request.method if request else None,
        "timestamp": datetime.utcnow().isoformat()
    }


class AdminRequired:
    """Dependency class for admin-only endpoints."""
    
    async def __call__(
        self,
        current_user: Dict[str, Any] = Depends(get_current_user)
    ) -> Dict[str, Any]:
        """
        Check if current user is an admin.
        
        Args:
            current_user: Current user information
            
        Returns:
            Dict containing admin user information
            
        Raises:
            HTTPException: If user is not an admin
        """
        if not current_user.get("is_admin", False):
            raise HTTPException(
                status_code=403,
                detail="Admin access required"
            )
        
        return current_user


admin_required = AdminRequired()


class VerifiedRequired:
    """Dependency class for verified-only endpoints."""
    
    async def __call__(
        self,
        current_user: Dict[str, Any] = Depends(get_current_user)
    ) -> Dict[str, Any]:
        """
        Check if current user is verified.
        
        Args:
            current_user: Current user information
            
        Returns:
            Dict containing verified user information
            
        Raises:
            HTTPException: If user is not verified
        """
        if not current_user.get("is_verified", False):
            raise HTTPException(
                status_code=403,
                detail="Email verification required"
            )
        
        return current_user


verified_required = VerifiedRequired()