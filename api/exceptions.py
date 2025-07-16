"""
Exception handling for the Romantic Companion AI API.

This module provides custom exceptions and exception handlers for the FastAPI application.
"""

from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from pydantic import ValidationError
import logging
from typing import Dict, Any
from datetime import datetime
import traceback

logger = logging.getLogger(__name__)


class RomanticCompanionException(Exception):
    """Base exception for Romantic Companion AI."""
    
    def __init__(self, message: str, error_code: str = None, details: Dict[str, Any] = None):
        self.message = message
        self.error_code = error_code or "GENERIC_ERROR"
        self.details = details or {}
        super().__init__(self.message)


class AuthenticationException(RomanticCompanionException):
    """Exception for authentication errors."""
    
    def __init__(self, message: str = "Authentication failed", details: Dict[str, Any] = None):
        super().__init__(message, "AUTHENTICATION_ERROR", details)


class AuthorizationException(RomanticCompanionException):
    """Exception for authorization errors."""
    
    def __init__(self, message: str = "Authorization failed", details: Dict[str, Any] = None):
        super().__init__(message, "AUTHORIZATION_ERROR", details)


class ValidationException(RomanticCompanionException):
    """Exception for validation errors."""
    
    def __init__(self, message: str = "Validation failed", details: Dict[str, Any] = None):
        super().__init__(message, "VALIDATION_ERROR", details)


class NotFoundException(RomanticCompanionException):
    """Exception for not found errors."""
    
    def __init__(self, message: str = "Resource not found", details: Dict[str, Any] = None):
        super().__init__(message, "NOT_FOUND_ERROR", details)


class ConflictException(RomanticCompanionException):
    """Exception for conflict errors."""
    
    def __init__(self, message: str = "Resource conflict", details: Dict[str, Any] = None):
        super().__init__(message, "CONFLICT_ERROR", details)


class RateLimitException(RomanticCompanionException):
    """Exception for rate limit errors."""
    
    def __init__(self, message: str = "Rate limit exceeded", details: Dict[str, Any] = None):
        super().__init__(message, "RATE_LIMIT_ERROR", details)


class DatabaseException(RomanticCompanionException):
    """Exception for database errors."""
    
    def __init__(self, message: str = "Database error", details: Dict[str, Any] = None):
        super().__init__(message, "DATABASE_ERROR", details)


class ExternalServiceException(RomanticCompanionException):
    """Exception for external service errors."""
    
    def __init__(self, message: str = "External service error", details: Dict[str, Any] = None):
        super().__init__(message, "EXTERNAL_SERVICE_ERROR", details)


class BusinessLogicException(RomanticCompanionException):
    """Exception for business logic errors."""
    
    def __init__(self, message: str = "Business logic error", details: Dict[str, Any] = None):
        super().__init__(message, "BUSINESS_LOGIC_ERROR", details)


class ConfigurationException(RomanticCompanionException):
    """Exception for configuration errors."""
    
    def __init__(self, message: str = "Configuration error", details: Dict[str, Any] = None):
        super().__init__(message, "CONFIGURATION_ERROR", details)


class SecurityException(RomanticCompanionException):
    """Exception for security-related errors."""
    
    def __init__(self, message: str = "Security error", details: Dict[str, Any] = None):
        super().__init__(message, "SECURITY_ERROR", details)


def create_error_response(
    error_code: str,
    message: str,
    status_code: int = 500,
    details: Dict[str, Any] = None,
    request_id: str = None
) -> Dict[str, Any]:
    """
    Create a standardized error response.
    
    Args:
        error_code: Error code identifier
        message: Error message
        status_code: HTTP status code
        details: Additional error details
        request_id: Request identifier
        
    Returns:
        Dict containing error response
    """
    response = {
        "error": {
            "code": error_code,
            "message": message,
            "status_code": status_code,
            "timestamp": datetime.utcnow().isoformat()
        }
    }
    
    if details:
        response["error"]["details"] = details
    
    if request_id:
        response["error"]["request_id"] = request_id
    
    return response


async def romantic_companion_exception_handler(request: Request, exc: RomanticCompanionException):
    """
    Handle RomanticCompanionException.
    
    Args:
        request: FastAPI request object
        exc: Exception instance
        
    Returns:
        JSONResponse with error details
    """
    logger.warning(f"RomanticCompanionException: {exc.message}", extra={
        "error_code": exc.error_code,
        "details": exc.details,
        "path": request.url.path,
        "method": request.method
    })
    
    # Map error codes to HTTP status codes
    status_code_map = {
        "AUTHENTICATION_ERROR": 401,
        "AUTHORIZATION_ERROR": 403,
        "VALIDATION_ERROR": 400,
        "NOT_FOUND_ERROR": 404,
        "CONFLICT_ERROR": 409,
        "RATE_LIMIT_ERROR": 429,
        "DATABASE_ERROR": 500,
        "EXTERNAL_SERVICE_ERROR": 503,
        "BUSINESS_LOGIC_ERROR": 422,
        "CONFIGURATION_ERROR": 500,
        "SECURITY_ERROR": 403
    }
    
    status_code = status_code_map.get(exc.error_code, 500)
    
    return JSONResponse(
        status_code=status_code,
        content=create_error_response(
            error_code=exc.error_code,
            message=exc.message,
            status_code=status_code,
            details=exc.details,
            request_id=getattr(request.state, "request_id", None)
        )
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Handle Pydantic validation errors.
    
    Args:
        request: FastAPI request object
        exc: Validation error instance
        
    Returns:
        JSONResponse with validation error details
    """
    logger.warning(f"Validation error: {exc.errors()}", extra={
        "path": request.url.path,
        "method": request.method,
        "body": exc.body
    })
    
    # Format validation errors
    formatted_errors = []
    for error in exc.errors():
        formatted_errors.append({
            "field": " -> ".join(str(loc) for loc in error["loc"]),
            "message": error["msg"],
            "type": error["type"]
        })
    
    return JSONResponse(
        status_code=422,
        content=create_error_response(
            error_code="VALIDATION_ERROR",
            message="Request validation failed",
            status_code=422,
            details={"validation_errors": formatted_errors},
            request_id=getattr(request.state, "request_id", None)
        )
    )


async def http_exception_handler(request: Request, exc: HTTPException):
    """
    Handle HTTP exceptions.
    
    Args:
        request: FastAPI request object
        exc: HTTP exception instance
        
    Returns:
        JSONResponse with HTTP error details
    """
    logger.warning(f"HTTP exception: {exc.detail}", extra={
        "status_code": exc.status_code,
        "path": request.url.path,
        "method": request.method
    })
    
    # Map HTTP status codes to error codes
    error_code_map = {
        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        405: "METHOD_NOT_ALLOWED",
        409: "CONFLICT",
        422: "UNPROCESSABLE_ENTITY",
        429: "TOO_MANY_REQUESTS",
        500: "INTERNAL_SERVER_ERROR",
        502: "BAD_GATEWAY",
        503: "SERVICE_UNAVAILABLE",
        504: "GATEWAY_TIMEOUT"
    }
    
    error_code = error_code_map.get(exc.status_code, "HTTP_ERROR")
    
    return JSONResponse(
        status_code=exc.status_code,
        content=create_error_response(
            error_code=error_code,
            message=exc.detail,
            status_code=exc.status_code,
            request_id=getattr(request.state, "request_id", None)
        )
    )


async def general_exception_handler(request: Request, exc: Exception):
    """
    Handle general exceptions.
    
    Args:
        request: FastAPI request object
        exc: Exception instance
        
    Returns:
        JSONResponse with generic error details
    """
    logger.error(f"Unhandled exception: {exc}", extra={
        "path": request.url.path,
        "method": request.method,
        "traceback": traceback.format_exc()
    })
    
    # Don't expose internal errors in production
    message = "An unexpected error occurred"
    details = None
    
    # Include details in debug mode
    if hasattr(request.app.state, "debug") and request.app.state.debug:
        message = str(exc)
        details = {
            "exception_type": type(exc).__name__,
            "traceback": traceback.format_exc()
        }
    
    return JSONResponse(
        status_code=500,
        content=create_error_response(
            error_code="INTERNAL_SERVER_ERROR",
            message=message,
            status_code=500,
            details=details,
            request_id=getattr(request.state, "request_id", None)
        )
    )


async def starlette_http_exception_handler(request: Request, exc: StarletteHTTPException):
    """
    Handle Starlette HTTP exceptions.
    
    Args:
        request: FastAPI request object
        exc: Starlette HTTP exception instance
        
    Returns:
        JSONResponse with HTTP error details
    """
    logger.warning(f"Starlette HTTP exception: {exc.detail}", extra={
        "status_code": exc.status_code,
        "path": request.url.path,
        "method": request.method
    })
    
    return JSONResponse(
        status_code=exc.status_code,
        content=create_error_response(
            error_code="HTTP_ERROR",
            message=exc.detail,
            status_code=exc.status_code,
            request_id=getattr(request.state, "request_id", None)
        )
    )


def register_exception_handlers(app: FastAPI):
    """
    Register all exception handlers with the FastAPI application.
    
    Args:
        app: FastAPI application instance
    """
    # Custom exception handlers
    app.add_exception_handler(RomanticCompanionException, romantic_companion_exception_handler)
    app.add_exception_handler(AuthenticationException, romantic_companion_exception_handler)
    app.add_exception_handler(AuthorizationException, romantic_companion_exception_handler)
    app.add_exception_handler(ValidationException, romantic_companion_exception_handler)
    app.add_exception_handler(NotFoundException, romantic_companion_exception_handler)
    app.add_exception_handler(ConflictException, romantic_companion_exception_handler)
    app.add_exception_handler(RateLimitException, romantic_companion_exception_handler)
    app.add_exception_handler(DatabaseException, romantic_companion_exception_handler)
    app.add_exception_handler(ExternalServiceException, romantic_companion_exception_handler)
    app.add_exception_handler(BusinessLogicException, romantic_companion_exception_handler)
    app.add_exception_handler(ConfigurationException, romantic_companion_exception_handler)
    app.add_exception_handler(SecurityException, romantic_companion_exception_handler)
    
    # Standard exception handlers
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(HTTPException, http_exception_handler)
    app.add_exception_handler(StarletteHTTPException, starlette_http_exception_handler)
    app.add_exception_handler(Exception, general_exception_handler)
    
    logger.info("Exception handlers registered successfully")


class ExceptionMiddleware:
    """Middleware for exception handling and logging."""
    
    def __init__(self, app):
        self.app = app
    
    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return
        
        # Generate request ID for tracking
        import uuid
        request_id = str(uuid.uuid4())
        
        # Add request ID to scope
        scope["state"] = getattr(scope, "state", {})
        scope["state"]["request_id"] = request_id
        
        try:
            await self.app(scope, receive, send)
        except Exception as e:
            logger.error(f"Exception in middleware: {e}", extra={
                "request_id": request_id,
                "path": scope.get("path", "unknown"),
                "method": scope.get("method", "unknown"),
                "traceback": traceback.format_exc()
            })
            
            # Create error response
            response = JSONResponse(
                status_code=500,
                content=create_error_response(
                    error_code="INTERNAL_SERVER_ERROR",
                    message="An unexpected error occurred",
                    status_code=500,
                    request_id=request_id
                )
            )
            
            await response(scope, receive, send)


def create_error_context(
    request: Request,
    exc: Exception,
    additional_context: Dict[str, Any] = None
) -> Dict[str, Any]:
    """
    Create error context for logging and monitoring.
    
    Args:
        request: FastAPI request object
        exc: Exception instance
        additional_context: Additional context information
        
    Returns:
        Dict containing error context
    """
    context = {
        "timestamp": datetime.utcnow().isoformat(),
        "path": request.url.path,
        "method": request.method,
        "client_ip": request.client.host if request.client else "unknown",
        "user_agent": request.headers.get("user-agent", "unknown"),
        "exception_type": type(exc).__name__,
        "exception_message": str(exc),
        "request_id": getattr(request.state, "request_id", None)
    }
    
    if additional_context:
        context.update(additional_context)
    
    return context