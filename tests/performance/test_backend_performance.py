"""
Performance tests for backend services and API endpoints
"""

import pytest
import asyncio
import time
import psutil
import threading
from concurrent.futures import ThreadPoolExecutor, as_completed
from unittest.mock import Mock, patch, AsyncMock
from datetime import datetime, timezone, timedelta
import statistics

from fastapi.testclient import TestClient
from api.main import app
from src.core.affinity_engine import AffinityEngine
from src.core.emotion_processor import EmotionProcessor
from src.core.memory_system import MemorySystem
from src.core.response_generator import ResponseGenerator


@pytest.mark.performance
class TestBackendPerformance:
    """Performance tests for backend components."""

    @pytest.fixture
    def client(self):
        """FastAPI test client."""
        return TestClient(app)

    @pytest.fixture
    def authenticated_headers(self, client):
        """Mock authentication headers."""
        with patch('api.dependencies.verify_token') as mock_verify:
            mock_verify.return_value = {"user_id": "perf_test_user"}
            return {"Authorization": "Bearer test_token"}

    @pytest.fixture
    def performance_timer(self):
        """Performance timer utility."""
        class Timer:
            def __init__(self):
                self.start_time = None
                self.times = []
            
            def start(self):
                self.start_time = time.perf_counter()
            
            def stop(self):
                if self.start_time:
                    elapsed = time.perf_counter() - self.start_time
                    self.times.append(elapsed)
                    self.start_time = None
                    return elapsed
                return 0
            
            def get_stats(self):
                if not self.times:
                    return {}
                return {
                    "min": min(self.times),
                    "max": max(self.times),
                    "avg": statistics.mean(self.times),
                    "median": statistics.median(self.times),
                    "p95": statistics.quantiles(self.times, n=20)[18] if len(self.times) >= 20 else max(self.times),
                    "p99": statistics.quantiles(self.times, n=100)[98] if len(self.times) >= 100 else max(self.times),
                    "count": len(self.times)
                }
        
        return Timer()

    def test_api_response_times(self, client, authenticated_headers, performance_timer):
        """Test API endpoint response times under normal load."""
        
        endpoints_to_test = [
            ("GET", "/api/conversations", {}),
            ("GET", "/api/users/profile", {}),
            ("GET", "/api/analytics/metrics", {}),
            ("GET", "/health", {})
        ]
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db, \
             patch('api.routes.users.DatabaseConnection') as mock_user_db, \
             patch('api.routes.analytics.AnalyticsEngine') as mock_analytics:
            
            # Mock database responses
            mock_db.return_value.fetch_all = AsyncMock(return_value=[
                {"id": f"conv_{i}", "title": f"Conversation {i}"} for i in range(10)
            ])
            mock_user_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "test_user",
                "email": "test@example.com",
                "username": "testuser"
            })
            mock_analytics.return_value.calculate_relationship_metrics = AsyncMock(return_value={
                "emotional_connection": 78.5,
                "trust_level": 82.0
            })
            
            # Test each endpoint multiple times
            results = {}
            
            for method, endpoint, data in endpoints_to_test:
                timer = performance_timer.__class__()
                
                for _ in range(50):  # 50 requests per endpoint
                    timer.start()
                    
                    if method == "GET":
                        response = client.get(endpoint, headers=authenticated_headers)
                    elif method == "POST":
                        response = client.post(endpoint, json=data, headers=authenticated_headers)
                    
                    timer.stop()
                    
                    # Basic assertion that request succeeded
                    assert response.status_code in [200, 201, 204]
                
                stats = timer.get_stats()
                results[endpoint] = stats
                
                # Performance assertions
                assert stats["avg"] < 0.5  # Average response time under 500ms
                assert stats["p95"] < 1.0  # 95th percentile under 1 second
                assert stats["p99"] < 2.0  # 99th percentile under 2 seconds
        
        # Log performance results
        for endpoint, stats in results.items():
            print(f"\n{endpoint} Performance:")
            print(f"  Average: {stats['avg']:.3f}s")
            print(f"  95th percentile: {stats['p95']:.3f}s")
            print(f"  99th percentile: {stats['p99']:.3f}s")

    def test_concurrent_request_handling(self, client, authenticated_headers):
        """Test API performance under concurrent load."""
        
        def make_request(endpoint_data):
            method, endpoint, data = endpoint_data
            start_time = time.perf_counter()
            
            try:
                if method == "GET":
                    response = client.get(endpoint, headers=authenticated_headers)
                elif method == "POST":
                    response = client.post(endpoint, json=data, headers=authenticated_headers)
                
                end_time = time.perf_counter()
                return {
                    "success": response.status_code in [200, 201, 204],
                    "response_time": end_time - start_time,
                    "status_code": response.status_code
                }
            except Exception as e:
                return {
                    "success": False,
                    "error": str(e),
                    "response_time": time.perf_counter() - start_time
                }
        
        with patch('api.routes.conversations.DatabaseConnection') as mock_db:
            mock_db.return_value.fetch_all = AsyncMock(return_value=[])
            mock_db.return_value.fetch_one = AsyncMock(return_value={
                "id": "test_user",
                "email": "test@example.com"
            })
            
            # Test with increasing concurrency levels
            concurrency_levels = [5, 10, 20, 50]
            
            for concurrency in concurrency_levels:
                print(f"\nTesting with {concurrency} concurrent requests...")
                
                # Prepare requests
                requests = [
                    ("GET", "/api/conversations", {}),
                    ("GET", "/api/users/profile", {}),
                    ("GET", "/health", {})
                ] * (concurrency // 3 + 1)
                requests = requests[:concurrency]
                
                # Execute concurrent requests
                start_time = time.perf_counter()
                
                with ThreadPoolExecutor(max_workers=concurrency) as executor:
                    futures = [executor.submit(make_request, req) for req in requests]
                    results = [future.result() for future in as_completed(futures)]
                
                total_time = time.perf_counter() - start_time
                
                # Analyze results
                successful_requests = [r for r in results if r["success"]]
                failed_requests = [r for r in results if not r["success"]]
                
                success_rate = len(successful_requests) / len(results)
                avg_response_time = statistics.mean([r["response_time"] for r in successful_requests])
                
                print(f"  Success rate: {success_rate:.2%}")
                print(f"  Average response time: {avg_response_time:.3f}s")
                print(f"  Total time: {total_time:.3f}s")
                print(f"  Failed requests: {len(failed_requests)}")
                
                # Performance assertions
                assert success_rate >= 0.95  # At least 95% success rate
                assert avg_response_time < 2.0  # Average under 2 seconds
                
                if failed_requests:
                    print(f"  Sample errors: {failed_requests[0].get('error', 'Unknown')}")

    def test_affinity_engine_performance(self):
        """Test AffinityEngine performance with large datasets."""
        
        affinity_engine = AffinityEngine()
        
        # Generate large dataset of interactions
        from src.data.models import InteractionRecord
        
        interactions = []
        for i in range(1000):
            interaction = InteractionRecord(
                id=f"interaction_{i}",
                user_input=f"Test input {i}",
                ai_response=f"Test response {i}",
                emotion_detected="joy" if i % 2 == 0 else "curiosity",
                emotion_confidence=0.8 + (i % 20) * 0.01,
                sentiment_score=0.5 + (i % 10) * 0.05,
                timestamp=datetime.now(timezone.utc) - timedelta(minutes=i),
                response_quality=7.0 + (i % 6) * 0.5,
                user_satisfaction=7.0 + (i % 8) * 0.375
            )
            interactions.append(interaction)
        
        # Test affinity calculation performance
        start_time = time.perf_counter()
        
        affinity_changes = []
        for interaction in interactions:
            change = affinity_engine.calculate_affinity_change(interaction)
            affinity_changes.append(change)
        
        calculation_time = time.perf_counter() - start_time
        
        # Performance assertions
        avg_time_per_calculation = calculation_time / len(interactions)
        assert avg_time_per_calculation < 0.01  # Under 10ms per calculation
        assert calculation_time < 5.0  # Total under 5 seconds
        
        print(f"Affinity Engine Performance:")
        print(f"  Processed {len(interactions)} interactions in {calculation_time:.3f}s")
        print(f"  Average per calculation: {avg_time_per_calculation:.6f}s")

    def test_emotion_processor_performance(self):
        """Test EmotionProcessor performance with various text inputs."""
        
        emotion_processor = EmotionProcessor()
        
        # Generate diverse text samples
        text_samples = [
            "I'm feeling absolutely wonderful today!",
            "This is quite disappointing and frustrating.",
            "I'm curious about what you think of this situation.",
            "Your support means everything to me.",
            "I'm worried about how this might turn out.",
            "This is so exciting and thrilling!",
            "I feel peaceful and content right now.",
            "This situation makes me really angry.",
            "I'm surprised by this unexpected turn of events.",
            "I feel deeply grateful for your understanding."
        ] * 100  # 1000 samples total
        
        # Test emotion detection performance
        start_time = time.perf_counter()
        
        emotion_results = []
        for text in text_samples:
            result = emotion_processor.detect_emotion(text)
            emotion_results.append(result)
        
        detection_time = time.perf_counter() - start_time
        
        # Performance assertions
        avg_time_per_detection = detection_time / len(text_samples)
        assert avg_time_per_detection < 0.05  # Under 50ms per detection
        assert detection_time < 30.0  # Total under 30 seconds
        
        # Verify quality of results
        confident_results = [r for r in emotion_results if r["confidence"] > 0.7]
        confidence_rate = len(confident_results) / len(emotion_results)
        assert confidence_rate > 0.6  # At least 60% confident detections
        
        print(f"Emotion Processor Performance:")
        print(f"  Processed {len(text_samples)} texts in {detection_time:.3f}s")
        print(f"  Average per detection: {avg_time_per_detection:.6f}s")
        print(f"  High confidence rate: {confidence_rate:.2%}")

    def test_memory_system_performance(self):
        """Test MemorySystem performance with large memory datasets."""
        
        memory_system = MemorySystem()
        
        # Generate large number of memories
        from src.data.models import InteractionRecord
        
        memories = []
        for i in range(500):
            interaction = InteractionRecord(
                id=f"memory_{i}",
                user_input=f"Memory input {i}",
                ai_response=f"Memory response {i}",
                emotion_detected="joy",
                emotion_confidence=0.8,
                sentiment_score=0.7,
                timestamp=datetime.now(timezone.utc) - timedelta(hours=i),
                response_quality=8.0,
                user_satisfaction=8.0
            )
            memories.append(interaction)
        
        # Test memory storage performance
        start_time = time.perf_counter()
        
        storage_tasks = []
        for memory in memories:
            # Simulate async storage
            task = memory_system.store_interaction(memory)
            storage_tasks.append(task)
        
        # Wait for all storage tasks (simulated)
        storage_time = time.perf_counter() - start_time
        
        # Test memory retrieval performance
        retrieval_start = time.perf_counter()
        
        # Perform multiple memory retrievals
        for i in range(100):
            query = f"query {i % 20}"  # Varied queries
            relevant_memories = memory_system.retrieve_relevant_memories(
                query, limit=10
            )
        
        retrieval_time = time.perf_counter() - retrieval_start
        
        # Performance assertions
        avg_storage_time = storage_time / len(memories)
        avg_retrieval_time = retrieval_time / 100
        
        assert avg_storage_time < 0.01  # Under 10ms per storage
        assert avg_retrieval_time < 0.1   # Under 100ms per retrieval
        
        print(f"Memory System Performance:")
        print(f"  Stored {len(memories)} memories in {storage_time:.3f}s")
        print(f"  Average storage time: {avg_storage_time:.6f}s")
        print(f"  Average retrieval time: {avg_retrieval_time:.6f}s")

    def test_response_generation_performance(self):
        """Test ResponseGenerator performance under load."""
        
        response_generator = ResponseGenerator()
        
        # Generate diverse conversation contexts
        contexts = []
        for i in range(100):
            context = {
                "user_input": f"Tell me about topic number {i}",
                "conversation_history": [
                    {"role": "user", "content": f"Previous message {j}"}
                    for j in range(i % 10)  # Varying history lengths
                ],
                "user_emotion": "curiosity" if i % 2 == 0 else "joy",
                "affinity_state": {
                    "emotional_connection": 70 + (i % 30),
                    "trust_level": 75 + (i % 25)
                },
                "personality_context": {
                    "extraversion": 0.7,
                    "agreeableness": 0.8,
                    "openness": 0.9
                }
            }
            contexts.append(context)
        
        # Test response generation performance
        start_time = time.perf_counter()
        
        generated_responses = []
        for context in contexts:
            # Mock the actual generation process
            response = response_generator.generate_response(
                user_input=context["user_input"],
                conversation_history=context["conversation_history"],
                user_context=Mock()
            )
            generated_responses.append(response)
        
        generation_time = time.perf_counter() - start_time
        
        # Performance assertions
        avg_generation_time = generation_time / len(contexts)
        assert avg_generation_time < 1.0  # Under 1 second per response
        assert generation_time < 60.0     # Total under 1 minute
        
        print(f"Response Generation Performance:")
        print(f"  Generated {len(contexts)} responses in {generation_time:.3f}s")
        print(f"  Average per response: {avg_generation_time:.3f}s")

    def test_database_performance_simulation(self):
        """Test database operation performance simulation."""
        
        # Simulate database operations with varying complexities
        def simulate_db_operation(complexity):
            """Simulate database operation with given complexity."""
            start_time = time.perf_counter()
            
            # Simulate processing time based on complexity
            time.sleep(complexity * 0.001)  # 1ms per complexity unit
            
            return time.perf_counter() - start_time
        
        # Test different operation types
        operations = [
            ("simple_select", 1, 1000),    # Simple selects
            ("complex_join", 5, 200),      # Complex joins
            ("aggregation", 3, 300),       # Aggregations
            ("insert_batch", 2, 500),      # Batch inserts
            ("update_single", 1, 800),     # Single updates
        ]
        
        results = {}
        
        for op_name, complexity, count in operations:
            times = []
            
            start_time = time.perf_counter()
            for _ in range(count):
                op_time = simulate_db_operation(complexity)
                times.append(op_time)
            total_time = time.perf_counter() - start_time
            
            results[op_name] = {
                "avg_time": statistics.mean(times),
                "total_time": total_time,
                "ops_per_second": count / total_time,
                "count": count
            }
            
            # Performance assertions based on operation type
            if op_name == "simple_select":
                assert results[op_name]["ops_per_second"] > 500  # 500+ simple selects/sec
            elif op_name == "complex_join":
                assert results[op_name]["ops_per_second"] > 50   # 50+ complex joins/sec
        
        # Print performance summary
        print(f"\nDatabase Performance Simulation:")
        for op_name, stats in results.items():
            print(f"  {op_name}:")
            print(f"    Ops/sec: {stats['ops_per_second']:.1f}")
            print(f"    Avg time: {stats['avg_time']:.6f}s")

    def test_memory_usage_under_load(self):
        """Test memory usage during intensive operations."""
        
        import gc
        import tracemalloc
        
        # Start memory tracing
        tracemalloc.start()
        
        initial_memory = psutil.Process().memory_info().rss / 1024 / 1024  # MB
        
        # Simulate memory-intensive operations
        large_datasets = []
        
        # Create large conversation histories
        for i in range(100):
            conversation = {
                "id": f"conv_{i}",
                "messages": [
                    {
                        "role": "user" if j % 2 == 0 else "assistant",
                        "content": f"Message content {j} " * 100,  # Larger content
                        "timestamp": datetime.now(timezone.utc),
                        "metadata": {"emotion": "joy", "confidence": 0.8}
                    }
                    for j in range(200)  # 200 messages per conversation
                ]
            }
            large_datasets.append(conversation)
        
        peak_memory = psutil.Process().memory_info().rss / 1024 / 1024  # MB
        
        # Process the data (simulation)
        processed_data = []
        for dataset in large_datasets:
            # Simulate processing
            processed = {
                "summary": f"Processed {len(dataset['messages'])} messages",
                "emotion_analysis": {"joy": 45, "curiosity": 35, "love": 20},
                "key_insights": ["insight_1", "insight_2", "insight_3"]
            }
            processed_data.append(processed)
        
        # Clean up large datasets
        del large_datasets
        gc.collect()
        
        final_memory = psutil.Process().memory_info().rss / 1024 / 1024  # MB
        
        # Get tracemalloc statistics
        current, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()
        
        memory_growth = final_memory - initial_memory
        
        print(f"\nMemory Usage Analysis:")
        print(f"  Initial memory: {initial_memory:.1f} MB")
        print(f"  Peak memory: {peak_memory:.1f} MB")
        print(f"  Final memory: {final_memory:.1f} MB")
        print(f"  Memory growth: {memory_growth:.1f} MB")
        print(f"  Peak traced memory: {peak / 1024 / 1024:.1f} MB")
        
        # Memory usage assertions
        assert memory_growth < 100  # Memory growth under 100MB
        assert peak_memory < initial_memory + 200  # Peak under 200MB above initial

    def test_api_rate_limiting_performance(self, client, authenticated_headers):
        """Test API rate limiting performance."""
        
        # Test rapid requests to trigger rate limiting
        def make_rapid_requests(num_requests):
            response_times = []
            status_codes = []
            
            for i in range(num_requests):
                start_time = time.perf_counter()
                response = client.get("/health", headers=authenticated_headers)
                end_time = time.perf_counter()
                
                response_times.append(end_time - start_time)
                status_codes.append(response.status_code)
            
            return response_times, status_codes
        
        # Test with different request volumes
        volumes = [10, 50, 100]
        
        for volume in volumes:
            print(f"\nTesting rate limiting with {volume} requests...")
            
            response_times, status_codes = make_rapid_requests(volume)
            
            # Analyze results
            success_count = status_codes.count(200)
            rate_limited_count = status_codes.count(429)
            avg_response_time = statistics.mean(response_times)
            
            success_rate = success_count / volume
            
            print(f"  Success rate: {success_rate:.2%}")
            print(f"  Rate limited: {rate_limited_count}")
            print(f"  Average response time: {avg_response_time:.3f}s")
            
            # Rate limiting should kick in for high volumes
            if volume >= 50:
                assert rate_limited_count > 0  # Some requests should be rate limited
            
            # Response times should remain reasonable even when rate limited
            assert avg_response_time < 0.1  # Under 100ms average