"""
Database connection management for the Romantic Companion AI system.

This module provides database connection pooling, session management,
and database initialization utilities.
"""

import os
import logging
from contextlib import contextmanager
from typing import Generator, Optional, Dict, Any
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, scoped_session, Session
from sqlalchemy.pool import QueuePool
from sqlalchemy.exc import SQLAlchemyError, DisconnectionError
from sqlalchemy.engine import Engine
import redis
import pymongo
from pymongo import MongoClient
import asyncio
from contextlib import asynccontextmanager
import asyncpg
from motor.motor_asyncio import AsyncIOMotorClient

from .models import Base, DatabaseConfig, UserProfile, UserPreferences, RelationshipAffinity

# Configure logging
logger = logging.getLogger(__name__)


class DatabaseManager:
    """Manages database connections and sessions."""
    
    def __init__(self, config: DatabaseConfig = None):
        self.config = config or DatabaseConfig()
        self.engine: Optional[Engine] = None
        self.session_factory: Optional[sessionmaker] = None
        self.scoped_session_factory: Optional[scoped_session] = None
        self.redis_client: Optional[redis.Redis] = None
        self.mongo_client: Optional[MongoClient] = None
        self.async_mongo_client: Optional[AsyncIOMotorClient] = None
        
        # Connection pools
        self.async_pool: Optional[asyncpg.Pool] = None
        
        # Health check status
        self.is_healthy = False
        self.last_health_check = None
        
        # Initialize connections
        self._initialize_connections()
    
    def _initialize_connections(self):
        """Initialize all database connections."""
        try:
            # Initialize PostgreSQL
            self._initialize_postgresql()
            
            # Initialize Redis
            self._initialize_redis()
            
            # Initialize MongoDB
            self._initialize_mongodb()
            
            self.is_healthy = True
            logger.info("Database connections initialized successfully")
            
        except Exception as e:
            logger.error(f"Failed to initialize database connections: {e}")
            self.is_healthy = False
            raise
    
    def _initialize_postgresql(self):
        """Initialize PostgreSQL connection."""
        try:
            # Create engine with connection pooling
            self.engine = create_engine(
                self.config.database_url,
                poolclass=QueuePool,
                pool_size=self.config.pool_size,
                max_overflow=self.config.max_overflow,
                pool_timeout=self.config.pool_timeout,
                pool_recycle=self.config.pool_recycle,
                pool_pre_ping=True,  # Enable connection health checks
                echo=False  # Set to True for SQL query logging
            )
            
            # Add connection event listeners
            self._add_connection_listeners()
            
            # Create session factory
            self.session_factory = sessionmaker(
                bind=self.engine,
                autocommit=False,
                autoflush=False,
                expire_on_commit=False
            )
            
            # Create scoped session factory for thread safety
            self.scoped_session_factory = scoped_session(self.session_factory)
            
            # Test connection
            with self.engine.connect() as conn:
                conn.execute("SELECT 1")
            
            logger.info("PostgreSQL connection initialized")
            
        except Exception as e:
            logger.error(f"Failed to initialize PostgreSQL: {e}")
            raise
    
    def _initialize_redis(self):
        """Initialize Redis connection."""
        try:
            redis_url = os.getenv('REDIS_URL', 'redis://localhost:6379')
            self.redis_client = redis.from_url(
                redis_url,
                decode_responses=True,
                socket_timeout=5,
                socket_connect_timeout=5,
                health_check_interval=30
            )
            
            # Test connection
            self.redis_client.ping()
            
            logger.info("Redis connection initialized")
            
        except Exception as e:
            logger.error(f"Failed to initialize Redis: {e}")
            raise
    
    def _initialize_mongodb(self):
        """Initialize MongoDB connection."""
        try:
            mongodb_url = os.getenv('MONGODB_URL', 'mongodb://localhost:27017')
            
            # Synchronous client
            self.mongo_client = MongoClient(
                mongodb_url,
                serverSelectionTimeoutMS=5000,
                connectTimeoutMS=5000,
                socketTimeoutMS=5000
            )
            
            # Asynchronous client
            self.async_mongo_client = AsyncIOMotorClient(
                mongodb_url,
                serverSelectionTimeoutMS=5000,
                connectTimeoutMS=5000,
                socketTimeoutMS=5000
            )
            
            # Test connection
            self.mongo_client.admin.command('ping')
            
            logger.info("MongoDB connection initialized")
            
        except Exception as e:
            logger.error(f"Failed to initialize MongoDB: {e}")
            raise
    
    def _add_connection_listeners(self):
        """Add SQLAlchemy connection event listeners."""
        @event.listens_for(self.engine, "connect")
        def set_sqlite_pragma(dbapi_connection, connection_record):
            """Set database connection parameters."""
            if hasattr(dbapi_connection, 'execute'):
                # Set PostgreSQL connection parameters
                dbapi_connection.execute("SET timezone TO 'UTC'")
        
        @event.listens_for(self.engine, "checkout")
        def receive_checkout(dbapi_connection, connection_record, connection_proxy):
            """Handle connection checkout."""
            logger.debug("Connection checked out from pool")
        
        @event.listens_for(self.engine, "checkin")
        def receive_checkin(dbapi_connection, connection_record):
            """Handle connection checkin."""
            logger.debug("Connection checked in to pool")
        
        @event.listens_for(self.engine, "invalid")
        def receive_invalid(dbapi_connection, connection_record, exception):
            """Handle connection invalidation."""
            logger.warning(f"Connection invalidated: {exception}")
    
    @contextmanager
    def get_session(self) -> Generator[Session, None, None]:
        """Get a database session with automatic cleanup."""
        session = self.session_factory()
        try:
            yield session
            session.commit()
        except Exception as e:
            session.rollback()
            logger.error(f"Database session error: {e}")
            raise
        finally:
            session.close()
    
    def get_scoped_session(self) -> scoped_session:
        """Get a scoped session for thread-safe operations."""
        return self.scoped_session_factory()
    
    def remove_scoped_session(self):
        """Remove the current scoped session."""
        if self.scoped_session_factory:
            self.scoped_session_factory.remove()
    
    async def get_async_connection(self):
        """Get an async database connection."""
        if not self.async_pool:
            self.async_pool = await asyncpg.create_pool(
                self.config.database_url,
                min_size=5,
                max_size=20,
                command_timeout=30
            )
        
        return await self.async_pool.acquire()
    
    async def release_async_connection(self, connection):
        """Release an async database connection."""
        if self.async_pool:
            await self.async_pool.release(connection)
    
    @asynccontextmanager
    async def async_connection(self):
        """Async context manager for database connections."""
        connection = await self.get_async_connection()
        try:
            yield connection
        finally:
            await self.release_async_connection(connection)
    
    def get_redis_client(self) -> redis.Redis:
        """Get Redis client."""
        if not self.redis_client:
            self._initialize_redis()
        return self.redis_client
    
    def get_mongo_client(self) -> MongoClient:
        """Get MongoDB client."""
        if not self.mongo_client:
            self._initialize_mongodb()
        return self.mongo_client
    
    def get_async_mongo_client(self) -> AsyncIOMotorClient:
        """Get async MongoDB client."""
        if not self.async_mongo_client:
            self._initialize_mongodb()
        return self.async_mongo_client
    
    def health_check(self) -> Dict[str, Any]:
        """Perform health check on all database connections."""
        health_status = {
            'overall': True,
            'postgresql': False,
            'redis': False,
            'mongodb': False,
            'details': {}
        }
        
        # Check PostgreSQL
        try:
            with self.get_session() as session:
                session.execute("SELECT 1")
            health_status['postgresql'] = True
            health_status['details']['postgresql'] = 'Connected'
        except Exception as e:
            health_status['postgresql'] = False
            health_status['details']['postgresql'] = str(e)
            health_status['overall'] = False
        
        # Check Redis
        try:
            self.redis_client.ping()
            health_status['redis'] = True
            health_status['details']['redis'] = 'Connected'
        except Exception as e:
            health_status['redis'] = False
            health_status['details']['redis'] = str(e)
            health_status['overall'] = False
        
        # Check MongoDB
        try:
            self.mongo_client.admin.command('ping')
            health_status['mongodb'] = True
            health_status['details']['mongodb'] = 'Connected'
        except Exception as e:
            health_status['mongodb'] = False
            health_status['details']['mongodb'] = str(e)
            health_status['overall'] = False
        
        self.is_healthy = health_status['overall']
        self.last_health_check = datetime.now()
        
        return health_status
    
    def create_tables(self):
        """Create all database tables."""
        try:
            Base.metadata.create_all(bind=self.engine)
            logger.info("Database tables created successfully")
        except Exception as e:
            logger.error(f"Failed to create database tables: {e}")
            raise
    
    def drop_tables(self):
        """Drop all database tables."""
        try:
            Base.metadata.drop_all(bind=self.engine)
            logger.info("Database tables dropped successfully")
        except Exception as e:
            logger.error(f"Failed to drop database tables: {e}")
            raise
    
    def close_connections(self):
        """Close all database connections."""
        try:
            if self.scoped_session_factory:
                self.scoped_session_factory.remove()
            
            if self.engine:
                self.engine.dispose()
            
            if self.redis_client:
                self.redis_client.close()
            
            if self.mongo_client:
                self.mongo_client.close()
            
            if self.async_mongo_client:
                self.async_mongo_client.close()
            
            if self.async_pool:
                asyncio.create_task(self.async_pool.close())
            
            logger.info("All database connections closed")
            
        except Exception as e:
            logger.error(f"Error closing database connections: {e}")
    
    def get_connection_stats(self) -> Dict[str, Any]:
        """Get connection pool statistics."""
        stats = {}
        
        if self.engine and hasattr(self.engine.pool, 'size'):
            pool = self.engine.pool
            stats['postgresql'] = {
                'pool_size': pool.size(),
                'checked_in': pool.checkedin(),
                'checked_out': pool.checkedout(),
                'overflow': pool.overflow(),
                'invalid': pool.invalid()
            }
        
        if self.redis_client:
            try:
                info = self.redis_client.connection_pool.connection_kwargs
                stats['redis'] = {
                    'host': info.get('host'),
                    'port': info.get('port'),
                    'db': info.get('db', 0)
                }
            except Exception:
                stats['redis'] = {'status': 'unknown'}
        
        if self.mongo_client:
            try:
                stats['mongodb'] = {
                    'nodes': str(self.mongo_client.nodes),
                    'primary': str(self.mongo_client.primary)
                }
            except Exception:
                stats['mongodb'] = {'status': 'unknown'}
        
        return stats


# Global database manager instance
_db_manager: Optional[DatabaseManager] = None


def get_database_manager() -> DatabaseManager:
    """Get the global database manager instance."""
    global _db_manager
    if _db_manager is None:
        _db_manager = DatabaseManager()
    return _db_manager


def initialize_database(config: DatabaseConfig = None):
    """Initialize the database with the given configuration."""
    global _db_manager
    _db_manager = DatabaseManager(config)
    return _db_manager


def get_db_session():
    """Get a database session (for dependency injection)."""
    db_manager = get_database_manager()
    return db_manager.get_session()


def get_redis_client():
    """Get Redis client (for dependency injection)."""
    db_manager = get_database_manager()
    return db_manager.get_redis_client()


def get_mongo_client():
    """Get MongoDB client (for dependency injection)."""
    db_manager = get_database_manager()
    return db_manager.get_mongo_client()


class DatabaseTransaction:
    """Context manager for database transactions."""
    
    def __init__(self, session: Session):
        self.session = session
        self.transaction = None
    
    def __enter__(self):
        self.transaction = self.session.begin()
        return self.session
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type is not None:
            self.transaction.rollback()
        else:
            self.transaction.commit()


class AsyncDatabaseTransaction:
    """Async context manager for database transactions."""
    
    def __init__(self, connection):
        self.connection = connection
        self.transaction = None
    
    async def __aenter__(self):
        self.transaction = self.connection.transaction()
        await self.transaction.start()
        return self.connection
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if exc_type is not None:
            await self.transaction.rollback()
        else:
            await self.transaction.commit()


def with_database_transaction(func):
    """Decorator for database transactions."""
    def wrapper(*args, **kwargs):
        db_manager = get_database_manager()
        with db_manager.get_session() as session:
            with DatabaseTransaction(session):
                return func(session, *args, **kwargs)
    return wrapper


def with_async_database_transaction(func):
    """Decorator for async database transactions."""
    async def wrapper(*args, **kwargs):
        db_manager = get_database_manager()
        async with db_manager.async_connection() as connection:
            async with AsyncDatabaseTransaction(connection):
                return await func(connection, *args, **kwargs)
    return wrapper


# Database utilities
def execute_raw_sql(sql: str, params: tuple = None) -> Any:
    """Execute raw SQL query."""
    db_manager = get_database_manager()
    with db_manager.get_session() as session:
        result = session.execute(sql, params or ())
        return result.fetchall()


async def execute_raw_sql_async(sql: str, params: tuple = None) -> Any:
    """Execute raw SQL query asynchronously."""
    db_manager = get_database_manager()
    async with db_manager.async_connection() as connection:
        return await connection.fetch(sql, *(params or ()))


def cache_query_result(key: str, result: Any, ttl: int = 3600):
    """Cache query result in Redis."""
    try:
        redis_client = get_redis_client()
        redis_client.setex(key, ttl, json.dumps(result, default=str))
    except Exception as e:
        logger.error(f"Failed to cache query result: {e}")


def get_cached_query_result(key: str) -> Optional[Any]:
    """Get cached query result from Redis."""
    try:
        redis_client = get_redis_client()
        cached_result = redis_client.get(key)
        if cached_result:
            return json.loads(cached_result)
    except Exception as e:
        logger.error(f"Failed to get cached query result: {e}")
    return None


def invalidate_cache_pattern(pattern: str):
    """Invalidate cache entries matching pattern."""
    try:
        redis_client = get_redis_client()
        keys = redis_client.keys(pattern)
        if keys:
            redis_client.delete(*keys)
    except Exception as e:
        logger.error(f"Failed to invalidate cache pattern: {e}")


# Migration utilities
def run_database_migrations():
    """Run database migrations."""
    try:
        # This would integrate with Alembic for proper migrations
        # For now, just create tables
        db_manager = get_database_manager()
        db_manager.create_tables()
        logger.info("Database migrations completed")
    except Exception as e:
        logger.error(f"Database migration failed: {e}")
        raise


def backup_database():
    """Create database backup."""
    try:
        # This would implement database backup logic
        # For now, just log the operation
        logger.info("Database backup would be created here")
    except Exception as e:
        logger.error(f"Database backup failed: {e}")
        raise


def restore_database(backup_file: str):
    """Restore database from backup."""
    try:
        # This would implement database restore logic
        # For now, just log the operation
        logger.info(f"Database would be restored from {backup_file}")
    except Exception as e:
        logger.error(f"Database restore failed: {e}")
        raise


# Cleanup utilities
def cleanup_expired_sessions():
    """Clean up expired session tokens."""
    try:
        db_manager = get_database_manager()
        with db_manager.get_session() as session:
            from datetime import datetime
            from .models import SessionToken
            
            expired_count = session.query(SessionToken).filter(
                SessionToken.expires_at < datetime.now()
            ).delete()
            
            session.commit()
            logger.info(f"Cleaned up {expired_count} expired sessions")
            
    except Exception as e:
        logger.error(f"Failed to cleanup expired sessions: {e}")


def cleanup_old_audit_logs(days: int = 365):
    """Clean up old audit logs."""
    try:
        db_manager = get_database_manager()
        with db_manager.get_session() as session:
            from datetime import datetime, timedelta
            from .models import UserAuditLog
            
            cutoff_date = datetime.now() - timedelta(days=days)
            deleted_count = session.query(UserAuditLog).filter(
                UserAuditLog.timestamp < cutoff_date
            ).delete()
            
            session.commit()
            logger.info(f"Cleaned up {deleted_count} old audit logs")
            
    except Exception as e:
        logger.error(f"Failed to cleanup old audit logs: {e}")


# Export public interface
__all__ = [
    'DatabaseManager', 'DatabaseConfig', 'DatabaseTransaction', 
    'AsyncDatabaseTransaction', 'get_database_manager', 'initialize_database',
    'get_db_session', 'get_redis_client', 'get_mongo_client',
    'with_database_transaction', 'with_async_database_transaction',
    'execute_raw_sql', 'execute_raw_sql_async', 'cache_query_result',
    'get_cached_query_result', 'invalidate_cache_pattern',
    'run_database_migrations', 'backup_database', 'restore_database',
    'cleanup_expired_sessions', 'cleanup_old_audit_logs'
]