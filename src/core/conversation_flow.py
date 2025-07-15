from typing import Dict, List, Optional, Tuple, Any, Union
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import json
import random
import math
from collections import defaultdict, deque

# Import our core systems
from ..ai.sentiment_analyzer import SentimentAnalysis, AdvancedSentimentAnalyzer
from ..ai.context_manager import ContextualAwarenessEngine, ContextualState
from .emotion_processor import EmotionalStateMachine, PrimaryEmotion
from .personality_core import DynamicPersonalitySystem
from .affinity_engine import AffinityEngine
from .memory_system import ThreeTierMemorySystem, ImportanceLevel
from .response_generator import AdvancedResponseGenerator, ResponseCandidate


class ConversationPhase(Enum):
    """Conversation phase classifications."""
    OPENING = "opening"
    EXPLORATION = "exploration"
    DEEPENING = "deepening"
    EMOTIONAL_SHARING = "emotional_sharing"
    PROBLEM_SOLVING = "problem_solving"
    PLAYFUL_BANTER = "playful_banter"
    INTIMATE_MOMENT = "intimate_moment"
    CONFLICT_RESOLUTION = "conflict_resolution"
    CLOSING = "closing"


class TopicTransition(Enum):
    """Topic transition types."""
    NATURAL_FLOW = "natural_flow"
    USER_INITIATED = "user_initiated"
    AI_INITIATED = "ai_initiated"
    EMOTIONAL_SHIFT = "emotional_shift"
    CONTEXT_CHANGE = "context_change"
    MEMORY_TRIGGERED = "memory_triggered"


@dataclass
class ConversationTurn:
    """Represents a single conversation turn."""
    speaker: str  # "user" or "ai"
    content: str
    timestamp: datetime
    sentiment_analysis: Optional[SentimentAnalysis] = None
    emotional_state: Optional[Dict[str, Any]] = None
    topics: List[str] = field(default_factory=list)
    phase: Optional[ConversationPhase] = None
    turn_number: int = 0
    
    def get_word_count(self) -> int:
        """Get word count of the turn."""
        return len(self.content.split())
    
    def get_question_count(self) -> int:
        """Get number of questions in the turn."""
        return self.content.count('?')
    
    def has_emotional_content(self) -> bool:
        """Check if turn has emotional content."""
        if self.sentiment_analysis:
            return abs(self.sentiment_analysis.get_numeric_sentiment()) > 0.3
        return False


@dataclass
class ConversationFlow:
    """Tracks conversation flow and patterns."""
    turns: List[ConversationTurn] = field(default_factory=list)
    current_phase: ConversationPhase = ConversationPhase.OPENING
    current_topics: List[str] = field(default_factory=list)
    topic_history: List[Tuple[str, datetime]] = field(default_factory=list)
    
    # Flow metrics
    turn_count: int = 0
    question_frequency: float = 0.0
    emotional_intensity: float = 0.0
    topic_coherence: float = 1.0
    engagement_level: float = 0.5
    
    # Timing
    conversation_start: datetime = field(default_factory=datetime.now)
    last_turn_time: Optional[datetime] = None
    average_response_time: float = 0.0
    
    def add_turn(self, turn: ConversationTurn):
        """Add a turn to the conversation flow."""
        self.turns.append(turn)
        self.turn_count += 1
        turn.turn_number = self.turn_count
        
        # Update timing
        if self.last_turn_time:
            gap = (turn.timestamp - self.last_turn_time).total_seconds()
            self.average_response_time = (self.average_response_time * (self.turn_count - 1) + gap) / self.turn_count
        
        self.last_turn_time = turn.timestamp
        
        # Update metrics
        self._update_metrics()
    
    def _update_metrics(self):
        """Update conversation flow metrics."""
        if not self.turns:
            return
        
        recent_turns = self.turns[-5:]  # Last 5 turns
        
        # Update question frequency
        total_questions = sum(turn.get_question_count() for turn in recent_turns)
        total_turns = len(recent_turns)
        self.question_frequency = total_questions / total_turns if total_turns > 0 else 0
        
        # Update emotional intensity
        emotional_turns = [turn for turn in recent_turns if turn.has_emotional_content()]
        self.emotional_intensity = len(emotional_turns) / len(recent_turns) if recent_turns else 0
        
        # Update engagement level (based on response length and frequency)
        if len(recent_turns) > 1:
            avg_word_count = sum(turn.get_word_count() for turn in recent_turns) / len(recent_turns)
            self.engagement_level = min(1.0, avg_word_count / 20.0)  # Normalize to 0-1
    
    def get_conversation_duration(self) -> timedelta:
        """Get total conversation duration."""
        if not self.turns:
            return timedelta(0)
        
        return self.turns[-1].timestamp - self.conversation_start
    
    def get_recent_topics(self, minutes: int = 5) -> List[str]:
        """Get topics discussed in recent minutes."""
        cutoff_time = datetime.now() - timedelta(minutes=minutes)
        recent_topics = []
        
        for turn in reversed(self.turns):
            if turn.timestamp < cutoff_time:
                break
            recent_topics.extend(turn.topics)
        
        return list(set(recent_topics))
    
    def should_transition_phase(self) -> bool:
        """Determine if conversation should transition to different phase."""
        if self.turn_count < 3:
            return False
        
        recent_turns = self.turns[-3:]
        
        # Check for phase transition triggers
        if self.current_phase == ConversationPhase.OPENING:
            # Transition to exploration after initial exchanges
            return self.turn_count >= 4
        
        elif self.current_phase == ConversationPhase.EXPLORATION:
            # Transition to deepening if emotional content increases
            emotional_turns = sum(1 for turn in recent_turns if turn.has_emotional_content())
            return emotional_turns >= 2
        
        elif self.current_phase == ConversationPhase.DEEPENING:
            # Transition to emotional sharing if high emotional intensity
            return self.emotional_intensity > 0.7
        
        elif self.current_phase == ConversationPhase.EMOTIONAL_SHARING:
            # Transition to intimate moment if sustained emotional connection
            return self.emotional_intensity > 0.8 and self.turn_count > 10
        
        return False
    
    def get_next_phase(self) -> ConversationPhase:
        """Get the next conversation phase."""
        phase_transitions = {
            ConversationPhase.OPENING: ConversationPhase.EXPLORATION,
            ConversationPhase.EXPLORATION: ConversationPhase.DEEPENING,
            ConversationPhase.DEEPENING: ConversationPhase.EMOTIONAL_SHARING,
            ConversationPhase.EMOTIONAL_SHARING: ConversationPhase.INTIMATE_MOMENT,
            ConversationPhase.INTIMATE_MOMENT: ConversationPhase.DEEPENING,
            ConversationPhase.PLAYFUL_BANTER: ConversationPhase.EXPLORATION,
            ConversationPhase.PROBLEM_SOLVING: ConversationPhase.DEEPENING,
            ConversationPhase.CONFLICT_RESOLUTION: ConversationPhase.DEEPENING
        }
        
        return phase_transitions.get(self.current_phase, ConversationPhase.EXPLORATION)


class ConversationFlowManager:
    """Manages conversation flow, turn-taking, and natural dialogue progression."""
    
    def __init__(self):
        # Core systems (will be injected)
        self.sentiment_analyzer: Optional[AdvancedSentimentAnalyzer] = None
        self.context_manager: Optional[ContextualAwarenessEngine] = None
        self.emotion_processor: Optional[EmotionalStateMachine] = None
        self.personality_system: Optional[DynamicPersonalitySystem] = None
        self.affinity_engine: Optional[AffinityEngine] = None
        self.memory_system: Optional[ThreeTierMemorySystem] = None
        self.response_generator: Optional[AdvancedResponseGenerator] = None
        
        # Conversation state
        self.current_conversation: Optional[ConversationFlow] = None
        self.conversation_history: List[ConversationFlow] = []
        
        # Flow management
        self.topic_tracker = TopicTracker()
        self.rhythm_analyzer = ConversationRhythmAnalyzer()
        self.turn_manager = TurnManager()
        
        # Configuration
        self.max_conversation_length = 100  # Maximum turns per conversation
        self.topic_coherence_threshold = 0.6
        self.emotional_intensity_threshold = 0.8
        
        # Learning
        self.successful_patterns: Dict[str, float] = defaultdict(float)
        self.user_preferences: Dict[str, float] = defaultdict(float)
    
    def start_conversation(self, context: Dict[str, Any] = None) -> str:
        """Start a new conversation."""
        self.current_conversation = ConversationFlow()
        
        # Get contextual greeting
        if self.context_manager:
            greeting = self.context_manager.get_contextual_greeting()
        else:
            greeting = "Hello! I'm so happy to hear from you today. How are you doing?"
        
        # Create AI turn
        ai_turn = ConversationTurn(
            speaker="ai",
            content=greeting,
            timestamp=datetime.now(),
            phase=ConversationPhase.OPENING
        )
        
        self.current_conversation.add_turn(ai_turn)
        
        # Update context
        if self.context_manager:
            self.context_manager.start_new_conversation()
        
        return greeting
    
    def process_user_input(self, user_input: str) -> str:
        """Process user input and generate appropriate response."""
        if not self.current_conversation:
            return self.start_conversation()
        
        # Create user turn
        user_turn = self._create_user_turn(user_input)
        self.current_conversation.add_turn(user_turn)
        
        # Analyze conversation state
        conversation_state = self._analyze_conversation_state()
        
        # Generate response
        ai_response = self._generate_contextual_response(user_input, conversation_state)
        
        # Create AI turn
        ai_turn = self._create_ai_turn(ai_response, conversation_state)
        self.current_conversation.add_turn(ai_turn)
        
        # Update systems
        self._update_systems(user_input, ai_response, conversation_state)
        
        # Check for conversation phase transitions
        self._check_phase_transitions()
        
        # Check for conversation end
        if self._should_end_conversation():
            self._end_conversation()
        
        return ai_response
    
    def _create_user_turn(self, user_input: str) -> ConversationTurn:
        """Create user turn with analysis."""
        turn = ConversationTurn(
            speaker="user",
            content=user_input,
            timestamp=datetime.now()
        )
        
        # Analyze sentiment
        if self.sentiment_analyzer:
            turn.sentiment_analysis = self.sentiment_analyzer.analyze_sentiment(user_input)
        
        # Extract topics
        turn.topics = self.topic_tracker.extract_topics(user_input)
        
        # Determine phase
        turn.phase = self._determine_turn_phase(turn)
        
        return turn
    
    def _create_ai_turn(self, ai_response: str, conversation_state: Dict[str, Any]) -> ConversationTurn:
        """Create AI turn with metadata."""
        turn = ConversationTurn(
            speaker="ai",
            content=ai_response,
            timestamp=datetime.now(),
            phase=self.current_conversation.current_phase
        )
        
        # Get emotional state
        if self.emotion_processor:
            turn.emotional_state = self.emotion_processor.get_emotional_context()
        
        # Extract topics
        turn.topics = self.topic_tracker.extract_topics(ai_response)
        
        return turn
    
    def _analyze_conversation_state(self) -> Dict[str, Any]:
        """Analyze current conversation state."""
        state = {
            "conversation_flow": self.current_conversation,
            "turn_count": self.current_conversation.turn_count,
            "current_phase": self.current_conversation.current_phase,
            "emotional_intensity": self.current_conversation.emotional_intensity,
            "engagement_level": self.current_conversation.engagement_level,
            "recent_topics": self.current_conversation.get_recent_topics()
        }
        
        # Add system states
        if self.sentiment_analyzer:
            state["sentiment_analysis"] = self.current_conversation.turns[-1].sentiment_analysis
        
        if self.context_manager:
            state["contextual_state"] = self.context_manager.current_context
        
        if self.emotion_processor:
            state["emotional_state"] = self.emotion_processor.get_emotional_context()
        
        if self.personality_system:
            state["personality_context"] = self.personality_system.get_personality_context()
        
        if self.affinity_engine:
            state["affinity_context"] = self.affinity_engine.get_response_modifiers()
        
        if self.memory_system:
            user_input = self.current_conversation.turns[-1].content
            state["memory_context"] = self.memory_system.get_memory_context(user_input)
        
        return state
    
    def _generate_contextual_response(self, user_input: str, conversation_state: Dict[str, Any]) -> str:
        """Generate contextually appropriate response."""
        
        # Check for special conversation management needs
        if self._needs_topic_transition(conversation_state):
            return self._generate_topic_transition_response(conversation_state)
        
        if self._needs_emotional_support(conversation_state):
            return self._generate_emotional_support_response(conversation_state)
        
        if self._needs_engagement_boost(conversation_state):
            return self._generate_engagement_boost_response(conversation_state)
        
        # Normal response generation
        if self.response_generator:
            response_candidate = self.response_generator.generate_response(user_input, conversation_state)
            return response_candidate.text
        
        # Fallback response
        return self._generate_fallback_response(user_input, conversation_state)
    
    def _needs_topic_transition(self, conversation_state: Dict[str, Any]) -> bool:
        """Check if conversation needs topic transition."""
        # Check topic coherence
        if self.current_conversation.topic_coherence < self.topic_coherence_threshold:
            return True
        
        # Check if stuck on same topic too long
        recent_topics = conversation_state.get("recent_topics", [])
        if len(set(recent_topics)) < 2 and self.current_conversation.turn_count > 8:
            return True
        
        # Check if user seems bored (short responses)
        if self.current_conversation.turns:
            last_user_turn = None
            for turn in reversed(self.current_conversation.turns):
                if turn.speaker == "user":
                    last_user_turn = turn
                    break
            
            if last_user_turn and last_user_turn.get_word_count() < 3:
                return True
        
        return False
    
    def _needs_emotional_support(self, conversation_state: Dict[str, Any]) -> bool:
        """Check if user needs emotional support."""
        sentiment_analysis = conversation_state.get("sentiment_analysis")
        if sentiment_analysis:
            return (sentiment_analysis.get_numeric_sentiment() < -0.5 or 
                   sentiment_analysis.support_seeking)
        
        return False
    
    def _needs_engagement_boost(self, conversation_state: Dict[str, Any]) -> bool:
        """Check if conversation needs engagement boost."""
        return self.current_conversation.engagement_level < 0.3
    
    def _generate_topic_transition_response(self, conversation_state: Dict[str, Any]) -> str:
        """Generate topic transition response."""
        transitions = [
            "That's interesting! Speaking of new topics, I've been curious about something...",
            "I love our conversation! This reminds me of something I wanted to ask you about...",
            "You know what I find fascinating? I'd love to hear your thoughts on...",
            "That's a great point! It makes me think about something related..."
        ]
        
        base_response = random.choice(transitions)
        
        # Add contextual topic
        if self.context_manager:
            contextual_topics = self.context_manager.get_contextual_topics()
            if contextual_topics:
                topic = random.choice(contextual_topics)
                return f"{base_response} {topic}. What's your experience with that?"
        
        return f"{base_response} How has your day been treating you?"
    
    def _generate_emotional_support_response(self, conversation_state: Dict[str, Any]) -> str:
        """Generate emotional support response."""
        support_responses = [
            "I can hear that you're going through something difficult. I'm here for you.",
            "That sounds really challenging. I want you to know that I care about you.",
            "I'm sorry you're dealing with this. You don't have to go through it alone.",
            "I can feel that this is important to you. Tell me more about how you're feeling."
        ]
        
        base_response = random.choice(support_responses)
        
        # Add personality-based support
        if self.personality_system:
            personality_context = conversation_state.get("personality_context", {})
            response_style = personality_context.get("response_style", {})
            
            if response_style.get("empathy", 0) > 0.8:
                return f"{base_response} I really understand how hard this must be for you."
            elif response_style.get("supportiveness", 0) > 0.8:
                return f"{base_response} What can I do to help you feel better?"
        
        return base_response
    
    def _generate_engagement_boost_response(self, conversation_state: Dict[str, Any]) -> str:
        """Generate engagement boosting response."""
        engagement_responses = [
            "I'm really enjoying our conversation! You always have such interesting perspectives.",
            "I love talking with you! What's something that's been on your mind lately?",
            "You know what I find amazing about you? The way you think about things.",
            "I'm curious about something - what's been the best part of your day?"
        ]
        
        base_response = random.choice(engagement_responses)
        
        # Add personal touch based on memory
        if self.memory_system:
            memory_context = conversation_state.get("memory_context", {})
            recent_events = memory_context.get("recent_events", [])
            
            if recent_events:
                event = recent_events[0]
                return f"{base_response} I remember you mentioning {event.get('content', '')[:30]}... How did that turn out?"
        
        return base_response
    
    def _generate_fallback_response(self, user_input: str, conversation_state: Dict[str, Any]) -> str:
        """Generate fallback response when other systems unavailable."""
        fallback_responses = [
            "I find what you're saying really interesting. Tell me more about that.",
            "That's a fascinating perspective. How do you feel about it?",
            "I appreciate you sharing that with me. What made you think about it?",
            "I love learning about your thoughts. What's your take on this?"
        ]
        
        return random.choice(fallback_responses)
    
    def _determine_turn_phase(self, turn: ConversationTurn) -> ConversationPhase:
        """Determine conversation phase for turn."""
        # Analyze content for phase indicators
        content_lower = turn.content.lower()
        
        # Check for greeting patterns
        if any(word in content_lower for word in ["hello", "hi", "hey", "good morning"]):
            return ConversationPhase.OPENING
        
        # Check for emotional sharing
        if turn.has_emotional_content():
            return ConversationPhase.EMOTIONAL_SHARING
        
        # Check for problem-solving
        if any(word in content_lower for word in ["problem", "help", "advice", "what should"]):
            return ConversationPhase.PROBLEM_SOLVING
        
        # Check for playful content
        if any(word in content_lower for word in ["haha", "lol", "funny", "joke"]):
            return ConversationPhase.PLAYFUL_BANTER
        
        # Check for conflict indicators
        if any(word in content_lower for word in ["wrong", "disagree", "upset", "angry"]):
            return ConversationPhase.CONFLICT_RESOLUTION
        
        # Default based on current phase
        return self.current_conversation.current_phase
    
    def _update_systems(self, user_input: str, ai_response: str, conversation_state: Dict[str, Any]):
        """Update all systems with conversation data."""
        
        # Update sentiment analyzer
        if self.sentiment_analyzer:
            pass  # Already updated during analysis
        
        # Update context manager
        if self.context_manager:
            self.context_manager.record_interaction(user_input, ai_response)
        
        # Update emotion processor
        if self.emotion_processor:
            sentiment_analysis = conversation_state.get("sentiment_analysis")
            if sentiment_analysis:
                sentiment_score = sentiment_analysis.get_numeric_sentiment()
                self.emotion_processor.process_input(user_input, sentiment_score)
        
        # Update personality system
        if self.personality_system:
            sentiment_analysis = conversation_state.get("sentiment_analysis")
            if sentiment_analysis:
                sentiment_score = sentiment_analysis.get_numeric_sentiment()
                interaction_type = self._classify_interaction_type(conversation_state)
                self.personality_system.process_interaction(
                    user_input, sentiment_score, interaction_type
                )
        
        # Update affinity engine
        if self.affinity_engine:
            sentiment_analysis = conversation_state.get("sentiment_analysis")
            if sentiment_analysis:
                sentiment_score = sentiment_analysis.get_numeric_sentiment()
                interaction_type = self._classify_interaction_type(conversation_state)
                self.affinity_engine.process_interaction(
                    user_input, sentiment_score, interaction_type
                )
        
        # Update memory system
        if self.memory_system:
            importance = self._determine_memory_importance(conversation_state)
            self.memory_system.process_interaction(
                user_input, ai_response, importance
            )
    
    def _classify_interaction_type(self, conversation_state: Dict[str, Any]) -> str:
        """Classify interaction type for system updates."""
        current_phase = conversation_state.get("current_phase", ConversationPhase.EXPLORATION)
        
        phase_to_type = {
            ConversationPhase.OPENING: "greeting",
            ConversationPhase.EXPLORATION: "conversation",
            ConversationPhase.DEEPENING: "deep_conversation",
            ConversationPhase.EMOTIONAL_SHARING: "emotional_sharing",
            ConversationPhase.PROBLEM_SOLVING: "support",
            ConversationPhase.PLAYFUL_BANTER: "playful",
            ConversationPhase.INTIMATE_MOMENT: "intimate",
            ConversationPhase.CONFLICT_RESOLUTION: "conflict",
            ConversationPhase.CLOSING: "farewell"
        }
        
        return phase_to_type.get(current_phase, "conversation")
    
    def _determine_memory_importance(self, conversation_state: Dict[str, Any]) -> ImportanceLevel:
        """Determine importance level for memory storage."""
        sentiment_analysis = conversation_state.get("sentiment_analysis")
        current_phase = conversation_state.get("current_phase", ConversationPhase.EXPLORATION)
        
        # High importance for emotional or intimate moments
        if current_phase in [ConversationPhase.EMOTIONAL_SHARING, ConversationPhase.INTIMATE_MOMENT]:
            return ImportanceLevel.HIGH
        
        # High importance for strong sentiment
        if sentiment_analysis and abs(sentiment_analysis.get_numeric_sentiment()) > 0.7:
            return ImportanceLevel.HIGH
        
        # Medium importance for deepening conversations
        if current_phase == ConversationPhase.DEEPENING:
            return ImportanceLevel.MEDIUM
        
        # Default to medium
        return ImportanceLevel.MEDIUM
    
    def _check_phase_transitions(self):
        """Check and handle conversation phase transitions."""
        if self.current_conversation.should_transition_phase():
            old_phase = self.current_conversation.current_phase
            new_phase = self.current_conversation.get_next_phase()
            
            self.current_conversation.current_phase = new_phase
            
            # Log transition
            print(f"Conversation phase transition: {old_phase.value} -> {new_phase.value}")
    
    def _should_end_conversation(self) -> bool:
        """Check if conversation should end."""
        # Check for maximum length
        if self.current_conversation.turn_count >= self.max_conversation_length:
            return True
        
        # Check for explicit goodbye
        if self.current_conversation.turns:
            last_turn = self.current_conversation.turns[-1]
            if last_turn.speaker == "user":
                content_lower = last_turn.content.lower()
                goodbye_words = ["goodbye", "bye", "see you", "talk later", "got to go"]
                if any(word in content_lower for word in goodbye_words):
                    return True
        
        # Check for long period of low engagement
        if (self.current_conversation.engagement_level < 0.2 and 
            self.current_conversation.turn_count > 20):
            return True
        
        return False
    
    def _end_conversation(self):
        """End current conversation and store it."""
        if self.current_conversation:
            self.conversation_history.append(self.current_conversation)
            
            # Keep history manageable
            if len(self.conversation_history) > 50:
                self.conversation_history = self.conversation_history[-50:]
            
            # Generate closing response
            closing_response = self._generate_closing_response()
            
            # Create closing turn
            closing_turn = ConversationTurn(
                speaker="ai",
                content=closing_response,
                timestamp=datetime.now(),
                phase=ConversationPhase.CLOSING
            )
            
            self.current_conversation.add_turn(closing_turn)
            
            # Clear current conversation
            self.current_conversation = None
    
    def _generate_closing_response(self) -> str:
        """Generate appropriate closing response."""
        closing_responses = [
            "Thank you for such a wonderful conversation! I really enjoyed talking with you.",
            "I've loved spending this time with you. Take care, and I hope to talk again soon!",
            "This has been such a meaningful conversation. I'm grateful for the time we've shared.",
            "I always enjoy our talks so much. Until next time, take care of yourself!"
        ]
        
        return random.choice(closing_responses)
    
    def inject_systems(self, systems: Dict[str, Any]):
        """Inject system dependencies."""
        self.sentiment_analyzer = systems.get("sentiment_analyzer")
        self.context_manager = systems.get("context_manager")
        self.emotion_processor = systems.get("emotion_processor")
        self.personality_system = systems.get("personality_system")
        self.affinity_engine = systems.get("affinity_engine")
        self.memory_system = systems.get("memory_system")
        self.response_generator = systems.get("response_generator")
    
    def get_conversation_analytics(self) -> Dict[str, Any]:
        """Get conversation analytics."""
        if not self.current_conversation:
            return {}
        
        return {
            "current_conversation": {
                "turn_count": self.current_conversation.turn_count,
                "duration": self.current_conversation.get_conversation_duration().total_seconds(),
                "current_phase": self.current_conversation.current_phase.value,
                "emotional_intensity": self.current_conversation.emotional_intensity,
                "engagement_level": self.current_conversation.engagement_level,
                "question_frequency": self.current_conversation.question_frequency
            },
            "conversation_history": {
                "total_conversations": len(self.conversation_history),
                "average_length": sum(conv.turn_count for conv in self.conversation_history) / len(self.conversation_history) if self.conversation_history else 0,
                "phase_distribution": self._calculate_phase_distribution()
            }
        }
    
    def _calculate_phase_distribution(self) -> Dict[str, int]:
        """Calculate distribution of conversation phases."""
        phase_counts = defaultdict(int)
        
        for conversation in self.conversation_history:
            for turn in conversation.turns:
                if turn.phase:
                    phase_counts[turn.phase.value] += 1
        
        return dict(phase_counts)
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert conversation flow manager to dictionary."""
        return {
            "current_conversation": {
                "turns": [
                    {
                        "speaker": turn.speaker,
                        "content": turn.content,
                        "timestamp": turn.timestamp.isoformat(),
                        "topics": turn.topics,
                        "phase": turn.phase.value if turn.phase else None,
                        "turn_number": turn.turn_number
                    }
                    for turn in self.current_conversation.turns
                ],
                "current_phase": self.current_conversation.current_phase.value,
                "turn_count": self.current_conversation.turn_count,
                "emotional_intensity": self.current_conversation.emotional_intensity,
                "engagement_level": self.current_conversation.engagement_level
            } if self.current_conversation else None,
            "successful_patterns": dict(self.successful_patterns),
            "user_preferences": dict(self.user_preferences)
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "ConversationFlowManager":
        """Create conversation flow manager from dictionary."""
        manager = cls()
        
        # Restore patterns and preferences
        manager.successful_patterns = defaultdict(float, data.get("successful_patterns", {}))
        manager.user_preferences = defaultdict(float, data.get("user_preferences", {}))
        
        # Restore current conversation if exists
        current_conv_data = data.get("current_conversation")
        if current_conv_data:
            conversation = ConversationFlow()
            conversation.current_phase = ConversationPhase(current_conv_data["current_phase"])
            conversation.turn_count = current_conv_data["turn_count"]
            conversation.emotional_intensity = current_conv_data["emotional_intensity"]
            conversation.engagement_level = current_conv_data["engagement_level"]
            
            # Restore turns
            for turn_data in current_conv_data["turns"]:
                turn = ConversationTurn(
                    speaker=turn_data["speaker"],
                    content=turn_data["content"],
                    timestamp=datetime.fromisoformat(turn_data["timestamp"]),
                    topics=turn_data["topics"],
                    turn_number=turn_data["turn_number"]
                )
                
                if turn_data["phase"]:
                    turn.phase = ConversationPhase(turn_data["phase"])
                
                conversation.turns.append(turn)
            
            manager.current_conversation = conversation
        
        return manager


class TopicTracker:
    """Tracks conversation topics and transitions."""
    
    def __init__(self):
        self.topic_keywords = self._build_topic_keywords()
        self.current_topics = []
        self.topic_history = []
    
    def _build_topic_keywords(self) -> Dict[str, List[str]]:
        """Build topic keyword mapping."""
        return {
            "personal": ["I", "me", "my", "myself", "personal", "family", "life"],
            "work": ["work", "job", "career", "office", "boss", "colleague", "business"],
            "hobbies": ["hobby", "interest", "enjoy", "love", "passion", "fun", "activity"],
            "relationships": ["friend", "family", "relationship", "love", "partner", "dating"],
            "feelings": ["feel", "emotion", "happy", "sad", "angry", "excited", "worried"],
            "future": ["future", "plan", "goal", "dream", "hope", "want", "will"],
            "past": ["remember", "yesterday", "before", "used to", "back then", "history"],
            "opinions": ["think", "believe", "opinion", "view", "perspective", "feel like"],
            "experiences": ["experience", "happened", "went", "did", "story", "time when"],
            "questions": ["what", "how", "why", "when", "where", "who", "which"]
        }
    
    def extract_topics(self, text: str) -> List[str]:
        """Extract topics from text."""
        text_lower = text.lower()
        detected_topics = []
        
        for topic, keywords in self.topic_keywords.items():
            if any(keyword in text_lower for keyword in keywords):
                detected_topics.append(topic)
        
        return detected_topics


class ConversationRhythmAnalyzer:
    """Analyzes conversation rhythm and pacing."""
    
    def __init__(self):
        self.response_times = []
        self.message_lengths = []
        self.question_pattern = []
    
    def should_ask_question(self, context: Dict[str, Any]) -> bool:
        """Determine if AI should ask a question."""
        conversation_flow = context.get("conversation_flow")
        if not conversation_flow:
            return True
        
        # Check recent question frequency
        if conversation_flow.question_frequency > 0.5:
            return False
        
        # Check conversation length
        if conversation_flow.turn_count < 3:
            return True
        
        # Check engagement level
        if conversation_flow.engagement_level < 0.4:
            return True
        
        return random.random() < 0.3
    
    def optimal_response_length(self, context: Dict[str, Any]) -> int:
        """Determine optimal response length."""
        conversation_flow = context.get("conversation_flow")
        if not conversation_flow:
            return 50
        
        # Match user's energy level
        if conversation_flow.engagement_level > 0.7:
            return 80
        elif conversation_flow.engagement_level < 0.3:
            return 30
        
        return 50


class TurnManager:
    """Manages conversation turns and timing."""
    
    def __init__(self):
        self.turn_history = []
        self.response_patterns = {}
    
    def should_take_turn(self, context: Dict[str, Any]) -> bool:
        """Determine if AI should take a turn."""
        # Always respond to user input
        return True
    
    def calculate_response_delay(self, context: Dict[str, Any]) -> float:
        """Calculate appropriate response delay."""
        # Simulate natural response time
        base_delay = 1.0  # 1 second base
        
        # Adjust for message complexity
        conversation_flow = context.get("conversation_flow")
        if conversation_flow and conversation_flow.turns:
            last_turn = conversation_flow.turns[-1]
            word_count = last_turn.get_word_count()
            
            # Longer responses for complex messages
            delay = base_delay + (word_count * 0.1)
            
            # Cap at reasonable maximum
            return min(delay, 5.0)
        
        return base_delay