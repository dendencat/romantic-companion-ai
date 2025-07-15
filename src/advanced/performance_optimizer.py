"""
Performance Optimization System for the Romantic Companion AI.

This module provides comprehensive performance optimization capabilities including
response caching, parallel processing, memory optimization, database optimization,
and network optimization for enhanced system performance and scalability.
"""

from typing import Dict, List, Optional, Tuple, Any, Union, Callable, Awaitable
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import asyncio
import threading
import hashlib
import json
import zlib
import gzip
import time
import weakref
import gc
from collections import defaultdict, deque, OrderedDict
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor
import psutil
import functools
import pickle


class CacheType(Enum):
    """Types of caching strategies."""
    MEMORY = "memory"
    DISK = "disk"
    HYBRID = "hybrid"
    DISTRIBUTED = "distributed"


class OptimizationLevel(Enum):
    """Performance optimization levels."""
    BASIC = "basic"
    STANDARD = "standard"
    AGGRESSIVE = "aggressive"
    MAXIMUM = "maximum"


class ProcessingPriority(Enum):
    """Processing priority levels."""
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass
class CacheEntry:
    """Represents a cached entry."""
    key: str
    value: Any
    created_at: datetime
    last_accessed: datetime
    access_count: int = 0
    expiry_time: Optional[datetime] = None
    size_bytes: int = 0
    priority: int = 1
    
    def is_expired(self) -> bool:
        """Check if cache entry is expired."""
        if self.expiry_time is None:
            return False
        return datetime.now() > self.expiry_time
    
    def touch(self):
        """Update last accessed time and increment access count."""
        self.last_accessed = datetime.now()
        self.access_count += 1
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "key": self.key,
            "value": self.value,
            "created_at": self.created_at.isoformat(),
            "last_accessed": self.last_accessed.isoformat(),
            "access_count": self.access_count,
            "expiry_time": self.expiry_time.isoformat() if self.expiry_time else None,
            "size_bytes": self.size_bytes,
            "priority": self.priority
        }


@dataclass
class PerformanceMetrics:
    """Performance metrics for optimization."""
    response_time: float
    memory_usage: float
    cpu_usage: float
    cache_hit_rate: float
    throughput: float
    error_rate: float
    active_connections: int
    queue_size: int
    timestamp: datetime = field(default_factory=datetime.now)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "response_time": self.response_time,
            "memory_usage": self.memory_usage,
            "cpu_usage": self.cpu_usage,
            "cache_hit_rate": self.cache_hit_rate,
            "throughput": self.throughput,
            "error_rate": self.error_rate,
            "active_connections": self.active_connections,
            "queue_size": self.queue_size,
            "timestamp": self.timestamp.isoformat()
        }


@dataclass
class OptimizationConfig:
    """Configuration for performance optimization."""
    cache_size_mb: int = 100
    cache_ttl_seconds: int = 3600
    max_concurrent_tasks: int = 10
    enable_compression: bool = True
    compression_level: int = 6
    memory_threshold: float = 0.8
    cleanup_interval: int = 300
    prefetch_enabled: bool = True
    batch_size: int = 50
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for serialization."""
        return {
            "cache_size_mb": self.cache_size_mb,
            "cache_ttl_seconds": self.cache_ttl_seconds,
            "max_concurrent_tasks": self.max_concurrent_tasks,
            "enable_compression": self.enable_compression,
            "compression_level": self.compression_level,
            "memory_threshold": self.memory_threshold,
            "cleanup_interval": self.cleanup_interval,
            "prefetch_enabled": self.prefetch_enabled,
            "batch_size": self.batch_size
        }


class IntelligentCache:
    """Intelligent caching system with multiple strategies."""
    
    def __init__(self, config: OptimizationConfig):
        self.config = config
        self.cache_data: Dict[str, CacheEntry] = OrderedDict()
        self.cache_stats = {
            "hits": 0,
            "misses": 0,
            "evictions": 0,
            "size_bytes": 0
        }
        self.access_patterns = defaultdict(list)
        self.cache_lock = threading.RLock()
        
        # Start background cleanup
        self.cleanup_thread = threading.Thread(target=self._background_cleanup, daemon=True)
        self.cleanup_thread.start()
    
    def get(self, key: str, default=None) -> Any:
        """Get value from cache."""
        with self.cache_lock:
            if key in self.cache_data:
                entry = self.cache_data[key]
                
                # Check if expired
                if entry.is_expired():
                    self._remove_entry(key)
                    self.cache_stats["misses"] += 1
                    return default
                
                # Update access info
                entry.touch()
                self.cache_stats["hits"] += 1
                
                # Move to end (LRU)
                self.cache_data.move_to_end(key)
                
                # Record access pattern
                self.access_patterns[key].append(datetime.now())
                
                return entry.value
            
            self.cache_stats["misses"] += 1
            return default
    
    def set(self, key: str, value: Any, ttl: Optional[int] = None, priority: int = 1) -> bool:
        """Set value in cache."""
        with self.cache_lock:
            # Calculate entry size
            entry_size = self._calculate_size(value)
            
            # Check if we need to evict
            if self._should_evict(entry_size):
                self._evict_entries(entry_size)
            
            # Create cache entry
            expiry_time = None
            if ttl:
                expiry_time = datetime.now() + timedelta(seconds=ttl)
            elif self.config.cache_ttl_seconds:
                expiry_time = datetime.now() + timedelta(seconds=self.config.cache_ttl_seconds)
            
            entry = CacheEntry(
                key=key,
                value=value,
                created_at=datetime.now(),
                last_accessed=datetime.now(),
                expiry_time=expiry_time,
                size_bytes=entry_size,
                priority=priority
            )
            
            # Remove old entry if exists
            if key in self.cache_data:
                self._remove_entry(key)
            
            # Add new entry
            self.cache_data[key] = entry
            self.cache_stats["size_bytes"] += entry_size
            
            return True
    
    def delete(self, key: str) -> bool:
        """Delete entry from cache."""
        with self.cache_lock:
            if key in self.cache_data:
                self._remove_entry(key)
                return True
            return False
    
    def clear(self):
        """Clear all cache entries."""
        with self.cache_lock:
            self.cache_data.clear()
            self.cache_stats["size_bytes"] = 0
    
    def _calculate_size(self, value: Any) -> int:
        """Calculate size of value in bytes."""
        try:
            return len(pickle.dumps(value))
        except:
            return len(str(value).encode('utf-8'))
    
    def _should_evict(self, new_entry_size: int) -> bool:
        """Check if eviction is needed."""
        max_size_bytes = self.config.cache_size_mb * 1024 * 1024
        return (self.cache_stats["size_bytes"] + new_entry_size) > max_size_bytes
    
    def _evict_entries(self, needed_space: int):
        """Evict entries to make space."""
        evicted_space = 0
        
        # Sort by priority and LRU
        sorted_keys = sorted(
            self.cache_data.keys(),
            key=lambda k: (
                self.cache_data[k].priority,
                self.cache_data[k].last_accessed,
                -self.cache_data[k].access_count
            )
        )
        
        for key in sorted_keys:
            if evicted_space >= needed_space:
                break
            
            entry = self.cache_data[key]
            evicted_space += entry.size_bytes
            self._remove_entry(key)
    
    def _remove_entry(self, key: str):
        """Remove entry from cache."""
        if key in self.cache_data:
            entry = self.cache_data[key]
            self.cache_stats["size_bytes"] -= entry.size_bytes
            self.cache_stats["evictions"] += 1
            del self.cache_data[key]
    
    def _background_cleanup(self):
        """Background cleanup of expired entries."""
        while True:
            try:
                time.sleep(self.config.cleanup_interval)
                
                with self.cache_lock:
                    expired_keys = [
                        key for key, entry in self.cache_data.items()
                        if entry.is_expired()
                    ]
                    
                    for key in expired_keys:
                        self._remove_entry(key)
                
            except Exception as e:
                print(f"Cache cleanup error: {e}")
    
    def get_stats(self) -> Dict[str, Any]:
        """Get cache statistics."""
        total_requests = self.cache_stats["hits"] + self.cache_stats["misses"]
        hit_rate = self.cache_stats["hits"] / total_requests if total_requests > 0 else 0
        
        return {
            "hits": self.cache_stats["hits"],
            "misses": self.cache_stats["misses"],
            "hit_rate": hit_rate,
            "evictions": self.cache_stats["evictions"],
            "size_bytes": self.cache_stats["size_bytes"],
            "size_mb": self.cache_stats["size_bytes"] / (1024 * 1024),
            "entry_count": len(self.cache_data)
        }
    
    def get_hot_keys(self, limit: int = 10) -> List[Tuple[str, int]]:
        """Get most accessed keys."""
        sorted_entries = sorted(
            self.cache_data.items(),
            key=lambda x: x[1].access_count,
            reverse=True
        )
        
        return [(key, entry.access_count) for key, entry in sorted_entries[:limit]]


class ParallelProcessingManager:
    """Manages parallel processing of tasks."""
    
    def __init__(self, config: OptimizationConfig):
        self.config = config
        self.thread_pool = ThreadPoolExecutor(max_workers=config.max_concurrent_tasks)
        self.process_pool = ProcessPoolExecutor(max_workers=min(4, config.max_concurrent_tasks))
        
        self.task_queue = asyncio.Queue()
        self.active_tasks = {}
        self.completed_tasks = deque(maxlen=1000)
        self.task_stats = {
            "total_submitted": 0,
            "total_completed": 0,
            "total_failed": 0,
            "average_execution_time": 0
        }
        
        # Start task processor
        self.processor_task = None
        self.start_processor()
    
    def start_processor(self):
        """Start background task processor."""
        if self.processor_task is None or self.processor_task.done():
            self.processor_task = asyncio.create_task(self._process_tasks())
    
    async def _process_tasks(self):
        """Process tasks from queue."""
        while True:
            try:
                task_info = await self.task_queue.get()
                
                # Execute task
                await self._execute_task(task_info)
                
                # Mark as done
                self.task_queue.task_done()
                
            except asyncio.CancelledError:
                break
            except Exception as e:
                print(f"Task processing error: {e}")
    
    async def _execute_task(self, task_info: Dict[str, Any]):
        """Execute a single task."""
        task_id = task_info["id"]
        func = task_info["function"]
        args = task_info.get("args", [])
        kwargs = task_info.get("kwargs", {})
        priority = task_info.get("priority", ProcessingPriority.NORMAL)
        use_process = task_info.get("use_process", False)
        
        start_time = time.time()
        
        try:
            # Add to active tasks
            self.active_tasks[task_id] = {
                "start_time": start_time,
                "priority": priority,
                "function": func.__name__ if hasattr(func, '__name__') else str(func)
            }
            
            # Execute task
            loop = asyncio.get_event_loop()
            
            if use_process:
                result = await loop.run_in_executor(
                    self.process_pool, func, *args, **kwargs
                )
            else:
                result = await loop.run_in_executor(
                    self.thread_pool, func, *args, **kwargs
                )
            
            # Record completion
            execution_time = time.time() - start_time
            self.completed_tasks.append({
                "task_id": task_id,
                "execution_time": execution_time,
                "success": True,
                "result": result,
                "completed_at": datetime.now()
            })
            
            self.task_stats["total_completed"] += 1
            self._update_average_execution_time(execution_time)
            
        except Exception as e:
            # Record failure
            execution_time = time.time() - start_time
            self.completed_tasks.append({
                "task_id": task_id,
                "execution_time": execution_time,
                "success": False,
                "error": str(e),
                "completed_at": datetime.now()
            })
            
            self.task_stats["total_failed"] += 1
            
        finally:
            # Remove from active tasks
            if task_id in self.active_tasks:
                del self.active_tasks[task_id]
    
    async def submit_task(self, func: Callable, *args, priority: ProcessingPriority = ProcessingPriority.NORMAL,
                         use_process: bool = False, **kwargs) -> str:
        """Submit task for parallel execution."""
        task_id = f"task_{int(time.time() * 1000000)}"
        
        task_info = {
            "id": task_id,
            "function": func,
            "args": args,
            "kwargs": kwargs,
            "priority": priority,
            "use_process": use_process,
            "submitted_at": datetime.now()
        }
        
        await self.task_queue.put(task_info)
        self.task_stats["total_submitted"] += 1
        
        return task_id
    
    async def submit_batch(self, tasks: List[Dict[str, Any]]) -> List[str]:
        """Submit multiple tasks in batch."""
        task_ids = []
        
        for task_info in tasks:
            task_id = await self.submit_task(
                task_info["function"],
                *task_info.get("args", []),
                priority=task_info.get("priority", ProcessingPriority.NORMAL),
                use_process=task_info.get("use_process", False),
                **task_info.get("kwargs", {})
            )
            task_ids.append(task_id)
        
        return task_ids
    
    def get_task_status(self, task_id: str) -> Dict[str, Any]:
        """Get status of a specific task."""
        if task_id in self.active_tasks:
            return {
                "status": "running",
                "start_time": self.active_tasks[task_id]["start_time"],
                "priority": self.active_tasks[task_id]["priority"].value
            }
        
        # Check completed tasks
        for task in self.completed_tasks:
            if task["task_id"] == task_id:
                return {
                    "status": "completed" if task["success"] else "failed",
                    "execution_time": task["execution_time"],
                    "completed_at": task["completed_at"].isoformat(),
                    "result": task.get("result"),
                    "error": task.get("error")
                }
        
        return {"status": "not_found"}
    
    def get_stats(self) -> Dict[str, Any]:
        """Get processing statistics."""
        return {
            "total_submitted": self.task_stats["total_submitted"],
            "total_completed": self.task_stats["total_completed"],
            "total_failed": self.task_stats["total_failed"],
            "active_tasks": len(self.active_tasks),
            "queue_size": self.task_queue.qsize(),
            "average_execution_time": self.task_stats["average_execution_time"],
            "success_rate": (
                self.task_stats["total_completed"] / 
                max(1, self.task_stats["total_completed"] + self.task_stats["total_failed"])
            )
        }
    
    def _update_average_execution_time(self, execution_time: float):
        """Update average execution time."""
        current_avg = self.task_stats["average_execution_time"]
        completed_count = self.task_stats["total_completed"]
        
        if completed_count == 1:
            self.task_stats["average_execution_time"] = execution_time
        else:
            self.task_stats["average_execution_time"] = (
                (current_avg * (completed_count - 1) + execution_time) / completed_count
            )
    
    async def shutdown(self):
        """Shutdown parallel processing."""
        # Cancel processor task
        if self.processor_task:
            self.processor_task.cancel()
        
        # Shutdown executors
        self.thread_pool.shutdown(wait=True)
        self.process_pool.shutdown(wait=True)


class MemoryOptimizer:
    """Optimizes memory usage throughout the system."""
    
    def __init__(self, config: OptimizationConfig):
        self.config = config
        self.memory_stats = {
            "total_allocated": 0,
            "peak_usage": 0,
            "gc_collections": 0,
            "object_counts": defaultdict(int)
        }
        
        self.weak_references = weakref.WeakSet()
        self.memory_pools = {}
        self.cleanup_thresholds = {
            "memory_usage": config.memory_threshold,
            "object_count": 10000
        }
        
        # Start memory monitor
        self.monitor_thread = threading.Thread(target=self._monitor_memory, daemon=True)
        self.monitor_thread.start()
    
    def get_memory_usage(self) -> Dict[str, Any]:
        """Get current memory usage statistics."""
        process = psutil.Process()
        memory_info = process.memory_info()
        
        return {
            "rss_mb": memory_info.rss / (1024 * 1024),
            "vms_mb": memory_info.vms / (1024 * 1024),
            "percent": process.memory_percent(),
            "available_mb": psutil.virtual_memory().available / (1024 * 1024),
            "total_mb": psutil.virtual_memory().total / (1024 * 1024)
        }
    
    def optimize_memory(self, level: OptimizationLevel = OptimizationLevel.STANDARD):
        """Perform memory optimization."""
        if level == OptimizationLevel.BASIC:
            self._basic_cleanup()
        elif level == OptimizationLevel.STANDARD:
            self._standard_optimization()
        elif level == OptimizationLevel.AGGRESSIVE:
            self._aggressive_optimization()
        elif level == OptimizationLevel.MAXIMUM:
            self._maximum_optimization()
    
    def _basic_cleanup(self):
        """Basic memory cleanup."""
        # Force garbage collection
        collected = gc.collect()
        self.memory_stats["gc_collections"] += 1
        
        # Clear weak references
        self.weak_references.clear()
        
        print(f"Basic cleanup: {collected} objects collected")
    
    def _standard_optimization(self):
        """Standard memory optimization."""
        self._basic_cleanup()
        
        # Optimize object pools
        self._optimize_object_pools()
        
        # Clear caches if memory usage is high
        memory_usage = self.get_memory_usage()
        if memory_usage["percent"] > self.cleanup_thresholds["memory_usage"] * 100:
            self._clear_internal_caches()
    
    def _aggressive_optimization(self):
        """Aggressive memory optimization."""
        self._standard_optimization()
        
        # Force more aggressive garbage collection
        for generation in range(3):
            gc.collect(generation)
        
        # Compact memory pools
        self._compact_memory_pools()
    
    def _maximum_optimization(self):
        """Maximum memory optimization."""
        self._aggressive_optimization()
        
        # Clear all non-essential caches
        self._clear_all_caches()
        
        # Minimize object references
        self._minimize_object_references()
    
    def _optimize_object_pools(self):
        """Optimize object pools."""
        for pool_name, pool in self.memory_pools.items():
            if len(pool) > 1000:  # Arbitrary threshold
                # Keep only recently used objects
                pool.clear()
                pool.extend(pool[-100:])  # Keep last 100
    
    def _clear_internal_caches(self):
        """Clear internal caches."""
        # This would clear various internal caches
        pass
    
    def _compact_memory_pools(self):
        """Compact memory pools."""
        for pool_name, pool in self.memory_pools.items():
            if hasattr(pool, 'compact'):
                pool.compact()
    
    def _clear_all_caches(self):
        """Clear all caches."""
        self._clear_internal_caches()
        
        # Clear all memory pools
        for pool in self.memory_pools.values():
            pool.clear()
    
    def _minimize_object_references(self):
        """Minimize object references."""
        # Convert strong references to weak references where possible
        pass
    
    def _monitor_memory(self):
        """Monitor memory usage in background."""
        while True:
            try:
                time.sleep(30)  # Check every 30 seconds
                
                memory_usage = self.get_memory_usage()
                
                # Update peak usage
                if memory_usage["rss_mb"] > self.memory_stats["peak_usage"]:
                    self.memory_stats["peak_usage"] = memory_usage["rss_mb"]
                
                # Check if cleanup is needed
                if memory_usage["percent"] > self.cleanup_thresholds["memory_usage"] * 100:
                    self.optimize_memory(OptimizationLevel.STANDARD)
                
            except Exception as e:
                print(f"Memory monitoring error: {e}")
    
    def register_object(self, obj: Any, pool_name: str = "default"):
        """Register object for memory management."""
        if pool_name not in self.memory_pools:
            self.memory_pools[pool_name] = []
        
        self.memory_pools[pool_name].append(obj)
        self.memory_stats["object_counts"][pool_name] += 1
    
    def get_memory_stats(self) -> Dict[str, Any]:
        """Get memory statistics."""
        return {
            "current_usage": self.get_memory_usage(),
            "peak_usage_mb": self.memory_stats["peak_usage"],
            "gc_collections": self.memory_stats["gc_collections"],
            "object_counts": dict(self.memory_stats["object_counts"]),
            "pool_sizes": {name: len(pool) for name, pool in self.memory_pools.items()}
        }


class DatabaseOptimizer:
    """Optimizes database operations and queries."""
    
    def __init__(self, config: OptimizationConfig):
        self.config = config
        self.query_cache = IntelligentCache(config)
        self.query_stats = defaultdict(lambda: {
            "count": 0,
            "total_time": 0,
            "average_time": 0,
            "last_executed": None
        })
        
        self.prepared_statements = {}
        self.connection_pool = []
        self.batch_operations = defaultdict(list)
    
    def cache_query_result(self, query_hash: str, result: Any, ttl: int = 3600):
        """Cache query result."""
        self.query_cache.set(query_hash, result, ttl)
    
    def get_cached_query_result(self, query_hash: str) -> Any:
        """Get cached query result."""
        return self.query_cache.get(query_hash)
    
    def generate_query_hash(self, query: str, params: Tuple = ()) -> str:
        """Generate hash for query caching."""
        query_string = f"{query}:{params}"
        return hashlib.md5(query_string.encode()).hexdigest()
    
    def optimize_query(self, query: str) -> str:
        """Optimize database query."""
        # Simple query optimization
        optimized_query = query
        
        # Add indexes hints
        if "WHERE" in query.upper() and "INDEX" not in query.upper():
            # This is a simplified example
            optimized_query = query.replace("WHERE", "WHERE /*+ INDEX */")
        
        # Optimize LIMIT clauses
        if "LIMIT" not in query.upper() and "SELECT" in query.upper():
            optimized_query += " LIMIT 1000"
        
        return optimized_query
    
    def batch_operation(self, operation_type: str, data: Any):
        """Add operation to batch."""
        self.batch_operations[operation_type].append(data)
        
        # Execute batch if it reaches threshold
        if len(self.batch_operations[operation_type]) >= self.config.batch_size:
            self.execute_batch(operation_type)
    
    def execute_batch(self, operation_type: str):
        """Execute batched operations."""
        operations = self.batch_operations[operation_type]
        
        if not operations:
            return
        
        # Execute operations in batch
        try:
            # This would be implemented based on specific database
            print(f"Executing batch of {len(operations)} {operation_type} operations")
            
            # Clear batch after execution
            self.batch_operations[operation_type].clear()
            
        except Exception as e:
            print(f"Batch execution error: {e}")
    
    def record_query_stats(self, query_hash: str, execution_time: float):
        """Record query execution statistics."""
        stats = self.query_stats[query_hash]
        stats["count"] += 1
        stats["total_time"] += execution_time
        stats["average_time"] = stats["total_time"] / stats["count"]
        stats["last_executed"] = datetime.now()
    
    def get_slow_queries(self, threshold: float = 1.0) -> List[Dict[str, Any]]:
        """Get queries that are slower than threshold."""
        slow_queries = []
        
        for query_hash, stats in self.query_stats.items():
            if stats["average_time"] > threshold:
                slow_queries.append({
                    "query_hash": query_hash,
                    "average_time": stats["average_time"],
                    "count": stats["count"],
                    "total_time": stats["total_time"]
                })
        
        return sorted(slow_queries, key=lambda x: x["average_time"], reverse=True)
    
    def get_database_stats(self) -> Dict[str, Any]:
        """Get database optimization statistics."""
        return {
            "query_cache_stats": self.query_cache.get_stats(),
            "total_queries": len(self.query_stats),
            "slow_queries": len(self.get_slow_queries()),
            "batch_operations": {
                op_type: len(operations) 
                for op_type, operations in self.batch_operations.items()
            }
        }


class NetworkOptimizer:
    """Optimizes network communications."""
    
    def __init__(self, config: OptimizationConfig):
        self.config = config
        self.compression_enabled = config.enable_compression
        self.compression_level = config.compression_level
        
        self.network_stats = {
            "bytes_sent": 0,
            "bytes_received": 0,
            "compressed_bytes": 0,
            "compression_ratio": 0.0,
            "requests_count": 0
        }
    
    def compress_data(self, data: Union[str, bytes]) -> bytes:
        """Compress data for network transmission."""
        if not self.compression_enabled:
            return data if isinstance(data, bytes) else data.encode()
        
        # Convert to bytes if necessary
        if isinstance(data, str):
            data = data.encode()
        
        # Compress data
        compressed = gzip.compress(data, compresslevel=self.compression_level)
        
        # Update stats
        self.network_stats["compressed_bytes"] += len(compressed)
        self.network_stats["bytes_sent"] += len(data)
        self._update_compression_ratio()
        
        return compressed
    
    def decompress_data(self, compressed_data: bytes) -> bytes:
        """Decompress received data."""
        if not self.compression_enabled:
            return compressed_data
        
        try:
            decompressed = gzip.decompress(compressed_data)
            self.network_stats["bytes_received"] += len(decompressed)
            return decompressed
        except:
            # Fallback if data is not compressed
            return compressed_data
    
    def optimize_payload(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """Optimize network payload."""
        optimized_payload = {}
        
        for key, value in payload.items():
            # Remove null values
            if value is not None:
                # Compress large strings
                if isinstance(value, str) and len(value) > 1000:
                    optimized_payload[key] = self._compress_string(value)
                else:
                    optimized_payload[key] = value
        
        return optimized_payload
    
    def _compress_string(self, text: str) -> str:
        """Compress string value."""
        if len(text) < 100:
            return text
        
        # Simple compression for strings
        compressed = zlib.compress(text.encode())
        
        # Only use compressed version if it's significantly smaller
        if len(compressed) < len(text) * 0.8:
            return compressed.decode('latin-1')  # Binary safe encoding
        
        return text
    
    def _update_compression_ratio(self):
        """Update compression ratio statistics."""
        if self.network_stats["bytes_sent"] > 0:
            self.network_stats["compression_ratio"] = (
                1.0 - self.network_stats["compressed_bytes"] / self.network_stats["bytes_sent"]
            )
    
    def get_network_stats(self) -> Dict[str, Any]:
        """Get network optimization statistics."""
        return {
            "bytes_sent": self.network_stats["bytes_sent"],
            "bytes_received": self.network_stats["bytes_received"],
            "compressed_bytes": self.network_stats["compressed_bytes"],
            "compression_ratio": self.network_stats["compression_ratio"],
            "requests_count": self.network_stats["requests_count"],
            "bandwidth_saved": self.network_stats["bytes_sent"] - self.network_stats["compressed_bytes"]
        }


class PerformanceOptimizer:
    """Main performance optimization coordinator."""
    
    def __init__(self, config: OptimizationConfig = None):
        self.config = config or OptimizationConfig()
        
        # Initialize optimization components
        self.cache = IntelligentCache(self.config)
        self.parallel_processor = ParallelProcessingManager(self.config)
        self.memory_optimizer = MemoryOptimizer(self.config)
        self.database_optimizer = DatabaseOptimizer(self.config)
        self.network_optimizer = NetworkOptimizer(self.config)
        
        # Performance monitoring
        self.performance_history = deque(maxlen=1000)
        self.optimization_stats = {
            "total_optimizations": 0,
            "cache_optimizations": 0,
            "memory_optimizations": 0,
            "database_optimizations": 0,
            "network_optimizations": 0
        }
        
        # Start monitoring
        self.monitor_task = asyncio.create_task(self._monitor_performance())
    
    async def _monitor_performance(self):
        """Monitor performance continuously."""
        while True:
            try:
                await asyncio.sleep(60)  # Check every minute
                
                # Collect performance metrics
                metrics = self.collect_performance_metrics()
                self.performance_history.append(metrics)
                
                # Trigger optimizations if needed
                await self._trigger_optimizations(metrics)
                
            except asyncio.CancelledError:
                break
            except Exception as e:
                print(f"Performance monitoring error: {e}")
    
    def collect_performance_metrics(self) -> PerformanceMetrics:
        """Collect comprehensive performance metrics."""
        # Get system metrics
        memory_usage = self.memory_optimizer.get_memory_usage()
        cpu_percent = psutil.cpu_percent()
        
        # Get cache metrics
        cache_stats = self.cache.get_stats()
        
        # Get processing metrics
        processing_stats = self.parallel_processor.get_stats()
        
        return PerformanceMetrics(
            response_time=processing_stats.get("average_execution_time", 0),
            memory_usage=memory_usage["percent"] / 100.0,
            cpu_usage=cpu_percent / 100.0,
            cache_hit_rate=cache_stats["hit_rate"],
            throughput=processing_stats.get("total_completed", 0),
            error_rate=1.0 - processing_stats.get("success_rate", 1.0),
            active_connections=processing_stats.get("active_tasks", 0),
            queue_size=processing_stats.get("queue_size", 0)
        )
    
    async def _trigger_optimizations(self, metrics: PerformanceMetrics):
        """Trigger optimizations based on metrics."""
        # Memory optimization
        if metrics.memory_usage > self.config.memory_threshold:
            await self.optimize_memory()
        
        # Cache optimization
        if metrics.cache_hit_rate < 0.5:
            await self.optimize_cache()
        
        # Database optimization
        if metrics.response_time > 2.0:
            await self.optimize_database()
        
        # Network optimization
        if metrics.throughput < 10:
            await self.optimize_network()
    
    async def optimize_memory(self):
        """Optimize memory usage."""
        self.memory_optimizer.optimize_memory(OptimizationLevel.STANDARD)
        self.optimization_stats["memory_optimizations"] += 1
        self.optimization_stats["total_optimizations"] += 1
    
    async def optimize_cache(self):
        """Optimize cache performance."""
        # Clear old entries
        self.cache.clear()
        
        # Preload frequently accessed data
        await self._preload_cache()
        
        self.optimization_stats["cache_optimizations"] += 1
        self.optimization_stats["total_optimizations"] += 1
    
    async def optimize_database(self):
        """Optimize database operations."""
        # Execute pending batches
        for operation_type in self.database_optimizer.batch_operations:
            self.database_optimizer.execute_batch(operation_type)
        
        self.optimization_stats["database_optimizations"] += 1
        self.optimization_stats["total_optimizations"] += 1
    
    async def optimize_network(self):
        """Optimize network performance."""
        # This would implement network-specific optimizations
        self.optimization_stats["network_optimizations"] += 1
        self.optimization_stats["total_optimizations"] += 1
    
    async def _preload_cache(self):
        """Preload frequently accessed data."""
        # Get hot keys and preload them
        hot_keys = self.cache.get_hot_keys()
        
        for key, access_count in hot_keys:
            # This would preload data for hot keys
            pass
    
    def get_optimization_stats(self) -> Dict[str, Any]:
        """Get optimization statistics."""
        return {
            "optimization_stats": self.optimization_stats,
            "cache_stats": self.cache.get_stats(),
            "memory_stats": self.memory_optimizer.get_memory_stats(),
            "database_stats": self.database_optimizer.get_database_stats(),
            "network_stats": self.network_optimizer.get_network_stats(),
            "processing_stats": self.parallel_processor.get_stats()
        }
    
    def get_performance_report(self) -> Dict[str, Any]:
        """Get comprehensive performance report."""
        if not self.performance_history:
            return {"error": "No performance data available"}
        
        recent_metrics = list(self.performance_history)[-10:]
        
        return {
            "current_performance": recent_metrics[-1].to_dict() if recent_metrics else {},
            "average_response_time": sum(m.response_time for m in recent_metrics) / len(recent_metrics),
            "average_memory_usage": sum(m.memory_usage for m in recent_metrics) / len(recent_metrics),
            "average_cpu_usage": sum(m.cpu_usage for m in recent_metrics) / len(recent_metrics),
            "average_cache_hit_rate": sum(m.cache_hit_rate for m in recent_metrics) / len(recent_metrics),
            "optimization_stats": self.optimization_stats,
            "recommendations": self._generate_recommendations(recent_metrics)
        }
    
    def _generate_recommendations(self, metrics: List[PerformanceMetrics]) -> List[str]:
        """Generate performance recommendations."""
        recommendations = []
        
        if not metrics:
            return recommendations
        
        avg_response_time = sum(m.response_time for m in metrics) / len(metrics)
        avg_memory_usage = sum(m.memory_usage for m in metrics) / len(metrics)
        avg_cache_hit_rate = sum(m.cache_hit_rate for m in metrics) / len(metrics)
        
        if avg_response_time > 1.0:
            recommendations.append("Consider increasing parallel processing capacity")
        
        if avg_memory_usage > 0.8:
            recommendations.append("Memory usage is high, consider memory optimization")
        
        if avg_cache_hit_rate < 0.6:
            recommendations.append("Cache hit rate is low, consider cache tuning")
        
        return recommendations
    
    async def shutdown(self):
        """Shutdown performance optimizer."""
        # Cancel monitoring
        if self.monitor_task:
            self.monitor_task.cancel()
        
        # Shutdown components
        await self.parallel_processor.shutdown()