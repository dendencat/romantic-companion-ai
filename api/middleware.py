"""
Middleware for the Romantic Companion AI API.

This module provides custom middleware for security, logging, rate limiting, and other features.
"""

import asyncio
import json
import logging
import time
import uuid
from datetime import datetime, timedelta
from typing import Dict, Any, Optional, Callable
from collections import defaultdict
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response, JSONResponse
from starlette.datastructures import MutableHeaders
import redis
from ..auth.authentication import get_auth_manager

logger = logging.getLogger(__name__)


class RequestIDMiddleware(BaseHTTPMiddleware):
    """Middleware to add unique request IDs to all requests."""
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Generate unique request ID
        request_id = str(uuid.uuid4())
        
        # Add request ID to request state
        request.state.request_id = request_id
        
        # Add request ID to response headers
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        
        return response


class LoggingMiddleware(BaseHTTPMiddleware):
    """Middleware for request/response logging."""
    
    def __init__(self, app, log_level: str = "INFO"):
        super().__init__(app)
        self.log_level = getattr(logging, log_level.upper())
        self.logger = logging.getLogger(f"{__name__}.LoggingMiddleware")
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        start_time = time.time()
        
        # Log request
        request_id = getattr(request.state, "request_id", "unknown")
        self.logger.info(f"Request started: {request.method} {request.url.path}", extra={
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "query_params": dict(request.query_params),
            "client_ip": request.client.host if request.client else "unknown",
            "user_agent": request.headers.get("user-agent", "unknown")
        })
        
        # Process request
        try:
            response = await call_next(request)
            
            # Calculate duration
            duration = time.time() - start_time
            
            # Log response
            self.logger.info(f"Request completed: {request.method} {request.url.path}", extra={
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
                "duration_ms": round(duration * 1000, 2),
                "response_size": len(response.body) if hasattr(response, 'body') else 0
            })
            
            return response
            
        except Exception as e:
            duration = time.time() - start_time
            
            # Log error
            self.logger.error(f"Request failed: {request.method} {request.url.path}", extra={
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "duration_ms": round(duration * 1000, 2),
                "error": str(e),
                "exception_type": type(e).__name__
            })
            
            raise


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Middleware to add security headers."""
    
    def __init__(self, app, headers: Optional[Dict[str, str]] = None):
        super().__init__(app)
        self.security_headers = headers or {
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "X-XSS-Protection": "1; mode=block",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'",
            "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
            "Permissions-Policy": "geolocation=(), microphone=(), camera=()"
        }
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        response = await call_next(request)
        
        # Add security headers
        for header, value in self.security_headers.items():
            response.headers[header] = value
        
        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Middleware for rate limiting."""
    
    def __init__(self, app, requests_per_minute: int = 100, redis_client: Optional[redis.Redis] = None):
        super().__init__(app)
        self.requests_per_minute = requests_per_minute
        self.window_size = 60  # 1 minute window
        self.redis_client = redis_client or redis.Redis(host='localhost', port=6379, db=0)
        self.memory_store = defaultdict(list)  # Fallback to memory if Redis unavailable
        self.use_redis = True
        
        # Test Redis connection
        try:
            self.redis_client.ping()
        except:
            self.use_redis = False
            logger.warning("Redis unavailable, using memory store for rate limiting")
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Get client identifier
        client_id = self._get_client_id(request)
        
        # Check rate limit
        if not await self._check_rate_limit(client_id):
            return JSONResponse(
                status_code=429,
                content={
                    "error": "RATE_LIMIT_EXCEEDED",
                    "message": "Too many requests. Please try again later.",
                    "retry_after": 60
                },
                headers={"Retry-After": "60"}
            )
        
        # Process request
        response = await call_next(request)
        
        # Add rate limit headers
        limit_info = await self._get_rate_limit_info(client_id)
        response.headers["X-RateLimit-Limit"] = str(self.requests_per_minute)
        response.headers["X-RateLimit-Remaining"] = str(limit_info["remaining"])
        response.headers["X-RateLimit-Reset"] = str(limit_info["reset_time"])
        
        return response
    
    def _get_client_id(self, request: Request) -> str:
        """Get client identifier for rate limiting."""
        # Try to get user ID from auth header
        auth_header = request.headers.get("Authorization")
        if auth_header:
            try:
                auth_manager = get_auth_manager()
                token = auth_header.replace("Bearer ", "")
                auth_token = auth_manager.token_manager.verify_token(token)
                if auth_token:
                    return f"user:{auth_token.user_id}"
            except:
                pass
        
        # Fall back to IP address
        client_ip = request.client.host if request.client else "unknown"
        return f"ip:{client_ip}"
    
    async def _check_rate_limit(self, client_id: str) -> bool:
        """Check if client is within rate limit."""
        now = time.time()
        
        if self.use_redis:
            try:
                # Use Redis sliding window
                key = f"rate_limit:{client_id}"
                
                # Remove old entries
                self.redis_client.zremrangebyscore(key, 0, now - self.window_size)
                
                # Count current requests
                current_count = self.redis_client.zcard(key)
                
                if current_count >= self.requests_per_minute:
                    return False
                
                # Add current request
                self.redis_client.zadd(key, {str(uuid.uuid4()): now})
                self.redis_client.expire(key, self.window_size)
                
                return True
                
            except Exception as e:
                logger.warning(f"Redis error in rate limiting: {e}")
                self.use_redis = False
        
        # Use memory store as fallback
        requests = self.memory_store[client_id]
        
        # Remove old requests
        requests = [req_time for req_time in requests if now - req_time < self.window_size]
        self.memory_store[client_id] = requests
        
        if len(requests) >= self.requests_per_minute:
            return False
        
        # Add current request
        requests.append(now)
        return True
    
    async def _get_rate_limit_info(self, client_id: str) -> Dict[str, Any]:
        """Get rate limit information for headers."""
        now = time.time()
        
        if self.use_redis:
            try:
                key = f"rate_limit:{client_id}"
                current_count = self.redis_client.zcard(key)
                remaining = max(0, self.requests_per_minute - current_count)
                reset_time = int(now + self.window_size)
                
                return {
                    "remaining": remaining,
                    "reset_time": reset_time
                }
            except:
                pass
        
        # Use memory store
        requests = self.memory_store[client_id]
        requests = [req_time for req_time in requests if now - req_time < self.window_size]
        remaining = max(0, self.requests_per_minute - len(requests))
        reset_time = int(now + self.window_size)
        
        return {
            "remaining": remaining,
            "reset_time": reset_time
        }


class CompressionMiddleware(BaseHTTPMiddleware):
    """Middleware for response compression."""
    
    def __init__(self, app, minimum_size: int = 1000):
        super().__init__(app)
        self.minimum_size = minimum_size
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Check if client accepts compression
        accept_encoding = request.headers.get("accept-encoding", "")
        
        response = await call_next(request)
        
        # Check if response should be compressed
        if (response.status_code < 200 or response.status_code >= 300 or
            "gzip" not in accept_encoding or
            "content-encoding" in response.headers):
            return response
        
        # Check content type
        content_type = response.headers.get("content-type", "")
        if not any(ct in content_type for ct in ["text/", "application/json", "application/javascript"]):
            return response
        
        # Check response size
        if hasattr(response, 'body') and len(response.body) < self.minimum_size:
            return response
        
        # Compression is handled by GZipMiddleware in FastAPI
        return response


class AuthenticationMiddleware(BaseHTTPMiddleware):
    """Middleware for authentication context."""
    
    def __init__(self, app, excluded_paths: Optional[list] = None):
        super().__init__(app)
        self.excluded_paths = excluded_paths or [
            "/health",
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/reset-password",
            "/api/auth/verify-email",
            "/docs",
            "/redoc",
            "/openapi.json",
            "/metrics"
        ]
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Skip authentication for excluded paths
        if any(request.url.path.startswith(path) for path in self.excluded_paths):
            return await call_next(request)
        
        # Get authentication header
        auth_header = request.headers.get("Authorization")
        
        if auth_header and auth_header.startswith("Bearer "):
            try:
                token = auth_header.replace("Bearer ", "")
                auth_manager = get_auth_manager()
                auth_token = auth_manager.token_manager.verify_token(token)
                
                if auth_token and auth_token.is_active:
                    # Add user context to request
                    request.state.user_id = auth_token.user_id
                    request.state.token_scopes = auth_token.scopes
                    request.state.authenticated = True
                else:
                    request.state.authenticated = False
            except Exception as e:
                logger.warning(f"Authentication error: {e}")
                request.state.authenticated = False
        else:
            request.state.authenticated = False
        
        return await call_next(request)


class CORSMiddleware(BaseHTTPMiddleware):
    """Custom CORS middleware with additional features."""
    
    def __init__(self, app, allow_origins: list = None, allow_methods: list = None, 
                 allow_headers: list = None, expose_headers: list = None):
        super().__init__(app)
        self.allow_origins = allow_origins or ["*"]
        self.allow_methods = allow_methods or ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
        self.allow_headers = allow_headers or ["*"]
        self.expose_headers = expose_headers or ["X-Request-ID", "X-RateLimit-Limit", "X-RateLimit-Remaining"]
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Handle preflight requests
        if request.method == "OPTIONS":
            response = Response()
            response.headers["Access-Control-Allow-Origin"] = self._get_origin(request)
            response.headers["Access-Control-Allow-Methods"] = ", ".join(self.allow_methods)
            response.headers["Access-Control-Allow-Headers"] = ", ".join(self.allow_headers)
            response.headers["Access-Control-Max-Age"] = "86400"
            return response
        
        # Process request
        response = await call_next(request)
        
        # Add CORS headers
        response.headers["Access-Control-Allow-Origin"] = self._get_origin(request)
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Expose-Headers"] = ", ".join(self.expose_headers)
        
        return response
    
    def _get_origin(self, request: Request) -> str:
        """Get allowed origin for the request."""
        origin = request.headers.get("origin")
        
        if "*" in self.allow_origins:
            return "*"
        
        if origin and origin in self.allow_origins:
            return origin
        
        return self.allow_origins[0] if self.allow_origins else "*"


class MetricsMiddleware(BaseHTTPMiddleware):
    """Middleware for collecting metrics."""
    
    def __init__(self, app):
        super().__init__(app)
        self.request_count = defaultdict(int)
        self.request_duration = defaultdict(list)
        self.error_count = defaultdict(int)
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        start_time = time.time()
        
        # Get route pattern
        route = request.url.path
        method = request.method
        
        try:
            response = await call_next(request)
            
            # Record metrics
            duration = time.time() - start_time
            key = f"{method}:{route}"
            
            self.request_count[key] += 1
            self.request_duration[key].append(duration)
            
            if response.status_code >= 400:
                self.error_count[key] += 1
            
            # Add metrics headers
            response.headers["X-Response-Time"] = f"{duration:.3f}s"
            
            return response
            
        except Exception as e:
            duration = time.time() - start_time
            key = f"{method}:{route}"
            
            self.request_count[key] += 1
            self.request_duration[key].append(duration)
            self.error_count[key] += 1
            
            raise
    
    def get_metrics(self) -> Dict[str, Any]:
        """Get collected metrics."""
        metrics = {
            "request_count": dict(self.request_count),
            "error_count": dict(self.error_count),
            "average_duration": {}
        }
        
        for key, durations in self.request_duration.items():
            if durations:
                metrics["average_duration"][key] = sum(durations) / len(durations)
        
        return metrics


class HealthCheckMiddleware(BaseHTTPMiddleware):
    """Middleware for health check functionality."""
    
    def __init__(self, app, health_check_path: str = "/health"):
        super().__init__(app)
        self.health_check_path = health_check_path
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Handle health check requests
        if request.url.path == self.health_check_path:
            return JSONResponse(
                status_code=200,
                content={
                    "status": "healthy",
                    "timestamp": datetime.utcnow().isoformat(),
                    "version": "1.0.0"
                }
            )
        
        return await call_next(request)


class RequestValidationMiddleware(BaseHTTPMiddleware):
    """Middleware for request validation."""
    
    def __init__(self, app, max_request_size: int = 10 * 1024 * 1024):  # 10MB
        super().__init__(app)
        self.max_request_size = max_request_size
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # Check content length
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > self.max_request_size:
            return JSONResponse(
                status_code=413,
                content={
                    "error": "REQUEST_TOO_LARGE",
                    "message": "Request size exceeds maximum allowed size"
                }
            )
        
        # Check content type for POST/PUT requests
        if request.method in ["POST", "PUT", "PATCH"]:
            content_type = request.headers.get("content-type", "")
            if not any(ct in content_type for ct in ["application/json", "multipart/form-data", "application/x-www-form-urlencoded"]):
                return JSONResponse(
                    status_code=415,
                    content={
                        "error": "UNSUPPORTED_MEDIA_TYPE",
                        "message": "Content type not supported"
                    }
                )
        
        return await call_next(request)


def create_middleware_stack(app, config: Dict[str, Any] = None):
    """
    Create and configure middleware stack.
    
    Args:
        app: FastAPI application
        config: Middleware configuration
    """
    config = config or {}
    
    # Add middleware in reverse order (last added = first executed)
    
    # Request validation
    app.add_middleware(
        RequestValidationMiddleware,
        max_request_size=config.get("max_request_size", 10 * 1024 * 1024)
    )
    
    # Metrics collection
    app.add_middleware(MetricsMiddleware)
    
    # Authentication context
    app.add_middleware(
        AuthenticationMiddleware,
        excluded_paths=config.get("auth_excluded_paths", [])
    )
    
    # Rate limiting
    if config.get("rate_limiting_enabled", True):
        app.add_middleware(
            RateLimitMiddleware,
            requests_per_minute=config.get("rate_limit_requests", 100)
        )
    
    # Security headers
    app.add_middleware(
        SecurityHeadersMiddleware,
        headers=config.get("security_headers")
    )
    
    # Logging
    app.add_middleware(
        LoggingMiddleware,
        log_level=config.get("log_level", "INFO")
    )
    
    # Request ID
    app.add_middleware(RequestIDMiddleware)
    
    logger.info("Middleware stack configured successfully")