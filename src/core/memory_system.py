from typing import Dict, List, Optional, Tuple, Any, Union
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import json
import math
import re
from collections import defaultdict, deque
import hashlib


class MemoryType(Enum):
    """Types of memory in the system."""
    WORKING = "working"
    EPISODIC = "episodic"
    SEMANTIC = "semantic"


class ImportanceLevel(Enum):
    """Importance levels for memory prioritization."""
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


@dataclass
class MemoryItem:
    """Base class for all memory items."""
    id: str
    content: str
    timestamp: datetime
    importance: ImportanceLevel
    access_count: int = 0
    last_accessed: Optional[datetime] = None
    tags: List[str] = field(default_factory=list)
    emotional_context: Optional[str] = None
    confidence: float = 1.0  # 0.0 to 1.0
    
    def __post_init__(self):
        if self.last_accessed is None:
            self.last_accessed = self.timestamp
    
    def access(self):
        """Record memory access."""
        self.access_count += 1
        self.last_accessed = datetime.now()
    
    def get_age_factor(self) -> float:
        """Get age factor for memory retrieval (recent = higher)."""
        days_old = (datetime.now() - self.timestamp).days
        return math.exp(-days_old * 0.1)
    
    def get_recency_factor(self) -> float:
        """Get recency factor based on last access."""
        if self.last_accessed is None:
            return 0.0
        hours_since_access = (datetime.now() - self.last_accessed).total_seconds() / 3600
        return math.exp(-hours_since_access * 0.05)
    
    def get_retrieval_score(self, query: str = "") -> float:
        """Calculate relevance score for retrieval."""
        base_score = 0.0
        
        # Importance weight
        importance_weights = {
            ImportanceLevel.CRITICAL: 1.0,
            ImportanceLevel.HIGH: 0.8,
            ImportanceLevel.MEDIUM: 0.6,
            ImportanceLevel.LOW: 0.4
        }
        base_score += importance_weights[self.importance] * 0.3
        
        # Recency weight
        base_score += self.get_recency_factor() * 0.2
        
        # Access frequency weight
        access_score = min(1.0, self.access_count / 10.0)
        base_score += access_score * 0.2
        
        # Confidence weight
        base_score += self.confidence * 0.1
        
        # Query relevance (simple keyword matching)
        if query:
            query_lower = query.lower()
            content_lower = self.content.lower()
            
            # Exact match bonus
            if query_lower in content_lower:
                base_score += 0.3
            
            # Keyword overlap
            query_words = set(query_lower.split())
            content_words = set(content_lower.split())
            overlap = len(query_words & content_words)
            if query_words:
                base_score += (overlap / len(query_words)) * 0.2
        
        return min(1.0, base_score)


@dataclass
class WorkingMemoryItem(MemoryItem):
    """Working memory item with conversation context."""
    conversation_id: str
    speaker: str  # "user" or "ai"
    response_generated: bool = False
    context_window: int = 50  # Position in conversation
    
    def is_stale(self, max_age_minutes: int = 60) -> bool:
        """Check if working memory item is stale."""
        age = datetime.now() - self.timestamp
        return age > timedelta(minutes=max_age_minutes)


@dataclass
class EpisodicMemoryItem(MemoryItem):
    """Episodic memory item for specific experiences."""
    event_type: str
    participants: List[str]
    location: Optional[str] = None
    duration: Optional[timedelta] = None
    outcome: Optional[str] = None
    related_memories: List[str] = field(default_factory=list)
    
    def get_contextual_score(self, current_context: str) -> float:
        """Get relevance score based on current context."""
        score = self.get_retrieval_score(current_context)
        
        # Bonus for recent similar events
        if self.event_type in current_context.lower():
            score += 0.2
        
        # Bonus for participant relevance
        for participant in self.participants:
            if participant.lower() in current_context.lower():
                score += 0.1
        
        return min(1.0, score)


@dataclass
class SemanticMemoryItem(MemoryItem):
    """Semantic memory item for learned facts and patterns."""
    category: str
    subcategory: Optional[str] = None
    relationships: Dict[str, str] = field(default_factory=dict)
    evidence_count: int = 1
    conflicting_evidence: int = 0
    
    def get_reliability(self) -> float:
        """Calculate reliability of semantic memory."""
        if self.evidence_count + self.conflicting_evidence == 0:
            return 0.5
        
        reliability = self.evidence_count / (self.evidence_count + self.conflicting_evidence)
        return reliability * self.confidence
    
    def add_evidence(self, supporting: bool = True):
        """Add evidence for or against this memory."""
        if supporting:
            self.evidence_count += 1
        else:
            self.conflicting_evidence += 1
        
        # Update confidence based on evidence
        self.confidence = self.get_reliability()


class WorkingMemory:
    """Short-term working memory for current conversation context."""
    
    def __init__(self, max_size: int = 50):
        self.max_size = max_size
        self.items: deque = deque(maxlen=max_size)
        self.conversation_id = self._generate_conversation_id()
        self.context_window = 0
    
    def _generate_conversation_id(self) -> str:
        """Generate unique conversation ID."""
        return hashlib.md5(str(datetime.now()).encode()).hexdigest()[:8]
    
    def add_item(self, content: str, speaker: str, importance: ImportanceLevel = ImportanceLevel.MEDIUM,
                 tags: List[str] = None, emotional_context: str = None) -> WorkingMemoryItem:
        """Add new item to working memory."""
        item_id = f"work_{self.conversation_id}_{self.context_window}"
        
        item = WorkingMemoryItem(
            id=item_id,
            content=content,
            timestamp=datetime.now(),
            importance=importance,
            tags=tags or [],
            emotional_context=emotional_context,
            conversation_id=self.conversation_id,
            speaker=speaker,
            context_window=self.context_window
        )
        
        self.items.append(item)
        self.context_window += 1
        
        return item
    
    def get_recent_context(self, max_items: int = 10) -> List[WorkingMemoryItem]:
        """Get recent conversation context."""
        recent_items = list(self.items)[-max_items:]
        return recent_items
    
    def get_conversation_summary(self) -> str:
        """Get summary of current conversation."""
        if not self.items:
            return ""
        
        recent_items = self.get_recent_context()
        summary_parts = []
        
        for item in recent_items:
            speaker_prefix = "User" if item.speaker == "user" else "AI"
            summary_parts.append(f"{speaker_prefix}: {item.content[:100]}...")
        
        return "\n".join(summary_parts)
    
    def clear_stale_items(self, max_age_minutes: int = 60):
        """Remove stale items from working memory."""
        current_items = list(self.items)
        self.items.clear()
        
        for item in current_items:
            if not item.is_stale(max_age_minutes):
                self.items.append(item)
    
    def search(self, query: str, max_results: int = 5) -> List[WorkingMemoryItem]:
        """Search working memory for relevant items."""
        results = []
        
        for item in self.items:
            score = item.get_retrieval_score(query)
            if score > 0.1:  # Minimum relevance threshold
                results.append((item, score))
        
        # Sort by score and return top results
        results.sort(key=lambda x: x[1], reverse=True)
        return [item for item, _ in results[:max_results]]


class EpisodicMemory:
    """Long-term episodic memory for specific experiences."""
    
    def __init__(self, max_size: int = 1000):
        self.max_size = max_size
        self.items: Dict[str, EpisodicMemoryItem] = {}
        self.event_index: Dict[str, List[str]] = defaultdict(list)
        self.timeline: List[Tuple[datetime, str]] = []
    
    def add_item(self, content: str, event_type: str, participants: List[str] = None,
                 location: str = None, duration: timedelta = None, outcome: str = None,
                 importance: ImportanceLevel = ImportanceLevel.MEDIUM,
                 tags: List[str] = None, emotional_context: str = None) -> EpisodicMemoryItem:
        """Add new episodic memory."""
        
        # Generate unique ID
        timestamp = datetime.now()
        item_id = f"ep_{timestamp.strftime('%Y%m%d_%H%M%S')}_{event_type}"
        
        item = EpisodicMemoryItem(
            id=item_id,
            content=content,
            timestamp=timestamp,
            importance=importance,
            tags=tags or [],
            emotional_context=emotional_context,
            event_type=event_type,
            participants=participants or [],
            location=location,
            duration=duration,
            outcome=outcome
        )
        
        # Store item
        self.items[item_id] = item
        
        # Update indexes
        self.event_index[event_type].append(item_id)
        self.timeline.append((timestamp, item_id))
        
        # Maintain size limit
        if len(self.items) > self.max_size:
            self._prune_old_memories()
        
        return item
    
    def _prune_old_memories(self):
        """Remove old, less important memories."""
        # Sort by importance and age
        memory_scores = []
        for item_id, item in self.items.items():
            score = item.get_retrieval_score()
            memory_scores.append((score, item_id))
        
        # Keep top memories
        memory_scores.sort(reverse=True)
        to_keep = memory_scores[:self.max_size]
        
        # Remove old memories
        new_items = {}
        for _, item_id in to_keep:
            new_items[item_id] = self.items[item_id]
        
        self.items = new_items
        
        # Rebuild indexes
        self._rebuild_indexes()
    
    def _rebuild_indexes(self):
        """Rebuild memory indexes."""
        self.event_index = defaultdict(list)
        self.timeline = []
        
        for item_id, item in self.items.items():
            self.event_index[item.event_type].append(item_id)
            self.timeline.append((item.timestamp, item_id))
        
        self.timeline.sort(key=lambda x: x[0])
    
    def get_events_by_type(self, event_type: str) -> List[EpisodicMemoryItem]:
        """Get all events of a specific type."""
        item_ids = self.event_index.get(event_type, [])
        return [self.items[item_id] for item_id in item_ids if item_id in self.items]
    
    def get_recent_events(self, days: int = 7) -> List[EpisodicMemoryItem]:
        """Get recent events within specified days."""
        cutoff = datetime.now() - timedelta(days=days)
        recent_items = []
        
        for item in self.items.values():
            if item.timestamp > cutoff:
                recent_items.append(item)
        
        return sorted(recent_items, key=lambda x: x.timestamp, reverse=True)
    
    def search(self, query: str, max_results: int = 10) -> List[EpisodicMemoryItem]:
        """Search episodic memory for relevant experiences."""
        results = []
        
        for item in self.items.values():
            score = item.get_contextual_score(query)
            if score > 0.1:
                results.append((item, score))
        
        # Sort by score and return top results
        results.sort(key=lambda x: x[1], reverse=True)
        return [item for item, _ in results[:max_results]]
    
    def get_related_memories(self, memory_id: str) -> List[EpisodicMemoryItem]:
        """Get memories related to a specific memory."""
        if memory_id not in self.items:
            return []
        
        base_memory = self.items[memory_id]
        related = []
        
        # Find memories with similar participants, location, or event type
        for item_id, item in self.items.items():
            if item_id == memory_id:
                continue
            
            relevance = 0.0
            
            # Shared participants
            if base_memory.participants and item.participants:
                shared_participants = set(base_memory.participants) & set(item.participants)
                relevance += len(shared_participants) * 0.3
            
            # Same location
            if base_memory.location and item.location:
                if base_memory.location.lower() == item.location.lower():
                    relevance += 0.2
            
            # Same event type
            if base_memory.event_type == item.event_type:
                relevance += 0.1
            
            # Similar tags
            if base_memory.tags and item.tags:
                shared_tags = set(base_memory.tags) & set(item.tags)
                relevance += len(shared_tags) * 0.1
            
            if relevance > 0.2:
                related.append((item, relevance))
        
        # Sort by relevance and return
        related.sort(key=lambda x: x[1], reverse=True)
        return [item for item, _ in related[:5]]


class SemanticMemory:
    """Long-term semantic memory for learned facts and patterns."""
    
    def __init__(self, max_size: int = 5000):
        self.max_size = max_size
        self.items: Dict[str, SemanticMemoryItem] = {}
        self.category_index: Dict[str, List[str]] = defaultdict(list)
        self.relationship_graph: Dict[str, List[str]] = defaultdict(list)
    
    def add_item(self, content: str, category: str, subcategory: str = None,
                 relationships: Dict[str, str] = None, importance: ImportanceLevel = ImportanceLevel.MEDIUM,
                 tags: List[str] = None, confidence: float = 1.0) -> SemanticMemoryItem:
        """Add new semantic memory item."""
        
        # Generate ID based on content hash
        content_hash = hashlib.md5(content.encode()).hexdigest()[:8]
        item_id = f"sem_{category}_{content_hash}"
        
        # Check if similar item already exists
        existing_item = self._find_similar_item(content, category)
        if existing_item:
            existing_item.add_evidence(True)
            existing_item.access()
            return existing_item
        
        item = SemanticMemoryItem(
            id=item_id,
            content=content,
            timestamp=datetime.now(),
            importance=importance,
            tags=tags or [],
            confidence=confidence,
            category=category,
            subcategory=subcategory,
            relationships=relationships or {}
        )
        
        # Store item
        self.items[item_id] = item
        
        # Update indexes
        self.category_index[category].append(item_id)
        if subcategory:
            self.category_index[f"{category}:{subcategory}"].append(item_id)
        
        # Build relationship graph
        for rel_type, rel_target in (relationships or {}).items():
            self.relationship_graph[item_id].append(rel_target)
        
        # Maintain size limit
        if len(self.items) > self.max_size:
            self._prune_unreliable_memories()
        
        return item
    
    def _find_similar_item(self, content: str, category: str) -> Optional[SemanticMemoryItem]:
        """Find similar existing item."""
        category_items = self.category_index.get(category, [])
        
        for item_id in category_items:
            if item_id in self.items:
                item = self.items[item_id]
                
                # Simple similarity check
                if self._calculate_similarity(content, item.content) > 0.8:
                    return item
        
        return None
    
    def _calculate_similarity(self, text1: str, text2: str) -> float:
        """Calculate similarity between two texts."""
        words1 = set(text1.lower().split())
        words2 = set(text2.lower().split())
        
        if not words1 or not words2:
            return 0.0
        
        intersection = words1 & words2
        union = words1 | words2
        
        return len(intersection) / len(union)
    
    def _prune_unreliable_memories(self):
        """Remove unreliable or less important memories."""
        memory_scores = []
        
        for item_id, item in self.items.items():
            # Score based on reliability and importance
            reliability = item.get_reliability()
            importance_score = {
                ImportanceLevel.CRITICAL: 1.0,
                ImportanceLevel.HIGH: 0.8,
                ImportanceLevel.MEDIUM: 0.6,
                ImportanceLevel.LOW: 0.4
            }[item.importance]
            
            score = reliability * importance_score * item.get_recency_factor()
            memory_scores.append((score, item_id))
        
        # Keep top memories
        memory_scores.sort(reverse=True)
        to_keep = memory_scores[:self.max_size]
        
        new_items = {}
        for _, item_id in to_keep:
            new_items[item_id] = self.items[item_id]
        
        self.items = new_items
        self._rebuild_indexes()
    
    def _rebuild_indexes(self):
        """Rebuild memory indexes."""
        self.category_index = defaultdict(list)
        self.relationship_graph = defaultdict(list)
        
        for item_id, item in self.items.items():
            self.category_index[item.category].append(item_id)
            if item.subcategory:
                self.category_index[f"{item.category}:{item.subcategory}"].append(item_id)
            
            for rel_target in item.relationships.values():
                self.relationship_graph[item_id].append(rel_target)
    
    def get_by_category(self, category: str, subcategory: str = None) -> List[SemanticMemoryItem]:
        """Get items by category."""
        key = f"{category}:{subcategory}" if subcategory else category
        item_ids = self.category_index.get(key, [])
        return [self.items[item_id] for item_id in item_ids if item_id in self.items]
    
    def search(self, query: str, category: str = None, max_results: int = 10) -> List[SemanticMemoryItem]:
        """Search semantic memory."""
        results = []
        
        # Filter by category if specified
        if category:
            candidate_items = self.get_by_category(category)
        else:
            candidate_items = list(self.items.values())
        
        for item in candidate_items:
            score = item.get_retrieval_score(query)
            if score > 0.1:
                results.append((item, score))
        
        # Sort by score and return top results
        results.sort(key=lambda x: x[1], reverse=True)
        return [item for item, _ in results[:max_results]]
    
    def get_related_items(self, item_id: str) -> List[SemanticMemoryItem]:
        """Get semantically related items."""
        if item_id not in self.items:
            return []
        
        base_item = self.items[item_id]
        related = []
        
        # Find items in same category
        category_items = self.get_by_category(base_item.category, base_item.subcategory)
        
        for item in category_items:
            if item.id == item_id:
                continue
            
            relevance = 0.0
            
            # Shared tags
            if base_item.tags and item.tags:
                shared_tags = set(base_item.tags) & set(item.tags)
                relevance += len(shared_tags) * 0.2
            
            # Content similarity
            content_sim = self._calculate_similarity(base_item.content, item.content)
            relevance += content_sim * 0.5
            
            # Relationship connections
            if item.id in self.relationship_graph.get(item_id, []):
                relevance += 0.3
            
            if relevance > 0.2:
                related.append((item, relevance))
        
        # Sort by relevance
        related.sort(key=lambda x: x[1], reverse=True)
        return [item for item, _ in related[:5]]


class ThreeTierMemorySystem:
    """Unified three-tier memory system."""
    
    def __init__(self, working_size: int = 50, episodic_size: int = 1000, semantic_size: int = 5000):
        self.working_memory = WorkingMemory(working_size)
        self.episodic_memory = EpisodicMemory(episodic_size)
        self.semantic_memory = SemanticMemory(semantic_size)
        self.consolidation_threshold = 5  # Access count for consolidation
    
    def process_interaction(self, user_input: str, ai_response: str, 
                          importance: ImportanceLevel = ImportanceLevel.MEDIUM,
                          event_type: str = "conversation", tags: List[str] = None,
                          emotional_context: str = None) -> Dict[str, Any]:
        """Process an interaction through all memory tiers."""
        
        # Add to working memory
        user_item = self.working_memory.add_item(
            user_input, "user", importance, tags, emotional_context
        )
        ai_item = self.working_memory.add_item(
            ai_response, "ai", importance, tags, emotional_context
        )
        
        # Check if this interaction should be consolidated to episodic memory
        if importance in [ImportanceLevel.HIGH, ImportanceLevel.CRITICAL] or \
           len(self.working_memory.items) > self.working_memory.max_size * 0.8:
            
            # Create episodic memory
            conversation_summary = f"User: {user_input}\nAI: {ai_response}"
            episodic_item = self.episodic_memory.add_item(
                conversation_summary,
                event_type,
                participants=["user", "ai"],
                importance=importance,
                tags=tags,
                emotional_context=emotional_context
            )
            
            # Extract semantic information
            self._extract_semantic_memories(user_input, ai_response, tags)
        
        # Clean up stale working memory
        self.working_memory.clear_stale_items()
        
        return {
            "working_memory_size": len(self.working_memory.items),
            "episodic_memory_size": len(self.episodic_memory.items),
            "semantic_memory_size": len(self.semantic_memory.items),
            "consolidation_occurred": importance in [ImportanceLevel.HIGH, ImportanceLevel.CRITICAL]
        }
    
    def _extract_semantic_memories(self, user_input: str, ai_response: str, tags: List[str] = None):
        """Extract semantic memories from interaction."""
        
        # Look for factual statements or preferences
        fact_patterns = [
            r"I (like|love|enjoy|prefer|hate|dislike) (.+)",
            r"My (favorite|favourite) (.+) is (.+)",
            r"I am (.+)",
            r"I work as (.+)",
            r"I live in (.+)",
            r"My (.+) is (.+)"
        ]
        
        combined_text = f"{user_input} {ai_response}"
        
        for pattern in fact_patterns:
            matches = re.finditer(pattern, combined_text, re.IGNORECASE)
            for match in matches:
                fact_content = match.group(0)
                
                # Determine category
                if any(word in fact_content.lower() for word in ["like", "love", "enjoy", "prefer", "hate", "dislike"]):
                    category = "preferences"
                elif any(word in fact_content.lower() for word in ["work", "job", "career"]):
                    category = "personal_info"
                elif any(word in fact_content.lower() for word in ["live", "from", "location"]):
                    category = "location"
                else:
                    category = "general"
                
                # Add to semantic memory
                self.semantic_memory.add_item(
                    fact_content,
                    category,
                    tags=tags,
                    importance=ImportanceLevel.MEDIUM
                )
    
    def retrieve_relevant_memories(self, query: str, max_results: int = 10) -> Dict[str, List[Any]]:
        """Retrieve relevant memories from all tiers."""
        
        results = {
            "working": self.working_memory.search(query, max_results),
            "episodic": self.episodic_memory.search(query, max_results),
            "semantic": self.semantic_memory.search(query, max_results=max_results)
        }
        
        return results
    
    def get_memory_context(self, query: str = "") -> Dict[str, Any]:
        """Get comprehensive memory context for response generation."""
        
        # Get recent working memory
        recent_context = self.working_memory.get_recent_context()
        
        # Get relevant episodic memories
        relevant_episodes = self.episodic_memory.search(query, max_results=5)
        
        # Get relevant semantic memories
        relevant_facts = self.semantic_memory.search(query, max_results=5)
        
        # Get recent events
        recent_events = self.episodic_memory.get_recent_events(days=7)
        
        return {
            "recent_conversation": [
                {
                    "speaker": item.speaker,
                    "content": item.content,
                    "timestamp": item.timestamp.isoformat(),
                    "emotional_context": item.emotional_context
                }
                for item in recent_context
            ],
            "relevant_episodes": [
                {
                    "event_type": item.event_type,
                    "content": item.content,
                    "participants": item.participants,
                    "timestamp": item.timestamp.isoformat(),
                    "emotional_context": item.emotional_context
                }
                for item in relevant_episodes
            ],
            "relevant_facts": [
                {
                    "category": item.category,
                    "content": item.content,
                    "reliability": item.get_reliability(),
                    "confidence": item.confidence
                }
                for item in relevant_facts
            ],
            "recent_events": [
                {
                    "event_type": item.event_type,
                    "content": item.content,
                    "timestamp": item.timestamp.isoformat()
                }
                for item in recent_events[:3]
            ]
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert memory system to dictionary for serialization."""
        return {
            "working_memory": {
                "conversation_id": self.working_memory.conversation_id,
                "items": [
                    {
                        "id": item.id,
                        "content": item.content,
                        "timestamp": item.timestamp.isoformat(),
                        "importance": item.importance.value,
                        "speaker": item.speaker,
                        "tags": item.tags,
                        "emotional_context": item.emotional_context
                    }
                    for item in self.working_memory.items
                ]
            },
            "episodic_memory": {
                "items": [
                    {
                        "id": item.id,
                        "content": item.content,
                        "timestamp": item.timestamp.isoformat(),
                        "importance": item.importance.value,
                        "event_type": item.event_type,
                        "participants": item.participants,
                        "location": item.location,
                        "outcome": item.outcome,
                        "tags": item.tags,
                        "emotional_context": item.emotional_context
                    }
                    for item in self.episodic_memory.items.values()
                ]
            },
            "semantic_memory": {
                "items": [
                    {
                        "id": item.id,
                        "content": item.content,
                        "timestamp": item.timestamp.isoformat(),
                        "importance": item.importance.value,
                        "category": item.category,
                        "subcategory": item.subcategory,
                        "relationships": item.relationships,
                        "evidence_count": item.evidence_count,
                        "conflicting_evidence": item.conflicting_evidence,
                        "tags": item.tags,
                        "confidence": item.confidence
                    }
                    for item in self.semantic_memory.items.values()
                ]
            }
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "ThreeTierMemorySystem":
        """Create memory system from dictionary."""
        memory_system = cls()
        
        # Restore working memory
        working_data = data.get("working_memory", {})
        memory_system.working_memory.conversation_id = working_data.get("conversation_id", "")
        
        for item_data in working_data.get("items", []):
            item = WorkingMemoryItem(
                id=item_data["id"],
                content=item_data["content"],
                timestamp=datetime.fromisoformat(item_data["timestamp"]),
                importance=ImportanceLevel(item_data["importance"]),
                tags=item_data.get("tags", []),
                emotional_context=item_data.get("emotional_context"),
                conversation_id=memory_system.working_memory.conversation_id,
                speaker=item_data["speaker"]
            )
            memory_system.working_memory.items.append(item)
        
        # Restore episodic memory
        episodic_data = data.get("episodic_memory", {})
        for item_data in episodic_data.get("items", []):
            item = EpisodicMemoryItem(
                id=item_data["id"],
                content=item_data["content"],
                timestamp=datetime.fromisoformat(item_data["timestamp"]),
                importance=ImportanceLevel(item_data["importance"]),
                tags=item_data.get("tags", []),
                emotional_context=item_data.get("emotional_context"),
                event_type=item_data["event_type"],
                participants=item_data.get("participants", []),
                location=item_data.get("location"),
                outcome=item_data.get("outcome")
            )
            memory_system.episodic_memory.items[item.id] = item
        
        memory_system.episodic_memory._rebuild_indexes()
        
        # Restore semantic memory
        semantic_data = data.get("semantic_memory", {})
        for item_data in semantic_data.get("items", []):
            item = SemanticMemoryItem(
                id=item_data["id"],
                content=item_data["content"],
                timestamp=datetime.fromisoformat(item_data["timestamp"]),
                importance=ImportanceLevel(item_data["importance"]),
                tags=item_data.get("tags", []),
                confidence=item_data.get("confidence", 1.0),
                category=item_data["category"],
                subcategory=item_data.get("subcategory"),
                relationships=item_data.get("relationships", {}),
                evidence_count=item_data.get("evidence_count", 1),
                conflicting_evidence=item_data.get("conflicting_evidence", 0)
            )
            memory_system.semantic_memory.items[item.id] = item
        
        memory_system.semantic_memory._rebuild_indexes()
        
        return memory_system