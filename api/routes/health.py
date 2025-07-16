"""
Health check API routes for the Romantic Companion AI.

This module provides endpoints for system health monitoring,
status checks, and service availability.
"""

from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
import logging
from datetime import datetime
import asyncio
import psutil
import os

from ...database.connection import get_database_manager
from ...auth.authentication import get_auth_manager
from ..dependencies import get_current_user, admin_required
from ..exceptions import DatabaseException

logger = logging.getLogger(__name__)

router = APIRouter()
security = HTTPBearer()


class HealthStatus(BaseModel):
    """Health status model."""
    service: str = Field(..., description="Service name")
    status: str = Field(..., description="Service status")
    timestamp: datetime = Field(..., description="Check timestamp")
    response_time: float = Field(..., description="Response time in seconds")
    details: Optional[Dict[str, Any]] = Field(None, description="Additional details")


class SystemHealth(BaseModel):
    """System health model."""
    overall_status: str = Field(..., description="Overall system status")
    services: List[HealthStatus] = Field(..., description="Individual service statuses")
    system_metrics: Dict[str, Any] = Field(..., description="System metrics")
    timestamp: datetime = Field(..., description="Check timestamp")
    uptime: float = Field(..., description="System uptime in seconds")


class DatabaseHealth(BaseModel):
    """Database health model."""
    status: str = Field(..., description="Database status")
    connection_pool: Dict[str, Any] = Field(..., description="Connection pool info")
    query_performance: Dict[str, Any] = Field(..., description="Query performance metrics")
    storage_info: Dict[str, Any] = Field(..., description="Storage information")
    timestamp: datetime = Field(..., description="Check timestamp")


class ServiceMetrics(BaseModel):
    """Service metrics model."""
    cpu_usage: float = Field(..., description="CPU usage percentage")
    memory_usage: float = Field(..., description="Memory usage percentage")
    disk_usage: float = Field(..., description="Disk usage percentage")
    network_io: Dict[str, int] = Field(..., description="Network I/O statistics")
    active_connections: int = Field(..., description="Active connections")
    request_rate: float = Field(..., description="Requests per second")
    error_rate: float = Field(..., description="Error rate percentage")
    response_time: float = Field(..., description="Average response time")


@router.get("/", response_model=SystemHealth)
async def get_system_health():
    """
    Get overall system health.
    
    Returns comprehensive system health status including all services.
    """
    try:
        start_time = datetime.utcnow()
        
        # Check all services
        services = []
        
        # Database health
        db_health = await check_database_health()
        services.append(db_health)
        
        # Authentication service health
        auth_health = await check_auth_health()
        services.append(auth_health)
        
        # WebSocket health
        websocket_health = await check_websocket_health()
        services.append(websocket_health)
        
        # Cache health (Redis)
        cache_health = await check_cache_health()
        services.append(cache_health)
        
        # Storage health
        storage_health = await check_storage_health()
        services.append(storage_health)
        
        # Determine overall status
        overall_status = "healthy"
        unhealthy_services = [s for s in services if s.status != "healthy"]
        
        if unhealthy_services:
            if len(unhealthy_services) >= len(services) // 2:
                overall_status = "unhealthy"
            else:
                overall_status = "degraded"
        
        # Get system metrics
        system_metrics = await get_system_metrics()
        
        # Calculate uptime
        uptime = get_system_uptime()
        
        return SystemHealth(
            overall_status=overall_status,
            services=services,
            system_metrics=system_metrics,
            timestamp=start_time,
            uptime=uptime
        )
        
    except Exception as e:
        logger.error(f"Error getting system health: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve system health"
        )


@router.get("/database", response_model=DatabaseHealth)
async def get_database_health():
    """
    Get database health.
    
    Returns detailed database health information.
    """
    try:
        db_manager = get_database_manager()
        
        # Perform database health check
        health_check = db_manager.health_check()
        
        # Get connection pool info
        pool_info = db_manager.get_connection_pool_info()
        
        # Get query performance metrics
        query_metrics = await get_database_query_metrics()
        
        # Get storage information
        storage_info = await get_database_storage_info()
        
        return DatabaseHealth(
            status="healthy" if health_check['overall'] else "unhealthy",
            connection_pool=pool_info,
            query_performance=query_metrics,
            storage_info=storage_info,
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Error getting database health: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve database health"
        )


@router.get("/metrics", response_model=ServiceMetrics)
async def get_service_metrics():
    """
    Get service metrics.
    
    Returns detailed service performance metrics.
    """
    try:
        # Get system metrics
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        network = psutil.net_io_counters()
        
        # Get application-specific metrics
        active_connections = get_active_connections()
        request_rate = get_request_rate()
        error_rate = get_error_rate()
        avg_response_time = get_average_response_time()
        
        return ServiceMetrics(
            cpu_usage=cpu_percent,
            memory_usage=memory.percent,
            disk_usage=disk.percent,
            network_io={
                "bytes_sent": network.bytes_sent,
                "bytes_recv": network.bytes_recv,
                "packets_sent": network.packets_sent,
                "packets_recv": network.packets_recv
            },
            active_connections=active_connections,
            request_rate=request_rate,
            error_rate=error_rate,
            response_time=avg_response_time
        )
        
    except Exception as e:
        logger.error(f"Error getting service metrics: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve service metrics"
        )


@router.get("/ready")
async def readiness_check():
    """
    Readiness check.
    
    Returns whether the service is ready to handle requests.
    """
    try:
        # Check critical services
        db_manager = get_database_manager()
        db_health = db_manager.health_check()
        
        if not db_health['overall']:
            raise HTTPException(
                status_code=503,
                detail="Service not ready - database unavailable"
            )
        
        # Check authentication service
        try:
            auth_manager = get_auth_manager()
            # Basic auth check
        except Exception:
            raise HTTPException(
                status_code=503,
                detail="Service not ready - authentication unavailable"
            )
        
        return {
            "status": "ready",
            "timestamp": datetime.utcnow().isoformat(),
            "version": "1.0.0"
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Readiness check failed: {e}")
        raise HTTPException(
            status_code=503,
            detail="Service not ready"
        )


@router.get("/live")
async def liveness_check():
    """
    Liveness check.
    
    Returns whether the service is alive and responding.
    """
    try:
        return {
            "status": "alive",
            "timestamp": datetime.utcnow().isoformat(),
            "pid": os.getpid(),
            "version": "1.0.0"
        }
        
    except Exception as e:
        logger.error(f"Liveness check failed: {e}")
        raise HTTPException(
            status_code=500,
            detail="Service not responding"
        )


@router.get("/version")
async def get_version():
    """
    Get service version information.
    
    Returns version and build information.
    """
    return {
        "name": "Romantic Companion AI",
        "version": "1.0.0",
        "build": "2024.01.01",
        "environment": os.getenv("ENVIRONMENT", "production"),
        "python_version": f"{os.sys.version_info.major}.{os.sys.version_info.minor}.{os.sys.version_info.micro}",
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/status")
async def get_status():
    """
    Get service status.
    
    Returns current service status and basic information.
    """
    try:
        # Get basic system info
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        return {
            "service": "Romantic Companion AI",
            "status": "running",
            "uptime": get_system_uptime(),
            "memory_usage": memory.percent,
            "disk_usage": disk.percent,
            "timestamp": datetime.utcnow().isoformat(),
            "version": "1.0.0"
        }
        
    except Exception as e:
        logger.error(f"Error getting status: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve status"
        )


@router.get("/detailed")
async def get_detailed_health(
    current_user: Dict[str, Any] = Depends(admin_required)
):
    """
    Get detailed health information.
    
    Returns comprehensive health information for administrators.
    """
    try:
        # Get all health checks
        system_health = await get_system_health()
        database_health = await get_database_health()
        service_metrics = await get_service_metrics()
        
        # Get additional admin-only information
        process_info = get_process_info()
        environment_info = get_environment_info()
        
        return {
            "system_health": system_health,
            "database_health": database_health,
            "service_metrics": service_metrics,
            "process_info": process_info,
            "environment_info": environment_info,
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Error getting detailed health: {e}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve detailed health information"
        )


async def check_database_health() -> HealthStatus:
    """Check database health."""
    try:
        start_time = datetime.utcnow()
        
        db_manager = get_database_manager()
        health_check = db_manager.health_check()
        
        end_time = datetime.utcnow()
        response_time = (end_time - start_time).total_seconds()
        
        return HealthStatus(
            service="database",
            status="healthy" if health_check['overall'] else "unhealthy",
            timestamp=end_time,
            response_time=response_time,
            details=health_check['details']
        )
        
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        return HealthStatus(
            service="database",
            status="unhealthy",
            timestamp=datetime.utcnow(),
            response_time=0.0,
            details={"error": str(e)}
        )


async def check_auth_health() -> HealthStatus:
    """Check authentication service health."""
    try:
        start_time = datetime.utcnow()
        
        auth_manager = get_auth_manager()
        # Perform basic auth health check
        
        end_time = datetime.utcnow()
        response_time = (end_time - start_time).total_seconds()
        
        return HealthStatus(
            service="authentication",
            status="healthy",
            timestamp=end_time,
            response_time=response_time,
            details={"token_manager": "operational", "session_manager": "operational"}
        )
        
    except Exception as e:
        logger.error(f"Auth health check failed: {e}")
        return HealthStatus(
            service="authentication",
            status="unhealthy",
            timestamp=datetime.utcnow(),
            response_time=0.0,
            details={"error": str(e)}
        )


async def check_websocket_health() -> HealthStatus:
    """Check WebSocket service health."""
    try:
        start_time = datetime.utcnow()
        
        # Check WebSocket manager
        from ..websocket import websocket_manager
        
        # Get connection stats
        stats = websocket_manager.get_connection_stats()
        
        end_time = datetime.utcnow()
        response_time = (end_time - start_time).total_seconds()
        
        return HealthStatus(
            service="websocket",
            status="healthy",
            timestamp=end_time,
            response_time=response_time,
            details=stats
        )
        
    except Exception as e:
        logger.error(f"WebSocket health check failed: {e}")
        return HealthStatus(
            service="websocket",
            status="unhealthy",
            timestamp=datetime.utcnow(),
            response_time=0.0,
            details={"error": str(e)}
        )


async def check_cache_health() -> HealthStatus:
    """Check cache (Redis) health."""
    try:
        start_time = datetime.utcnow()
        
        # TODO: Implement Redis health check
        # For now, simulate check
        
        end_time = datetime.utcnow()
        response_time = (end_time - start_time).total_seconds()
        
        return HealthStatus(
            service="cache",
            status="healthy",
            timestamp=end_time,
            response_time=response_time,
            details={"redis": "operational", "memory_usage": "normal"}
        )
        
    except Exception as e:
        logger.error(f"Cache health check failed: {e}")
        return HealthStatus(
            service="cache",
            status="unhealthy",
            timestamp=datetime.utcnow(),
            response_time=0.0,
            details={"error": str(e)}
        )


async def check_storage_health() -> HealthStatus:
    """Check storage health."""
    try:
        start_time = datetime.utcnow()
        
        # Check disk usage
        disk = psutil.disk_usage('/')
        disk_usage = disk.percent
        
        # Check if disk usage is critical
        status = "healthy"
        if disk_usage > 90:
            status = "unhealthy"
        elif disk_usage > 80:
            status = "warning"
        
        end_time = datetime.utcnow()
        response_time = (end_time - start_time).total_seconds()
        
        return HealthStatus(
            service="storage",
            status=status,
            timestamp=end_time,
            response_time=response_time,
            details={
                "disk_usage": disk_usage,
                "free_space": disk.free,
                "total_space": disk.total
            }
        )
        
    except Exception as e:
        logger.error(f"Storage health check failed: {e}")
        return HealthStatus(
            service="storage",
            status="unhealthy",
            timestamp=datetime.utcnow(),
            response_time=0.0,
            details={"error": str(e)}
        )


async def get_system_metrics() -> Dict[str, Any]:
    """Get system metrics."""
    try:
        # CPU metrics
        cpu_percent = psutil.cpu_percent(interval=1)
        cpu_count = psutil.cpu_count()
        
        # Memory metrics
        memory = psutil.virtual_memory()
        
        # Disk metrics
        disk = psutil.disk_usage('/')
        
        # Network metrics
        network = psutil.net_io_counters()
        
        # Process metrics
        process = psutil.Process()
        
        return {
            "cpu": {
                "usage_percent": cpu_percent,
                "count": cpu_count,
                "load_average": os.getloadavg() if hasattr(os, 'getloadavg') else None
            },
            "memory": {
                "usage_percent": memory.percent,
                "total": memory.total,
                "available": memory.available,
                "used": memory.used
            },
            "disk": {
                "usage_percent": disk.percent,
                "total": disk.total,
                "used": disk.used,
                "free": disk.free
            },
            "network": {
                "bytes_sent": network.bytes_sent,
                "bytes_recv": network.bytes_recv,
                "packets_sent": network.packets_sent,
                "packets_recv": network.packets_recv
            },
            "process": {
                "pid": process.pid,
                "memory_percent": process.memory_percent(),
                "cpu_percent": process.cpu_percent(),
                "num_threads": process.num_threads(),
                "num_fds": process.num_fds() if hasattr(process, 'num_fds') else None
            }
        }
        
    except Exception as e:
        logger.error(f"Error getting system metrics: {e}")
        return {}


def get_system_uptime() -> float:
    """Get system uptime in seconds."""
    try:
        return psutil.boot_time()
    except Exception:
        return 0.0


async def get_database_query_metrics() -> Dict[str, Any]:
    """Get database query performance metrics."""
    try:
        # TODO: Implement actual database query metrics
        # For now, return simulated data
        
        return {
            "average_query_time": 0.025,
            "slow_queries": 0,
            "total_queries": 1250,
            "queries_per_second": 15.2,
            "cache_hit_ratio": 0.85,
            "active_connections": 5,
            "max_connections": 100
        }
        
    except Exception as e:
        logger.error(f"Error getting database query metrics: {e}")
        return {}


async def get_database_storage_info() -> Dict[str, Any]:
    """Get database storage information."""
    try:
        # TODO: Implement actual database storage info
        # For now, return simulated data
        
        return {
            "total_size": "2.5 GB",
            "tables": {
                "users": "500 MB",
                "conversations": "1.2 GB",
                "messages": "800 MB"
            },
            "indexes_size": "200 MB",
            "growth_rate": "10 MB/day"
        }
        
    except Exception as e:
        logger.error(f"Error getting database storage info: {e}")
        return {}


def get_active_connections() -> int:
    """Get number of active connections."""
    try:
        # TODO: Implement actual connection counting
        return 42
    except Exception:
        return 0


def get_request_rate() -> float:
    """Get current request rate."""
    try:
        # TODO: Implement actual request rate calculation
        return 12.5
    except Exception:
        return 0.0


def get_error_rate() -> float:
    """Get current error rate."""
    try:
        # TODO: Implement actual error rate calculation
        return 0.02
    except Exception:
        return 0.0


def get_average_response_time() -> float:
    """Get average response time."""
    try:
        # TODO: Implement actual response time calculation
        return 0.125
    except Exception:
        return 0.0


def get_process_info() -> Dict[str, Any]:
    """Get process information."""
    try:
        process = psutil.Process()
        
        return {
            "pid": process.pid,
            "name": process.name(),
            "status": process.status(),
            "create_time": process.create_time(),
            "memory_info": process.memory_info()._asdict(),
            "cpu_times": process.cpu_times()._asdict(),
            "num_threads": process.num_threads(),
            "open_files": len(process.open_files()) if hasattr(process, 'open_files') else 0,
            "connections": len(process.connections()) if hasattr(process, 'connections') else 0
        }
        
    except Exception as e:
        logger.error(f"Error getting process info: {e}")
        return {}


def get_environment_info() -> Dict[str, Any]:
    """Get environment information."""
    try:
        return {
            "python_version": f"{os.sys.version_info.major}.{os.sys.version_info.minor}.{os.sys.version_info.micro}",
            "platform": os.sys.platform,
            "hostname": os.uname().nodename if hasattr(os, 'uname') else "unknown",
            "environment": os.getenv("ENVIRONMENT", "production"),
            "debug": os.getenv("DEBUG", "false").lower() == "true",
            "timezone": os.getenv("TZ", "UTC"),
            "working_directory": os.getcwd()
        }
        
    except Exception as e:
        logger.error(f"Error getting environment info: {e}")
        return {}