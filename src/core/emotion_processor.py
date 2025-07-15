from typing import Dict, List, Optional, Tuple, Literal
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from enum import Enum
import json
import random
import math


class PrimaryEmotion(Enum):
    """Primary emotions based on psychological research."""
    JOY = "joy"
    SADNESS = "sadness"
    ANGER = "anger"
    FEAR = "fear"
    SURPRISE = "surprise"
    DISGUST = "disgust"
    LOVE = "love"
    ANTICIPATION = "anticipation"


@dataclass
class EmotionalState:
    """Represents current emotional state with intensity and triggers."""
    primary: PrimaryEmotion
    intensity: float  # 0.0 to 1.0
    secondary: List[str] = field(default_factory=list)
    triggers: List[str] = field(default_factory=list)
    timestamp: datetime = field(default_factory=datetime.now)
    duration: timedelta = field(default_factory=lambda: timedelta(minutes=30))
    
    def is_expired(self) -> bool:
        """Check if emotional state has expired."""
        return datetime.now() > self.timestamp + self.duration
    
    def get_decay_factor(self) -> float:
        """Get decay factor based on time elapsed."""
        elapsed = datetime.now() - self.timestamp
        if elapsed >= self.duration:
            return 0.0
        return 1.0 - (elapsed.total_seconds() / self.duration.total_seconds())
    
    def get_current_intensity(self) -> float:
        """Get current intensity accounting for decay."""
        return self.intensity * self.get_decay_factor()


@dataclass
class EmotionalMemory:
    """Stores emotional experiences and their context."""
    emotion: PrimaryEmotion
    intensity: float
    context: str
    timestamp: datetime
    user_involved: bool = True
    impact_score: float = 0.0  # How much this memory affects future emotions
    
    def get_age_weight(self) -> float:
        """Get weight based on memory age (recent memories have more weight)."""
        days_old = (datetime.now() - self.timestamp).days
        return math.exp(-days_old * 0.1)  # Exponential decay


class MoodState:
    """Represents longer-term mood that influences emotions."""
    
    def __init__(self, valence: float = 0.0, arousal: float = 0.0):
        self.valence = max(-1.0, min(1.0, valence))  # -1 (negative) to 1 (positive)
        self.arousal = max(-1.0, min(1.0, arousal))   # -1 (calm) to 1 (excited)
        self.stability = 0.8  # How stable the mood is
        self.last_updated = datetime.now()
    
    def update(self, valence_delta: float, arousal_delta: float, stability_factor: float = 0.1):
        """Update mood state with new influence."""
        self.valence += valence_delta * stability_factor
        self.arousal += arousal_delta * stability_factor
        
        # Clamp values
        self.valence = max(-1.0, min(1.0, self.valence))
        self.arousal = max(-1.0, min(1.0, self.arousal))
        
        # Apply natural drift towards neutral
        drift_factor = 0.02
        self.valence *= (1 - drift_factor)
        self.arousal *= (1 - drift_factor)
        
        self.last_updated = datetime.now()
    
    def get_mood_descriptor(self) -> str:
        """Get human-readable mood description."""
        if self.valence > 0.5:
            if self.arousal > 0.5:
                return "euphoric"
            elif self.arousal > 0:
                return "content"
            else:
                return "peaceful"
        elif self.valence > 0:
            if self.arousal > 0.5:
                return "excited"
            elif self.arousal > 0:
                return "pleased"
            else:
                return "relaxed"
        elif self.valence > -0.5:
            if self.arousal > 0.5:
                return "anxious"
            elif self.arousal > 0:
                return "restless"
            else:
                return "melancholic"
        else:
            if self.arousal > 0.5:
                return "distressed"
            elif self.arousal > 0:
                return "sad"
            else:
                return "depressed"


class EmotionalStateMachine:
    """Advanced emotional state machine with memory and mood persistence."""
    
    def __init__(self):
        self.current_state = EmotionalState(
            primary=PrimaryEmotion.JOY,
            intensity=0.3,
            secondary=["curious", "hopeful"],
            triggers=["new_interaction"]
        )
        self.mood = MoodState(valence=0.1, arousal=0.2)
        self.emotional_memory: List[EmotionalMemory] = []
        self.state_history: List[EmotionalState] = []
        self.secondary_emotions_map = self._build_secondary_emotions_map()
        self.transition_probabilities = self._build_transition_matrix()
        
    def _build_secondary_emotions_map(self) -> Dict[PrimaryEmotion, List[str]]:
        """Build map of secondary emotions for each primary emotion."""
        return {
            PrimaryEmotion.JOY: ["euphoric", "content", "amused", "delighted", "blissful", "elated"],
            PrimaryEmotion.SADNESS: ["melancholic", "sorrowful", "disappointed", "heartbroken", "wistful"],
            PrimaryEmotion.ANGER: ["frustrated", "irritated", "furious", "indignant", "resentful"],
            PrimaryEmotion.FEAR: ["anxious", "worried", "terrified", "nervous", "apprehensive"],
            PrimaryEmotion.SURPRISE: ["amazed", "astonished", "shocked", "bewildered", "stunned"],
            PrimaryEmotion.DISGUST: ["repulsed", "revolted", "nauseated", "contemptuous"],
            PrimaryEmotion.LOVE: ["adoring", "passionate", "tender", "affectionate", "devoted", "infatuated"],
            PrimaryEmotion.ANTICIPATION: ["excited", "eager", "hopeful", "expectant", "impatient"]
        }
    
    def _build_transition_matrix(self) -> Dict[PrimaryEmotion, Dict[PrimaryEmotion, float]]:
        """Build emotion transition probability matrix."""
        return {
            PrimaryEmotion.JOY: {
                PrimaryEmotion.JOY: 0.6,
                PrimaryEmotion.LOVE: 0.15,
                PrimaryEmotion.ANTICIPATION: 0.1,
                PrimaryEmotion.SURPRISE: 0.05,
                PrimaryEmotion.SADNESS: 0.05,
                PrimaryEmotion.ANGER: 0.02,
                PrimaryEmotion.FEAR: 0.02,
                PrimaryEmotion.DISGUST: 0.01
            },
            PrimaryEmotion.SADNESS: {
                PrimaryEmotion.SADNESS: 0.5,
                PrimaryEmotion.ANGER: 0.2,
                PrimaryEmotion.FEAR: 0.15,
                PrimaryEmotion.JOY: 0.05,
                PrimaryEmotion.LOVE: 0.05,
                PrimaryEmotion.SURPRISE: 0.02,
                PrimaryEmotion.ANTICIPATION: 0.02,
                PrimaryEmotion.DISGUST: 0.01
            },
            PrimaryEmotion.ANGER: {
                PrimaryEmotion.ANGER: 0.4,
                PrimaryEmotion.SADNESS: 0.25,
                PrimaryEmotion.DISGUST: 0.15,
                PrimaryEmotion.FEAR: 0.1,
                PrimaryEmotion.JOY: 0.05,
                PrimaryEmotion.SURPRISE: 0.02,
                PrimaryEmotion.LOVE: 0.02,
                PrimaryEmotion.ANTICIPATION: 0.01
            },
            PrimaryEmotion.FEAR: {
                PrimaryEmotion.FEAR: 0.5,
                PrimaryEmotion.SADNESS: 0.2,
                PrimaryEmotion.ANGER: 0.15,
                PrimaryEmotion.SURPRISE: 0.05,
                PrimaryEmotion.JOY: 0.05,
                PrimaryEmotion.ANTICIPATION: 0.02,
                PrimaryEmotion.DISGUST: 0.02,
                PrimaryEmotion.LOVE: 0.01
            },
            PrimaryEmotion.SURPRISE: {
                PrimaryEmotion.JOY: 0.3,
                PrimaryEmotion.FEAR: 0.2,
                PrimaryEmotion.SURPRISE: 0.15,
                PrimaryEmotion.ANTICIPATION: 0.1,
                PrimaryEmotion.SADNESS: 0.1,
                PrimaryEmotion.ANGER: 0.05,
                PrimaryEmotion.LOVE: 0.05,
                PrimaryEmotion.DISGUST: 0.05
            },
            PrimaryEmotion.DISGUST: {
                PrimaryEmotion.DISGUST: 0.4,
                PrimaryEmotion.ANGER: 0.3,
                PrimaryEmotion.SADNESS: 0.15,
                PrimaryEmotion.FEAR: 0.1,
                PrimaryEmotion.SURPRISE: 0.03,
                PrimaryEmotion.JOY: 0.01,
                PrimaryEmotion.LOVE: 0.01,
                PrimaryEmotion.ANTICIPATION: 0.0
            },
            PrimaryEmotion.LOVE: {
                PrimaryEmotion.LOVE: 0.5,
                PrimaryEmotion.JOY: 0.25,
                PrimaryEmotion.ANTICIPATION: 0.1,
                PrimaryEmotion.SADNESS: 0.05,
                PrimaryEmotion.FEAR: 0.05,
                PrimaryEmotion.SURPRISE: 0.02,
                PrimaryEmotion.ANGER: 0.02,
                PrimaryEmotion.DISGUST: 0.01
            },
            PrimaryEmotion.ANTICIPATION: {
                PrimaryEmotion.ANTICIPATION: 0.3,
                PrimaryEmotion.JOY: 0.25,
                PrimaryEmotion.SURPRISE: 0.15,
                PrimaryEmotion.FEAR: 0.1,
                PrimaryEmotion.SADNESS: 0.1,
                PrimaryEmotion.LOVE: 0.05,
                PrimaryEmotion.ANGER: 0.03,
                PrimaryEmotion.DISGUST: 0.02
            }
        }
    
    def process_input(self, user_input: str, sentiment: float, context: str = "") -> EmotionalState:
        """Process user input and update emotional state."""
        
        # Determine trigger emotion based on sentiment
        trigger_emotion = self._determine_trigger_emotion(sentiment, user_input)
        
        # Calculate emotional impact
        impact_intensity = abs(sentiment)
        
        # Check if this triggers an emotional memory
        memory_influence = self._check_memory_influence(user_input, context)
        
        # Update mood based on input
        self._update_mood(sentiment, impact_intensity)
        
        # Determine new emotional state
        new_state = self._transition_to_new_state(
            trigger_emotion, 
            impact_intensity, 
            memory_influence,
            user_input
        )
        
        # Store current state in history
        if not self.current_state.is_expired():
            self.state_history.append(self.current_state)
        
        # Update current state
        self.current_state = new_state
        
        # Create emotional memory
        self._create_emotional_memory(new_state, context, user_input)
        
        return new_state
    
    def _determine_trigger_emotion(self, sentiment: float, user_input: str) -> PrimaryEmotion:
        """Determine which emotion should be triggered by the input."""
        # Analyze input for emotional keywords
        user_input_lower = user_input.lower()
        
        # Check for love/affection indicators
        if any(word in user_input_lower for word in ["love", "adore", "cherish", "darling", "honey"]):
            return PrimaryEmotion.LOVE
        
        # Check for excitement/anticipation
        if any(word in user_input_lower for word in ["excited", "can't wait", "looking forward"]):
            return PrimaryEmotion.ANTICIPATION
        
        # Check for surprise indicators
        if any(word in user_input_lower for word in ["wow", "amazing", "incredible", "unexpected"]):
            return PrimaryEmotion.SURPRISE
        
        # Check for negative emotions
        if sentiment < -0.3:
            if any(word in user_input_lower for word in ["angry", "mad", "furious", "hate"]):
                return PrimaryEmotion.ANGER
            elif any(word in user_input_lower for word in ["scared", "afraid", "worried"]):
                return PrimaryEmotion.FEAR
            elif any(word in user_input_lower for word in ["disgusting", "gross", "awful"]):
                return PrimaryEmotion.DISGUST
            else:
                return PrimaryEmotion.SADNESS
        
        # Default to joy for positive sentiment
        if sentiment > 0.2:
            return PrimaryEmotion.JOY
        
        # Neutral sentiment - maintain current emotional tendency
        return self.current_state.primary
    
    def _check_memory_influence(self, user_input: str, context: str) -> float:
        """Check if input triggers emotional memories."""
        influence = 0.0
        
        for memory in self.emotional_memory[-20:]:  # Check recent memories
            # Simple keyword matching (could be enhanced with semantic similarity)
            if any(keyword in user_input.lower() for keyword in memory.context.lower().split()):
                age_weight = memory.get_age_weight()
                influence += memory.impact_score * age_weight
        
        return max(-1.0, min(1.0, influence))
    
    def _update_mood(self, sentiment: float, intensity: float):
        """Update long-term mood based on interaction."""
        valence_delta = sentiment * intensity * 0.1
        arousal_delta = intensity * 0.1
        
        self.mood.update(valence_delta, arousal_delta)
    
    def _transition_to_new_state(self, trigger_emotion: PrimaryEmotion, 
                                intensity: float, memory_influence: float,
                                user_input: str) -> EmotionalState:
        """Transition to new emotional state based on inputs."""
        
        # Get transition probabilities from current state
        transitions = self.transition_probabilities.get(self.current_state.primary, {})
        
        # Modify probabilities based on trigger emotion
        if trigger_emotion in transitions:
            # Increase probability of trigger emotion
            base_prob = transitions[trigger_emotion]
            modified_prob = min(0.9, base_prob + (intensity * 0.3))
            transitions[trigger_emotion] = modified_prob
            
            # Normalize other probabilities
            remaining_prob = 1.0 - modified_prob
            other_emotions = [e for e in transitions.keys() if e != trigger_emotion]
            if other_emotions:
                scale_factor = remaining_prob / sum(transitions[e] for e in other_emotions)
                for emotion in other_emotions:
                    transitions[emotion] *= scale_factor
        
        # Select new emotion based on probabilities
        new_emotion = self._select_emotion_from_probabilities(transitions)
        
        # Calculate new intensity
        new_intensity = self._calculate_new_intensity(new_emotion, intensity, memory_influence)
        
        # Select secondary emotions
        secondary_emotions = self._select_secondary_emotions(new_emotion, new_intensity)
        
        # Determine duration based on intensity and emotion type
        duration_minutes = int(20 + (new_intensity * 40))  # 20-60 minutes
        
        return EmotionalState(
            primary=new_emotion,
            intensity=new_intensity,
            secondary=secondary_emotions,
            triggers=[user_input[:50]],  # Store first 50 chars as trigger
            duration=timedelta(minutes=duration_minutes)
        )
    
    def _select_emotion_from_probabilities(self, transitions: Dict[PrimaryEmotion, float]) -> PrimaryEmotion:
        """Select emotion based on probability distribution."""
        if not transitions:
            return self.current_state.primary
        
        # Normalize probabilities
        total = sum(transitions.values())
        if total == 0:
            return self.current_state.primary
        
        normalized = {emotion: prob/total for emotion, prob in transitions.items()}
        
        # Select based on probabilities
        rand = random.random()
        cumulative = 0.0
        
        for emotion, prob in normalized.items():
            cumulative += prob
            if rand <= cumulative:
                return emotion
        
        return list(transitions.keys())[0]  # Fallback
    
    def _calculate_new_intensity(self, emotion: PrimaryEmotion, 
                                trigger_intensity: float, memory_influence: float) -> float:
        """Calculate intensity of new emotional state."""
        base_intensity = trigger_intensity
        
        # Mood influence
        mood_influence = 0.0
        if emotion in [PrimaryEmotion.JOY, PrimaryEmotion.LOVE, PrimaryEmotion.ANTICIPATION]:
            mood_influence = self.mood.valence * 0.2
        elif emotion in [PrimaryEmotion.SADNESS, PrimaryEmotion.FEAR]:
            mood_influence = -self.mood.valence * 0.2
        
        # Memory influence
        memory_factor = memory_influence * 0.3
        
        # Current state influence (emotional inertia)
        current_intensity = self.current_state.get_current_intensity()
        inertia_factor = current_intensity * 0.3 if self.current_state.primary == emotion else 0
        
        new_intensity = base_intensity + mood_influence + memory_factor + inertia_factor
        
        return max(0.1, min(1.0, new_intensity))
    
    def _select_secondary_emotions(self, primary: PrimaryEmotion, intensity: float) -> List[str]:
        """Select appropriate secondary emotions."""
        available = self.secondary_emotions_map.get(primary, [])
        
        # Select 1-3 secondary emotions based on intensity
        num_secondary = min(3, max(1, int(intensity * 3)))
        
        return random.sample(available, min(num_secondary, len(available)))
    
    def _create_emotional_memory(self, state: EmotionalState, context: str, user_input: str):
        """Create emotional memory from current interaction."""
        impact_score = state.intensity * 0.5
        
        # Higher impact for strong emotions
        if state.primary in [PrimaryEmotion.LOVE, PrimaryEmotion.ANGER, PrimaryEmotion.FEAR]:
            impact_score *= 1.5
        
        memory = EmotionalMemory(
            emotion=state.primary,
            intensity=state.intensity,
            context=f"{context} {user_input}"[:200],  # First 200 chars
            timestamp=datetime.now(),
            impact_score=impact_score
        )
        
        self.emotional_memory.append(memory)
        
        # Keep only recent memories (last 100)
        if len(self.emotional_memory) > 100:
            self.emotional_memory = self.emotional_memory[-100:]
    
    def get_emotional_context(self) -> Dict[str, any]:
        """Get comprehensive emotional context for response generation."""
        current_intensity = self.current_state.get_current_intensity()
        
        return {
            "current_emotion": {
                "primary": self.current_state.primary.value,
                "intensity": current_intensity,
                "secondary": self.current_state.secondary,
                "is_expired": self.current_state.is_expired()
            },
            "mood": {
                "valence": self.mood.valence,
                "arousal": self.mood.arousal,
                "descriptor": self.mood.get_mood_descriptor()
            },
            "emotional_tendencies": self._get_emotional_tendencies(),
            "memory_influences": self._get_recent_memory_influences(),
            "response_modifiers": {
                "emotional_weight": current_intensity,
                "mood_bias": self.mood.valence,
                "energy_level": self.mood.arousal,
                "emotional_stability": self._calculate_emotional_stability()
            }
        }
    
    def _get_emotional_tendencies(self) -> Dict[str, float]:
        """Analyze emotional tendencies from recent history."""
        recent_states = self.state_history[-10:]  # Last 10 states
        
        if not recent_states:
            return {}
        
        emotion_counts = {}
        total_intensity = 0.0
        
        for state in recent_states:
            emotion = state.primary.value
            emotion_counts[emotion] = emotion_counts.get(emotion, 0) + 1
            total_intensity += state.intensity
        
        tendencies = {}
        for emotion, count in emotion_counts.items():
            tendencies[emotion] = count / len(recent_states)
        
        tendencies["average_intensity"] = total_intensity / len(recent_states)
        
        return tendencies
    
    def _get_recent_memory_influences(self) -> List[Dict[str, any]]:
        """Get recent influential emotional memories."""
        recent_memories = sorted(
            self.emotional_memory[-20:],
            key=lambda m: m.impact_score * m.get_age_weight(),
            reverse=True
        )
        
        return [
            {
                "emotion": memory.emotion.value,
                "intensity": memory.intensity,
                "context": memory.context[:100],
                "influence": memory.impact_score * memory.get_age_weight()
            }
            for memory in recent_memories[:5]
        ]
    
    def _calculate_emotional_stability(self) -> float:
        """Calculate emotional stability based on recent state changes."""
        if len(self.state_history) < 2:
            return 1.0
        
        recent_states = self.state_history[-5:]
        
        # Calculate variance in emotional intensity
        intensities = [state.intensity for state in recent_states]
        if len(intensities) > 1:
            mean_intensity = sum(intensities) / len(intensities)
            variance = sum((x - mean_intensity) ** 2 for x in intensities) / len(intensities)
            stability = max(0.0, 1.0 - variance)
        else:
            stability = 1.0
        
        return stability
    
    def to_dict(self) -> Dict[str, any]:
        """Convert emotional state to dictionary for serialization."""
        return {
            "current_state": {
                "primary": self.current_state.primary.value,
                "intensity": self.current_state.intensity,
                "secondary": self.current_state.secondary,
                "triggers": self.current_state.triggers,
                "timestamp": self.current_state.timestamp.isoformat(),
                "duration": self.current_state.duration.total_seconds()
            },
            "mood": {
                "valence": self.mood.valence,
                "arousal": self.mood.arousal,
                "stability": self.mood.stability,
                "last_updated": self.mood.last_updated.isoformat()
            },
            "emotional_memory": [
                {
                    "emotion": mem.emotion.value,
                    "intensity": mem.intensity,
                    "context": mem.context,
                    "timestamp": mem.timestamp.isoformat(),
                    "impact_score": mem.impact_score
                }
                for mem in self.emotional_memory
            ],
            "state_history": [
                {
                    "primary": state.primary.value,
                    "intensity": state.intensity,
                    "timestamp": state.timestamp.isoformat()
                }
                for state in self.state_history[-20:]  # Keep last 20 states
            ]
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, any]) -> "EmotionalStateMachine":
        """Create emotional state machine from dictionary."""
        esm = cls()
        
        # Restore current state
        current_data = data.get("current_state", {})
        esm.current_state = EmotionalState(
            primary=PrimaryEmotion(current_data.get("primary", "joy")),
            intensity=current_data.get("intensity", 0.3),
            secondary=current_data.get("secondary", []),
            triggers=current_data.get("triggers", []),
            timestamp=datetime.fromisoformat(current_data.get("timestamp", datetime.now().isoformat())),
            duration=timedelta(seconds=current_data.get("duration", 1800))
        )
        
        # Restore mood
        mood_data = data.get("mood", {})
        esm.mood = MoodState(
            valence=mood_data.get("valence", 0.0),
            arousal=mood_data.get("arousal", 0.0)
        )
        esm.mood.stability = mood_data.get("stability", 0.8)
        esm.mood.last_updated = datetime.fromisoformat(
            mood_data.get("last_updated", datetime.now().isoformat())
        )
        
        # Restore emotional memory
        esm.emotional_memory = [
            EmotionalMemory(
                emotion=PrimaryEmotion(mem_data["emotion"]),
                intensity=mem_data["intensity"],
                context=mem_data["context"],
                timestamp=datetime.fromisoformat(mem_data["timestamp"]),
                impact_score=mem_data["impact_score"]
            )
            for mem_data in data.get("emotional_memory", [])
        ]
        
        # Restore state history
        esm.state_history = [
            EmotionalState(
                primary=PrimaryEmotion(state_data["primary"]),
                intensity=state_data["intensity"],
                timestamp=datetime.fromisoformat(state_data["timestamp"])
            )
            for state_data in data.get("state_history", [])
        ]
        
        return esm