"""
Authentication API routes for the Romantic Companion AI.

This module provides endpoints for user authentication, registration,
password reset, and email verification.
"""

from fastapi import APIRouter, HTTPException, Depends, Request, Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, Any
import logging
from datetime import datetime

from ...auth.authentication import get_auth_manager, AuthResult, AuthenticationError
from ..models.auth import (
    UserRegistration, UserLogin, AuthResponse, TokenRefresh,
    PasswordReset, PasswordChange, EmailVerification
)
from ..dependencies import get_current_user, get_device_info
from ..exceptions import AuthenticationException, ValidationException

logger = logging.getLogger(__name__)

router = APIRouter()
security = HTTPBearer()


@router.post("/register", response_model=AuthResponse)
async def register_user(
    user_data: UserRegistration,
    request: Request,
    device_info: Dict[str, Any] = Depends(get_device_info)
):
    """
    Register a new user.
    
    Creates a new user account with the provided credentials.
    Returns authentication tokens upon successful registration.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Extract device information
        device_info.update({
            "ip_address": request.client.host,
            "user_agent": request.headers.get("user-agent", ""),
            "registration_time": datetime.utcnow().isoformat()
        })
        
        # Register user
        result = await auth_manager.register_user(
            username=user_data.username,
            email=user_data.email,
            password=user_data.password,
            full_name=user_data.full_name,
            device_info=device_info
        )
        
        if not result.success:
            raise ValidationException(result.error_message)
        
        logger.info(f"User registered successfully: {user_data.username}")
        
        response_data = {
            "success": True,
            "message": "User registered successfully",
            "user_id": result.user_id,
            "user_profile": result.user_profile,
            "requires_verification": result.requires_verification
        }
        
        # Add tokens if available
        if result.access_token:
            response_data["access_token"] = result.access_token
            response_data["refresh_token"] = result.refresh_token
            response_data["token_type"] = "bearer"
        
        return AuthResponse(**response_data)
        
    except ValidationException:
        raise
    except Exception as e:
        logger.error(f"Registration failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Registration failed. Please try again."
        )


@router.post("/login", response_model=AuthResponse)
async def login_user(
    user_credentials: UserLogin,
    request: Request,
    response: Response,
    device_info: Dict[str, Any] = Depends(get_device_info)
):
    """
    Authenticate user login.
    
    Validates user credentials and returns authentication tokens.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Extract device information
        device_info.update({
            "ip_address": request.client.host,
            "user_agent": request.headers.get("user-agent", ""),
            "login_time": datetime.utcnow().isoformat()
        })
        
        # Authenticate user
        result = await auth_manager.login_user(
            username_or_email=user_credentials.username_or_email,
            password=user_credentials.password,
            device_info=device_info
        )
        
        if not result.success:
            if result.requires_verification:
                raise HTTPException(
                    status_code=403,
                    detail="Email verification required"
                )
            else:
                raise AuthenticationException(result.error_message)
        
        logger.info(f"User logged in successfully: {user_credentials.username_or_email}")
        
        # Set secure cookies if configured
        if user_credentials.remember_me:
            response.set_cookie(
                key="refresh_token",
                value=result.refresh_token,
                max_age=30 * 24 * 3600,  # 30 days
                httponly=True,
                secure=True,
                samesite="strict"
            )
        
        return AuthResponse(
            success=True,
            message="Login successful",
            user_id=result.user_id,
            access_token=result.access_token,
            refresh_token=result.refresh_token,
            token_type="bearer",
            user_profile=result.user_profile
        )
        
    except (AuthenticationException, HTTPException):
        raise
    except Exception as e:
        logger.error(f"Login failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Login failed. Please try again."
        )


@router.post("/logout")
async def logout_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Logout user and invalidate tokens.
    
    Revokes the current access token and clears user session.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Logout user
        await auth_manager.logout_user(credentials.credentials)
        
        logger.info(f"User logged out successfully: {current_user['username']}")
        
        return {
            "success": True,
            "message": "Logout successful"
        }
        
    except Exception as e:
        logger.error(f"Logout failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Logout failed. Please try again."
        )


@router.post("/refresh", response_model=TokenRefresh)
async def refresh_tokens(
    token_data: TokenRefresh,
    request: Request
):
    """
    Refresh access token using refresh token.
    
    Returns new access and refresh tokens.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Refresh tokens
        new_access_token, new_refresh_token = auth_manager.token_manager.refresh_access_token(
            token_data.refresh_token
        )
        
        logger.info("Tokens refreshed successfully")
        
        return TokenRefresh(
            access_token=new_access_token.token,
            refresh_token=new_refresh_token.token,
            token_type="bearer"
        )
        
    except Exception as e:
        logger.error(f"Token refresh failed: {e}")
        raise HTTPException(
            status_code=401,
            detail="Token refresh failed. Please login again."
        )


@router.post("/verify-email")
async def verify_email(
    verification_data: EmailVerification
):
    """
    Verify user email address.
    
    Validates email verification token and marks email as verified.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Verify email
        result = await auth_manager.verify_email(verification_data.token)
        
        if not result.success:
            raise ValidationException(result.error_message)
        
        logger.info(f"Email verified successfully for user: {result.user_id}")
        
        return {
            "success": True,
            "message": "Email verified successfully",
            "user_profile": result.user_profile
        }
        
    except ValidationException:
        raise
    except Exception as e:
        logger.error(f"Email verification failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Email verification failed. Please try again."
        )


@router.post("/reset-password")
async def reset_password(
    reset_data: PasswordReset
):
    """
    Initiate password reset.
    
    Sends password reset email to the user.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Initiate password reset
        result = await auth_manager.reset_password(reset_data.email)
        
        logger.info(f"Password reset initiated for: {reset_data.email}")
        
        return {
            "success": True,
            "message": "Password reset email sent if account exists"
        }
        
    except Exception as e:
        logger.error(f"Password reset failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Password reset failed. Please try again."
        )


@router.post("/change-password")
async def change_password(
    password_data: PasswordChange
):
    """
    Change password using reset token.
    
    Updates user password with the provided reset token.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Change password
        result = await auth_manager.change_password(
            token=password_data.token,
            new_password=password_data.new_password
        )
        
        if not result.success:
            raise ValidationException(result.error_message)
        
        logger.info(f"Password changed successfully for user: {result.user_id}")
        
        return {
            "success": True,
            "message": "Password changed successfully"
        }
        
    except ValidationException:
        raise
    except Exception as e:
        logger.error(f"Password change failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Password change failed. Please try again."
        )


@router.get("/me")
async def get_current_user_info(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Get current user information.
    
    Returns the authenticated user's profile information.
    """
    return {
        "success": True,
        "user_profile": current_user
    }


@router.get("/sessions")
async def get_user_sessions(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Get user's active sessions.
    
    Returns list of active sessions for the current user.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Get user sessions
        sessions = auth_manager.session_manager.get_user_sessions(current_user["id"])
        
        return {
            "success": True,
            "sessions": sessions
        }
        
    except Exception as e:
        logger.error(f"Get sessions failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve sessions"
        )


@router.delete("/sessions/{session_id}")
async def revoke_session(
    session_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Revoke a specific session.
    
    Terminates the specified session for the current user.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Revoke session
        auth_manager.session_manager.destroy_session(session_id)
        
        logger.info(f"Session revoked: {session_id}")
        
        return {
            "success": True,
            "message": "Session revoked successfully"
        }
        
    except Exception as e:
        logger.error(f"Session revocation failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to revoke session"
        )


@router.delete("/sessions")
async def revoke_all_sessions(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """
    Revoke all user sessions.
    
    Terminates all active sessions for the current user.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Revoke all sessions
        auth_manager.session_manager.destroy_all_user_sessions(current_user["id"])
        auth_manager.token_manager.revoke_all_user_tokens(current_user["id"])
        
        logger.info(f"All sessions revoked for user: {current_user['username']}")
        
        return {
            "success": True,
            "message": "All sessions revoked successfully"
        }
        
    except Exception as e:
        logger.error(f"Session revocation failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to revoke sessions"
        )


@router.get("/validate")
async def validate_token(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """
    Validate authentication token.
    
    Checks if the provided token is valid and returns token information.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Validate token
        auth_token = auth_manager.token_manager.verify_token(credentials.credentials)
        
        return {
            "success": True,
            "valid": True,
            "token_type": auth_token.token_type.value,
            "user_id": auth_token.user_id,
            "expires_at": auth_token.expires_at.isoformat(),
            "scopes": auth_token.scopes
        }
        
    except Exception as e:
        logger.error(f"Token validation failed: {e}")
        return {
            "success": False,
            "valid": False,
            "error": "Invalid token"
        }


# Add health check endpoint for auth service
@router.get("/health")
async def auth_health_check():
    """
    Authentication service health check.
    
    Returns the health status of the authentication service.
    """
    try:
        auth_manager = get_auth_manager()
        
        # Basic health check
        return {
            "service": "authentication",
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat(),
            "version": "1.0.0"
        }
        
    except Exception as e:
        logger.error(f"Auth health check failed: {e}")
        raise HTTPException(
            status_code=503,
            detail="Authentication service unhealthy"
        )