"""
Main FastAPI application for the Romantic Companion AI.

This module creates the FastAPI application with all routes, middleware,
and configuration for the romantic companion API.
"""

import os
import sys
import logging
from contextlib import asynccontextmanager
from typing import Dict, Any
import uvicorn
from fastapi import FastAPI, HTTPException, Depends, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from starlette.middleware.sessions import SessionMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response as StarletteResponse
import time
import json
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST
from prometheus_fastapi_instrumentator import Instrumentator

# Add src to path for imports
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'src'))

from database.connection import get_database_manager, initialize_database
from auth.authentication import get_auth_manager, AuthenticationError
from api.routes import (
    auth_router, users_router, conversations_router, voice_router,
    content_router, features_router, analytics_router, health_router
)
from api.middleware import (
    RateLimitMiddleware, SecurityHeadersMiddleware, LoggingMiddleware,
    CompressionMiddleware, AuthenticationMiddleware
)
from api.exceptions import register_exception_handlers
from api.websocket import websocket_manager

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Metrics
REQUEST_COUNT = Counter('http_requests_total', 'Total HTTP requests', ['method', 'endpoint', 'status'])
REQUEST_DURATION = Histogram('http_request_duration_seconds', 'HTTP request duration', ['method', 'endpoint'])

# Application configuration
APP_CONFIG = {
    'title': os.getenv('APP_NAME', 'Romantic Companion AI'),
    'description': os.getenv('APP_DESCRIPTION', 'AI-powered romantic companion for meaningful connections'),
    'version': os.getenv('APP_VERSION', '1.0.0'),
    'debug': os.getenv('DEBUG', 'false').lower() == 'true',
    'environment': os.getenv('ENVIRONMENT', 'production'),
    'host': os.getenv('APP_HOST', '0.0.0.0'),
    'port': int(os.getenv('APP_PORT', '8000')),
    'workers': int(os.getenv('APP_WORKERS', '4'))
}

# CORS configuration
CORS_ORIGINS = os.getenv('CORS_ORIGINS', '').split(',')
CORS_METHODS = os.getenv('CORS_METHODS', 'GET,POST,PUT,DELETE,OPTIONS').split(',')
CORS_HEADERS = os.getenv('CORS_HEADERS', '*').split(',')

# Security configuration
TRUSTED_HOSTS = os.getenv('TRUSTED_HOSTS', 'localhost,127.0.0.1').split(',')
SESSION_SECRET = os.getenv('SESSION_SECRET', 'your-session-secret-change-in-production')

# Rate limiting configuration
RATE_LIMIT_ENABLED = os.getenv('RATE_LIMIT_ENABLED', 'true').lower() == 'true'
RATE_LIMIT_REQUESTS = int(os.getenv('RATE_LIMIT_REQUESTS_PER_MINUTE', '100'))


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager."""
    # Startup
    logger.info("Starting Romantic Companion AI")
    
    try:
        # Initialize database
        initialize_database()
        logger.info("Database initialized")
        
        # Initialize authentication
        auth_manager = get_auth_manager()
        logger.info("Authentication manager initialized")
        
        # Initialize WebSocket manager
        await websocket_manager.startup()
        logger.info("WebSocket manager initialized")
        
        # Perform health checks
        db_manager = get_database_manager()
        health_status = db_manager.health_check()
        
        if not health_status['overall']:
            logger.error(f"Health check failed: {health_status}")
            raise RuntimeError("System health check failed")
        
        logger.info("System health check passed")
        logger.info("Romantic Companion AI started successfully")
        
    except Exception as e:
        logger.error(f"Failed to start application: {e}")
        raise
    
    yield
    
    # Shutdown
    logger.info("Shutting down Romantic Companion AI")
    
    try:
        # Shutdown WebSocket manager
        await websocket_manager.shutdown()
        logger.info("WebSocket manager shut down")
        
        # Close database connections
        db_manager = get_database_manager()
        db_manager.close_connections()
        logger.info("Database connections closed")
        
        logger.info("Romantic Companion AI shut down successfully")
        
    except Exception as e:
        logger.error(f"Error during shutdown: {e}")


# Create FastAPI application
app = FastAPI(
    title=APP_CONFIG['title'],
    description=APP_CONFIG['description'],
    version=APP_CONFIG['version'],
    debug=APP_CONFIG['debug'],
    lifespan=lifespan,
    docs_url="/docs" if APP_CONFIG['debug'] else None,
    redoc_url="/redoc" if APP_CONFIG['debug'] else None,
    openapi_url="/openapi.json" if APP_CONFIG['debug'] else None
)

# Add security middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=TRUSTED_HOSTS
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=CORS_METHODS,
    allow_headers=CORS_HEADERS
)

# Add session middleware
app.add_middleware(
    SessionMiddleware,
    secret_key=SESSION_SECRET,
    max_age=86400,  # 24 hours
    same_site='strict',
    https_only=not APP_CONFIG['debug']
)

# Add compression middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Add custom middleware
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(LoggingMiddleware)
app.add_middleware(CompressionMiddleware)

if RATE_LIMIT_ENABLED:
    app.add_middleware(RateLimitMiddleware, requests_per_minute=RATE_LIMIT_REQUESTS)

# Initialize Prometheus metrics
instrumentator = Instrumentator(
    should_group_status_codes=False,
    excluded_handlers=[".*admin.*", "/metrics"],
)
instrumentator.instrument(app).expose(app)


class MetricsMiddleware(BaseHTTPMiddleware):
    """Custom metrics middleware."""
    
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        # Process request
        response = await call_next(request)
        
        # Record metrics
        duration = time.time() - start_time
        method = request.method
        endpoint = request.url.path
        status = response.status_code
        
        REQUEST_COUNT.labels(method=method, endpoint=endpoint, status=status).inc()
        REQUEST_DURATION.labels(method=method, endpoint=endpoint).observe(duration)
        
        return response


app.add_middleware(MetricsMiddleware)

# Register exception handlers
register_exception_handlers(app)

# Include API routes
app.include_router(health_router, prefix="/health", tags=["health"])
app.include_router(auth_router, prefix="/api/auth", tags=["authentication"])
app.include_router(users_router, prefix="/api/users", tags=["users"])
app.include_router(conversations_router, prefix="/api/conversations", tags=["conversations"])
app.include_router(voice_router, prefix="/api/voice", tags=["voice"])
app.include_router(content_router, prefix="/api/content", tags=["content"])
app.include_router(features_router, prefix="/api/features", tags=["features"])
app.include_router(analytics_router, prefix="/api/analytics", tags=["analytics"])

# Include WebSocket routes
app.include_router(websocket_manager.router, prefix="/ws", tags=["websocket"])


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "message": "Welcome to the Romantic Companion AI",
        "version": APP_CONFIG['version'],
        "environment": APP_CONFIG['environment'],
        "status": "healthy"
    }


@app.get("/info")
async def app_info():
    """Application information."""
    return {
        "name": APP_CONFIG['title'],
        "description": APP_CONFIG['description'],
        "version": APP_CONFIG['version'],
        "environment": APP_CONFIG['environment'],
        "features": {
            "voice_processing": True,
            "multi_modal": True,
            "real_time": True,
            "analytics": True,
            "romantic_features": True
        }
    }


@app.get("/metrics")
async def metrics():
    """Prometheus metrics endpoint."""
    return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)


@app.get("/status")
async def system_status():
    """System status endpoint."""
    try:
        db_manager = get_database_manager()
        health_status = db_manager.health_check()
        
        return {
            "status": "healthy" if health_status['overall'] else "unhealthy",
            "timestamp": time.time(),
            "services": health_status['details'],
            "version": APP_CONFIG['version']
        }
    except Exception as e:
        logger.error(f"Status check failed: {e}")
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "error": str(e),
                "timestamp": time.time()
            }
        )


@app.exception_handler(AuthenticationError)
async def authentication_exception_handler(request: Request, exc: AuthenticationError):
    """Handle authentication errors."""
    return JSONResponse(
        status_code=401,
        content={
            "error": "authentication_failed",
            "message": str(exc),
            "timestamp": time.time()
        }
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle HTTP exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": "http_error",
            "message": exc.detail,
            "status_code": exc.status_code,
            "timestamp": time.time()
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    
    if APP_CONFIG['debug']:
        return JSONResponse(
            status_code=500,
            content={
                "error": "internal_server_error",
                "message": str(exc),
                "type": type(exc).__name__,
                "timestamp": time.time()
            }
        )
    else:
        return JSONResponse(
            status_code=500,
            content={
                "error": "internal_server_error",
                "message": "An unexpected error occurred",
                "timestamp": time.time()
            }
        )


# Add startup event for additional initialization
@app.on_event("startup")
async def startup_event():
    """Additional startup tasks."""
    logger.info("Performing additional startup tasks")
    
    # Initialize caches
    try:
        from src.advanced.performance_optimizer import PerformanceOptimizer
        optimizer = PerformanceOptimizer()
        logger.info("Performance optimizer initialized")
    except Exception as e:
        logger.warning(f"Failed to initialize performance optimizer: {e}")
    
    # Initialize analytics
    try:
        from src.advanced.analytics_engine import RealTimeAnalyticsEngine
        analytics = RealTimeAnalyticsEngine()
        logger.info("Analytics engine initialized")
    except Exception as e:
        logger.warning(f"Failed to initialize analytics engine: {e}")
    
    logger.info("Additional startup tasks completed")


# Add shutdown event for cleanup
@app.on_event("shutdown")
async def shutdown_event():
    """Additional shutdown tasks."""
    logger.info("Performing additional shutdown tasks")
    
    # Cleanup background tasks
    try:
        # Cancel any background tasks
        import asyncio
        tasks = [task for task in asyncio.all_tasks() if not task.done()]
        for task in tasks:
            task.cancel()
        
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
            logger.info(f"Cancelled {len(tasks)} background tasks")
    except Exception as e:
        logger.error(f"Error cancelling background tasks: {e}")
    
    logger.info("Additional shutdown tasks completed")


def create_app() -> FastAPI:
    """Factory function to create FastAPI app."""
    return app


if __name__ == "__main__":
    # Run the application
    uvicorn.run(
        "api.main:app",
        host=APP_CONFIG['host'],
        port=APP_CONFIG['port'],
        workers=APP_CONFIG['workers'] if not APP_CONFIG['debug'] else 1,
        reload=APP_CONFIG['debug'],
        log_level="info" if not APP_CONFIG['debug'] else "debug",
        access_log=True,
        use_colors=True
    )