"""
Authentication system for the Romantic Companion AI.

This module provides comprehensive authentication including JWT tokens,
password hashing, user registration, login, and session management.
"""

import os
import secrets
import hashlib
import hmac
import logging
from datetime import datetime, timedelta
from typing import Optional, Dict, Any, List, Tuple
from dataclasses import dataclass
from enum import Enum
import jwt
from passlib.context import CryptContext
from passlib.hash import bcrypt
import redis
import json
import re
from functools import wraps
import asyncio
from contextlib import asynccontextmanager

from ..database.connection import get_database_manager, get_redis_client
from ..database.models import (
    UserProfile, UserPreferences, RelationshipAffinity, 
    SessionToken, UserAuditLog
)

# Configure logging
logger = logging.getLogger(__name__)

# Password hashing configuration
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT configuration
JWT_SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = int(os.getenv("JWT_EXPIRATION_HOURS", "24"))
JWT_REFRESH_EXPIRATION_DAYS = int(os.getenv("JWT_REFRESH_EXPIRATION_DAYS", "30"))


class TokenType(Enum):
    """Token types for authentication."""
    ACCESS = "access"
    REFRESH = "refresh"
    RESET_PASSWORD = "reset_password"
    VERIFY_EMAIL = "verify_email"
    API_KEY = "api_key"


class AuthenticationError(Exception):
    """Base authentication error."""
    pass


class InvalidCredentialsError(AuthenticationError):
    """Invalid credentials error."""
    pass


class TokenExpiredError(AuthenticationError):
    """Token expired error."""
    pass


class TokenInvalidError(AuthenticationError):
    """Token invalid error."""
    pass


class AccountLockedError(AuthenticationError):
    """Account locked error."""
    pass


class EmailNotVerifiedError(AuthenticationError):
    """Email not verified error."""
    pass


@dataclass
class AuthToken:
    """Authentication token data."""
    token: str
    token_type: TokenType
    user_id: str
    expires_at: datetime
    scopes: List[str]
    device_info: Dict[str, Any]


@dataclass
class AuthResult:
    """Authentication result."""
    success: bool
    user_id: Optional[str] = None
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None
    user_profile: Optional[Dict[str, Any]] = None
    error_message: Optional[str] = None
    requires_verification: bool = False


@dataclass
class PasswordValidationResult:
    """Password validation result."""
    is_valid: bool
    errors: List[str]
    strength_score: int  # 0-100


class PasswordValidator:
    """Password strength validation."""
    
    def __init__(self):
        self.min_length = int(os.getenv("SECURITY_PASSWORD_MIN_LENGTH", "8"))
        self.require_uppercase = os.getenv("SECURITY_PASSWORD_REQUIRE_UPPERCASE", "true").lower() == "true"
        self.require_lowercase = os.getenv("SECURITY_PASSWORD_REQUIRE_LOWERCASE", "true").lower() == "true"
        self.require_numbers = os.getenv("SECURITY_PASSWORD_REQUIRE_NUMBERS", "true").lower() == "true"
        self.require_symbols = os.getenv("SECURITY_PASSWORD_REQUIRE_SYMBOLS", "true").lower() == "true"
        
        # Common weak passwords
        self.weak_passwords = {
            "password", "123456", "password123", "admin", "qwerty",
            "letmein", "welcome", "monkey", "dragon", "password1"
        }
    
    def validate_password(self, password: str, username: str = None) -> PasswordValidationResult:
        """Validate password strength."""
        errors = []
        strength_score = 0
        
        # Length check
        if len(password) < self.min_length:
            errors.append(f"Password must be at least {self.min_length} characters long")
        else:
            strength_score += min(20, len(password) * 2)
        
        # Character requirements
        if self.require_uppercase and not re.search(r'[A-Z]', password):
            errors.append("Password must contain at least one uppercase letter")
        elif re.search(r'[A-Z]', password):
            strength_score += 15
        
        if self.require_lowercase and not re.search(r'[a-z]', password):
            errors.append("Password must contain at least one lowercase letter")
        elif re.search(r'[a-z]', password):
            strength_score += 15
        
        if self.require_numbers and not re.search(r'\d', password):
            errors.append("Password must contain at least one number")
        elif re.search(r'\d', password):
            strength_score += 15
        
        if self.require_symbols and not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            errors.append("Password must contain at least one special character")
        elif re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            strength_score += 15
        
        # Check for common weak passwords
        if password.lower() in self.weak_passwords:
            errors.append("Password is too common")
            strength_score -= 30
        
        # Check for username in password
        if username and username.lower() in password.lower():
            errors.append("Password cannot contain username")
            strength_score -= 20
        
        # Check for repeated characters
        if re.search(r'(.)\1{2,}', password):
            errors.append("Password contains too many repeated characters")
            strength_score -= 10
        
        # Check for sequential characters
        if self._has_sequential_chars(password):
            errors.append("Password contains sequential characters")
            strength_score -= 10
        
        # Bonus for length
        if len(password) >= 12:
            strength_score += 10
        if len(password) >= 16:
            strength_score += 10
        
        # Bonus for character variety
        unique_chars = len(set(password))
        if unique_chars >= len(password) * 0.8:
            strength_score += 10
        
        strength_score = max(0, min(100, strength_score))
        
        return PasswordValidationResult(
            is_valid=len(errors) == 0,
            errors=errors,
            strength_score=strength_score
        )
    
    def _has_sequential_chars(self, password: str) -> bool:
        """Check for sequential characters in password."""
        sequential_patterns = [
            "abcdefghijklmnopqrstuvwxyz",
            "0123456789",
            "qwertyuiop",
            "asdfghjkl",
            "zxcvbnm"
        ]
        
        password_lower = password.lower()
        
        for pattern in sequential_patterns:
            for i in range(len(pattern) - 2):
                if pattern[i:i+3] in password_lower:
                    return True
        
        return False


class TokenManager:
    """JWT token management."""
    
    def __init__(self):
        self.secret_key = JWT_SECRET_KEY
        self.algorithm = JWT_ALGORITHM
        self.redis_client = get_redis_client()
        
    def create_access_token(self, user_id: str, scopes: List[str] = None, 
                          device_info: Dict[str, Any] = None) -> AuthToken:
        """Create access token."""
        expires_at = datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
        
        payload = {
            "user_id": user_id,
            "token_type": TokenType.ACCESS.value,
            "scopes": scopes or ["read", "write"],
            "exp": expires_at.timestamp(),
            "iat": datetime.utcnow().timestamp(),
            "jti": secrets.token_hex(16)  # JWT ID for token revocation
        }
        
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        
        return AuthToken(
            token=token,
            token_type=TokenType.ACCESS,
            user_id=user_id,
            expires_at=expires_at,
            scopes=scopes or ["read", "write"],
            device_info=device_info or {}
        )
    
    def create_refresh_token(self, user_id: str, device_info: Dict[str, Any] = None) -> AuthToken:
        """Create refresh token."""
        expires_at = datetime.utcnow() + timedelta(days=JWT_REFRESH_EXPIRATION_DAYS)
        
        payload = {
            "user_id": user_id,
            "token_type": TokenType.REFRESH.value,
            "exp": expires_at.timestamp(),
            "iat": datetime.utcnow().timestamp(),
            "jti": secrets.token_hex(16)
        }
        
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        
        return AuthToken(
            token=token,
            token_type=TokenType.REFRESH,
            user_id=user_id,
            expires_at=expires_at,
            scopes=["refresh"],
            device_info=device_info or {}
        )
    
    def create_reset_password_token(self, user_id: str) -> AuthToken:
        """Create password reset token."""
        expires_at = datetime.utcnow() + timedelta(hours=1)  # Short expiration
        
        payload = {
            "user_id": user_id,
            "token_type": TokenType.RESET_PASSWORD.value,
            "exp": expires_at.timestamp(),
            "iat": datetime.utcnow().timestamp(),
            "jti": secrets.token_hex(16)
        }
        
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        
        return AuthToken(
            token=token,
            token_type=TokenType.RESET_PASSWORD,
            user_id=user_id,
            expires_at=expires_at,
            scopes=["reset_password"],
            device_info={}
        )
    
    def create_email_verification_token(self, user_id: str) -> AuthToken:
        """Create email verification token."""
        expires_at = datetime.utcnow() + timedelta(hours=24)
        
        payload = {
            "user_id": user_id,
            "token_type": TokenType.VERIFY_EMAIL.value,
            "exp": expires_at.timestamp(),
            "iat": datetime.utcnow().timestamp(),
            "jti": secrets.token_hex(16)
        }
        
        token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
        
        return AuthToken(
            token=token,
            token_type=TokenType.VERIFY_EMAIL,
            user_id=user_id,
            expires_at=expires_at,
            scopes=["verify_email"],
            device_info={}
        )
    
    def verify_token(self, token: str) -> AuthToken:
        """Verify and decode token."""
        try:
            # Check if token is blacklisted
            if self._is_token_blacklisted(token):
                raise TokenInvalidError("Token has been revoked")
            
            # Decode token
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            
            # Verify token hasn't expired
            if datetime.utcnow().timestamp() > payload["exp"]:
                raise TokenExpiredError("Token has expired")
            
            return AuthToken(
                token=token,
                token_type=TokenType(payload["token_type"]),
                user_id=payload["user_id"],
                expires_at=datetime.fromtimestamp(payload["exp"]),
                scopes=payload.get("scopes", []),
                device_info={}
            )
            
        except jwt.ExpiredSignatureError:
            raise TokenExpiredError("Token has expired")
        except jwt.InvalidTokenError:
            raise TokenInvalidError("Invalid token")
    
    def refresh_access_token(self, refresh_token: str) -> Tuple[AuthToken, AuthToken]:
        """Refresh access token using refresh token."""
        try:
            # Verify refresh token
            auth_token = self.verify_token(refresh_token)
            
            if auth_token.token_type != TokenType.REFRESH:
                raise TokenInvalidError("Invalid token type for refresh")
            
            # Create new access token
            new_access_token = self.create_access_token(auth_token.user_id)
            
            # Create new refresh token
            new_refresh_token = self.create_refresh_token(auth_token.user_id)
            
            # Blacklist old refresh token
            self._blacklist_token(refresh_token)
            
            return new_access_token, new_refresh_token
            
        except (TokenExpiredError, TokenInvalidError):
            raise TokenInvalidError("Invalid or expired refresh token")
    
    def revoke_token(self, token: str):
        """Revoke a token."""
        self._blacklist_token(token)
    
    def revoke_all_user_tokens(self, user_id: str):
        """Revoke all tokens for a user."""
        # Add user to global revocation list
        self.redis_client.sadd(f"revoked_users:{user_id}", datetime.utcnow().timestamp())
        
        # Set expiration for the revocation entry
        self.redis_client.expire(f"revoked_users:{user_id}", 
                               JWT_REFRESH_EXPIRATION_DAYS * 24 * 3600)
    
    def _blacklist_token(self, token: str):
        """Add token to blacklist."""
        try:
            # Extract token ID
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm], 
                               options={"verify_exp": False})
            jti = payload.get("jti")
            exp = payload.get("exp")
            
            if jti:
                # Store in Redis with expiration
                expiration_time = int(exp - datetime.utcnow().timestamp())
                if expiration_time > 0:
                    self.redis_client.setex(f"blacklisted_token:{jti}", 
                                          expiration_time, "revoked")
        except Exception as e:
            logger.error(f"Failed to blacklist token: {e}")
    
    def _is_token_blacklisted(self, token: str) -> bool:
        """Check if token is blacklisted."""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm], 
                               options={"verify_exp": False})
            jti = payload.get("jti")
            user_id = payload.get("user_id")
            
            # Check token-specific blacklist
            if jti and self.redis_client.exists(f"blacklisted_token:{jti}"):
                return True
            
            # Check user-wide revocation
            if user_id and self.redis_client.exists(f"revoked_users:{user_id}"):
                return True
            
            return False
            
        except Exception:
            return True  # Assume blacklisted if we can't verify


class SessionManager:
    """User session management."""
    
    def __init__(self):
        self.redis_client = get_redis_client()
        self.db_manager = get_database_manager()
        self.max_sessions_per_user = int(os.getenv("MAX_SESSIONS_PER_USER", "5"))
        self.session_timeout = int(os.getenv("SESSION_TIMEOUT_MINUTES", "30"))
    
    def create_session(self, user_id: str, device_info: Dict[str, Any] = None) -> str:
        """Create a new user session."""
        session_id = secrets.token_hex(32)
        
        session_data = {
            "user_id": user_id,
            "session_id": session_id,
            "created_at": datetime.utcnow().isoformat(),
            "last_activity": datetime.utcnow().isoformat(),
            "device_info": device_info or {},
            "is_active": True
        }
        
        # Store session in Redis
        self.redis_client.setex(
            f"session:{session_id}",
            self.session_timeout * 60,
            json.dumps(session_data)
        )
        
        # Store session in database
        try:
            with self.db_manager.get_session() as db_session:
                db_token = SessionToken(
                    user_id=user_id,
                    token=session_id,
                    token_type="session",
                    expires_at=datetime.utcnow() + timedelta(minutes=self.session_timeout),
                    device_info=device_info or {}
                )
                db_session.add(db_token)
                db_session.commit()
        except Exception as e:
            logger.error(f"Failed to store session in database: {e}")
        
        # Cleanup old sessions
        self._cleanup_old_sessions(user_id)
        
        return session_id
    
    def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        """Get session data."""
        try:
            session_data = self.redis_client.get(f"session:{session_id}")
            if session_data:
                return json.loads(session_data)
        except Exception as e:
            logger.error(f"Failed to get session: {e}")
        
        return None
    
    def update_session_activity(self, session_id: str):
        """Update session last activity."""
        try:
            session_data = self.get_session(session_id)
            if session_data:
                session_data["last_activity"] = datetime.utcnow().isoformat()
                self.redis_client.setex(
                    f"session:{session_id}",
                    self.session_timeout * 60,
                    json.dumps(session_data)
                )
        except Exception as e:
            logger.error(f"Failed to update session activity: {e}")
    
    def destroy_session(self, session_id: str):
        """Destroy a session."""
        try:
            # Remove from Redis
            self.redis_client.delete(f"session:{session_id}")
            
            # Mark as revoked in database
            with self.db_manager.get_session() as db_session:
                db_token = db_session.query(SessionToken).filter(
                    SessionToken.token == session_id
                ).first()
                if db_token:
                    db_token.is_revoked = True
                    db_session.commit()
        except Exception as e:
            logger.error(f"Failed to destroy session: {e}")
    
    def destroy_all_user_sessions(self, user_id: str):
        """Destroy all sessions for a user."""
        try:
            # Get all user sessions from database
            with self.db_manager.get_session() as db_session:
                user_sessions = db_session.query(SessionToken).filter(
                    SessionToken.user_id == user_id,
                    SessionToken.token_type == "session",
                    SessionToken.is_revoked == False
                ).all()
                
                for session in user_sessions:
                    # Remove from Redis
                    self.redis_client.delete(f"session:{session.token}")
                    
                    # Mark as revoked
                    session.is_revoked = True
                
                db_session.commit()
        except Exception as e:
            logger.error(f"Failed to destroy user sessions: {e}")
    
    def _cleanup_old_sessions(self, user_id: str):
        """Cleanup old sessions for a user."""
        try:
            with self.db_manager.get_session() as db_session:
                # Get active sessions for user
                active_sessions = db_session.query(SessionToken).filter(
                    SessionToken.user_id == user_id,
                    SessionToken.token_type == "session",
                    SessionToken.is_revoked == False
                ).order_by(SessionToken.created_at.desc()).all()
                
                # If too many sessions, revoke oldest ones
                if len(active_sessions) > self.max_sessions_per_user:
                    sessions_to_revoke = active_sessions[self.max_sessions_per_user:]
                    
                    for session in sessions_to_revoke:
                        self.redis_client.delete(f"session:{session.token}")
                        session.is_revoked = True
                    
                    db_session.commit()
        except Exception as e:
            logger.error(f"Failed to cleanup old sessions: {e}")
    
    def get_user_sessions(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all active sessions for a user."""
        sessions = []
        
        try:
            with self.db_manager.get_session() as db_session:
                db_sessions = db_session.query(SessionToken).filter(
                    SessionToken.user_id == user_id,
                    SessionToken.token_type == "session",
                    SessionToken.is_revoked == False
                ).all()
                
                for db_session in db_sessions:
                    session_data = self.get_session(db_session.token)
                    if session_data:
                        sessions.append({
                            "session_id": db_session.token,
                            "created_at": db_session.created_at,
                            "last_activity": session_data.get("last_activity"),
                            "device_info": session_data.get("device_info", {})
                        })
        except Exception as e:
            logger.error(f"Failed to get user sessions: {e}")
        
        return sessions


class AuthenticationManager:
    """Main authentication manager."""
    
    def __init__(self):
        self.db_manager = get_database_manager()
        self.redis_client = get_redis_client()
        self.token_manager = TokenManager()
        self.session_manager = SessionManager()
        self.password_validator = PasswordValidator()
        
        # Rate limiting
        self.max_login_attempts = int(os.getenv("SECURITY_MAX_LOGIN_ATTEMPTS", "5"))
        self.lockout_duration = int(os.getenv("SECURITY_LOCKOUT_DURATION", "900"))  # 15 minutes
    
    async def register_user(self, username: str, email: str, password: str,
                          full_name: str = None, device_info: Dict[str, Any] = None) -> AuthResult:
        """Register a new user."""
        try:
            # Validate password
            validation_result = self.password_validator.validate_password(password, username)
            if not validation_result.is_valid:
                return AuthResult(
                    success=False,
                    error_message=f"Password validation failed: {', '.join(validation_result.errors)}"
                )
            
            # Check if user already exists
            with self.db_manager.get_session() as session:
                existing_user = session.query(UserProfile).filter(
                    (UserProfile.username == username) | (UserProfile.email == email)
                ).first()
                
                if existing_user:
                    return AuthResult(
                        success=False,
                        error_message="User already exists"
                    )
                
                # Hash password
                password_hash = pwd_context.hash(password)
                
                # Create user with defaults
                user = UserProfile(
                    username=username,
                    email=email,
                    password_hash=password_hash,
                    full_name=full_name,
                    is_active=True,
                    is_verified=False
                )
                session.add(user)
                session.flush()
                
                # Create default preferences
                preferences = UserPreferences(user_id=user.id)
                session.add(preferences)
                
                # Create default affinity
                affinity = RelationshipAffinity(user_id=user.id)
                session.add(affinity)
                
                session.commit()
                
                # Log registration
                await self._log_user_activity(
                    user.id, "register", device_info=device_info
                )
                
                # Create email verification token
                verification_token = self.token_manager.create_email_verification_token(str(user.id))
                
                return AuthResult(
                    success=True,
                    user_id=str(user.id),
                    user_profile={
                        "id": str(user.id),
                        "username": user.username,
                        "email": user.email,
                        "full_name": user.full_name,
                        "is_verified": user.is_verified
                    },
                    requires_verification=True
                )
                
        except Exception as e:
            logger.error(f"Registration failed: {e}")
            return AuthResult(
                success=False,
                error_message="Registration failed. Please try again."
            )
    
    async def login_user(self, username_or_email: str, password: str,
                        device_info: Dict[str, Any] = None) -> AuthResult:
        """Authenticate user login."""
        try:
            # Check rate limiting
            if await self._is_login_rate_limited(username_or_email):
                return AuthResult(
                    success=False,
                    error_message="Too many login attempts. Please try again later."
                )
            
            # Find user
            with self.db_manager.get_session() as session:
                user = session.query(UserProfile).filter(
                    (UserProfile.username == username_or_email) | 
                    (UserProfile.email == username_or_email)
                ).first()
                
                if not user:
                    await self._record_failed_login(username_or_email)
                    return AuthResult(
                        success=False,
                        error_message="Invalid credentials"
                    )
                
                # Check if account is active
                if not user.is_active:
                    return AuthResult(
                        success=False,
                        error_message="Account is disabled"
                    )
                
                # Verify password
                if not pwd_context.verify(password, user.password_hash):
                    await self._record_failed_login(username_or_email)
                    return AuthResult(
                        success=False,
                        error_message="Invalid credentials"
                    )
                
                # Check if email is verified
                if not user.is_verified:
                    return AuthResult(
                        success=False,
                        error_message="Email not verified",
                        requires_verification=True
                    )
                
                # Create tokens
                access_token = self.token_manager.create_access_token(
                    str(user.id), device_info=device_info
                )
                refresh_token = self.token_manager.create_refresh_token(
                    str(user.id), device_info=device_info
                )
                
                # Create session
                session_id = self.session_manager.create_session(
                    str(user.id), device_info
                )
                
                # Update last login
                user.last_login = datetime.utcnow()
                session.commit()
                
                # Clear failed login attempts
                await self._clear_failed_login_attempts(username_or_email)
                
                # Log successful login
                await self._log_user_activity(
                    user.id, "login", device_info=device_info
                )
                
                return AuthResult(
                    success=True,
                    user_id=str(user.id),
                    access_token=access_token.token,
                    refresh_token=refresh_token.token,
                    user_profile={
                        "id": str(user.id),
                        "username": user.username,
                        "email": user.email,
                        "full_name": user.full_name,
                        "is_verified": user.is_verified,
                        "last_login": user.last_login.isoformat() if user.last_login else None
                    }
                )
                
        except Exception as e:
            logger.error(f"Login failed: {e}")
            return AuthResult(
                success=False,
                error_message="Login failed. Please try again."
            )
    
    async def verify_email(self, token: str) -> AuthResult:
        """Verify user email with token."""
        try:
            # Verify token
            auth_token = self.token_manager.verify_token(token)
            
            if auth_token.token_type != TokenType.VERIFY_EMAIL:
                return AuthResult(
                    success=False,
                    error_message="Invalid verification token"
                )
            
            # Update user verification status
            with self.db_manager.get_session() as session:
                user = session.query(UserProfile).filter(
                    UserProfile.id == auth_token.user_id
                ).first()
                
                if not user:
                    return AuthResult(
                        success=False,
                        error_message="User not found"
                    )
                
                user.is_verified = True
                session.commit()
                
                # Log verification
                await self._log_user_activity(user.id, "verify_email")
                
                return AuthResult(
                    success=True,
                    user_id=str(user.id),
                    user_profile={
                        "id": str(user.id),
                        "username": user.username,
                        "email": user.email,
                        "is_verified": user.is_verified
                    }
                )
                
        except (TokenExpiredError, TokenInvalidError) as e:
            return AuthResult(
                success=False,
                error_message="Invalid or expired verification token"
            )
        except Exception as e:
            logger.error(f"Email verification failed: {e}")
            return AuthResult(
                success=False,
                error_message="Email verification failed. Please try again."
            )
    
    async def reset_password(self, email: str) -> bool:
        """Initiate password reset."""
        try:
            with self.db_manager.get_session() as session:
                user = session.query(UserProfile).filter(
                    UserProfile.email == email
                ).first()
                
                if user:
                    # Create reset token
                    reset_token = self.token_manager.create_reset_password_token(str(user.id))
                    
                    # Store reset token in database
                    db_token = SessionToken(
                        user_id=user.id,
                        token=reset_token.token,
                        token_type="reset_password",
                        expires_at=reset_token.expires_at
                    )
                    session.add(db_token)
                    session.commit()
                    
                    # Log password reset request
                    await self._log_user_activity(user.id, "reset_password_request")
                    
                    # Here you would send the reset email
                    # For now, just log the token
                    logger.info(f"Password reset token for {email}: {reset_token.token}")
                
                # Always return True to prevent email enumeration
                return True
                
        except Exception as e:
            logger.error(f"Password reset failed: {e}")
            return False
    
    async def change_password(self, token: str, new_password: str) -> AuthResult:
        """Change password using reset token."""
        try:
            # Verify token
            auth_token = self.token_manager.verify_token(token)
            
            if auth_token.token_type != TokenType.RESET_PASSWORD:
                return AuthResult(
                    success=False,
                    error_message="Invalid reset token"
                )
            
            # Validate new password
            validation_result = self.password_validator.validate_password(new_password)
            if not validation_result.is_valid:
                return AuthResult(
                    success=False,
                    error_message=f"Password validation failed: {', '.join(validation_result.errors)}"
                )
            
            # Update password
            with self.db_manager.get_session() as session:
                user = session.query(UserProfile).filter(
                    UserProfile.id == auth_token.user_id
                ).first()
                
                if not user:
                    return AuthResult(
                        success=False,
                        error_message="User not found"
                    )
                
                # Hash new password
                user.password_hash = pwd_context.hash(new_password)
                
                # Revoke reset token
                db_token = session.query(SessionToken).filter(
                    SessionToken.token == token
                ).first()
                if db_token:
                    db_token.is_revoked = True
                
                session.commit()
                
                # Revoke all user sessions
                self.session_manager.destroy_all_user_sessions(str(user.id))
                self.token_manager.revoke_all_user_tokens(str(user.id))
                
                # Log password change
                await self._log_user_activity(user.id, "change_password")
                
                return AuthResult(
                    success=True,
                    user_id=str(user.id)
                )
                
        except (TokenExpiredError, TokenInvalidError):
            return AuthResult(
                success=False,
                error_message="Invalid or expired reset token"
            )
        except Exception as e:
            logger.error(f"Password change failed: {e}")
            return AuthResult(
                success=False,
                error_message="Password change failed. Please try again."
            )
    
    async def logout_user(self, access_token: str):
        """Logout user."""
        try:
            # Verify token
            auth_token = self.token_manager.verify_token(access_token)
            
            # Revoke tokens
            self.token_manager.revoke_token(access_token)
            
            # Log logout
            await self._log_user_activity(auth_token.user_id, "logout")
            
        except Exception as e:
            logger.error(f"Logout failed: {e}")
    
    async def get_current_user(self, access_token: str) -> Optional[Dict[str, Any]]:
        """Get current user from access token."""
        try:
            # Verify token
            auth_token = self.token_manager.verify_token(access_token)
            
            # Get user data
            with self.db_manager.get_session() as session:
                user = session.query(UserProfile).filter(
                    UserProfile.id == auth_token.user_id
                ).first()
                
                if not user or not user.is_active:
                    return None
                
                return {
                    "id": str(user.id),
                    "username": user.username,
                    "email": user.email,
                    "full_name": user.full_name,
                    "is_verified": user.is_verified,
                    "last_login": user.last_login.isoformat() if user.last_login else None,
                    "created_at": user.created_at.isoformat(),
                    "scopes": auth_token.scopes
                }
                
        except Exception as e:
            logger.error(f"Get current user failed: {e}")
            return None
    
    async def _is_login_rate_limited(self, username_or_email: str) -> bool:
        """Check if login is rate limited."""
        try:
            key = f"login_attempts:{username_or_email}"
            attempts = self.redis_client.get(key)
            
            if attempts and int(attempts) >= self.max_login_attempts:
                return True
            
            return False
            
        except Exception as e:
            logger.error(f"Rate limit check failed: {e}")
            return False
    
    async def _record_failed_login(self, username_or_email: str):
        """Record failed login attempt."""
        try:
            key = f"login_attempts:{username_or_email}"
            attempts = self.redis_client.incr(key)
            
            if attempts == 1:
                self.redis_client.expire(key, self.lockout_duration)
            
        except Exception as e:
            logger.error(f"Failed to record login attempt: {e}")
    
    async def _clear_failed_login_attempts(self, username_or_email: str):
        """Clear failed login attempts."""
        try:
            key = f"login_attempts:{username_or_email}"
            self.redis_client.delete(key)
            
        except Exception as e:
            logger.error(f"Failed to clear login attempts: {e}")
    
    async def _log_user_activity(self, user_id: str, action: str, 
                               details: Dict[str, Any] = None,
                               device_info: Dict[str, Any] = None):
        """Log user activity."""
        try:
            with self.db_manager.get_session() as session:
                audit_log = UserAuditLog(
                    user_id=user_id,
                    action=action,
                    details=details or {},
                    ip_address=device_info.get("ip_address") if device_info else None,
                    user_agent=device_info.get("user_agent") if device_info else None
                )
                session.add(audit_log)
                session.commit()
                
        except Exception as e:
            logger.error(f"Failed to log user activity: {e}")


# Global authentication manager instance
_auth_manager: Optional[AuthenticationManager] = None


def get_auth_manager() -> AuthenticationManager:
    """Get the global authentication manager instance."""
    global _auth_manager
    if _auth_manager is None:
        _auth_manager = AuthenticationManager()
    return _auth_manager


# Authentication decorators
def require_auth(scopes: List[str] = None):
    """Decorator to require authentication."""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Extract token from request
            # This would be implemented based on your web framework
            token = kwargs.get('token') or args[0] if args else None
            
            if not token:
                raise AuthenticationError("Authentication required")
            
            try:
                auth_manager = get_auth_manager()
                user_data = await auth_manager.get_current_user(token)
                
                if not user_data:
                    raise AuthenticationError("Invalid token")
                
                # Check scopes if required
                if scopes:
                    user_scopes = user_data.get("scopes", [])
                    if not all(scope in user_scopes for scope in scopes):
                        raise AuthenticationError("Insufficient permissions")
                
                # Add user data to kwargs
                kwargs['current_user'] = user_data
                
                return await func(*args, **kwargs)
                
            except (TokenExpiredError, TokenInvalidError) as e:
                raise AuthenticationError(str(e))
            
        return wrapper
    return decorator


def require_verified_email(func):
    """Decorator to require verified email."""
    @wraps(func)
    async def wrapper(*args, **kwargs):
        current_user = kwargs.get('current_user')
        
        if not current_user or not current_user.get('is_verified'):
            raise EmailNotVerifiedError("Email verification required")
        
        return await func(*args, **kwargs)
    
    return wrapper


# Export public interface
__all__ = [
    'AuthenticationManager', 'TokenManager', 'SessionManager', 'PasswordValidator',
    'AuthResult', 'AuthToken', 'TokenType', 'PasswordValidationResult',
    'AuthenticationError', 'InvalidCredentialsError', 'TokenExpiredError',
    'TokenInvalidError', 'AccountLockedError', 'EmailNotVerifiedError',
    'get_auth_manager', 'require_auth', 'require_verified_email'
]