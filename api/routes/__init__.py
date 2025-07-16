"""
API routes for the Romantic Companion AI.

This module exports all API routers for inclusion in the main FastAPI application.
"""

from .auth import router as auth_router
from .users import router as users_router
from .conversations import router as conversations_router
from .voice import router as voice_router
from .content import router as content_router
from .features import router as features_router
from .analytics import router as analytics_router
from .health import router as health_router

__all__ = [
    'auth_router',
    'users_router', 
    'conversations_router',
    'voice_router',
    'content_router',
    'features_router',
    'analytics_router',
    'health_router'
]