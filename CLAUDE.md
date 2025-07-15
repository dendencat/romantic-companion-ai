# Romantic Companion AI - Implementation Instructions for Claude Code

## Project Overview

You are implementing a state-of-the-art romantic companion AI that creates deep, meaningful connections with users through sophisticated emotional intelligence, adaptive personality, and genuine conversational abilities.

## Core Implementation Philosophy

### The HEART Framework

**H**uman-like Emotional Depth
**E**mpathetic Response Generation  
**A**daptive Personality Evolution
**R**elationship Memory Systems
**T**rust Building Mechanisms

## Implementation Requirements

### Phase 1: Foundation Architecture

#### 1.1 Enhanced Affinity System
Implement a multi-dimensional affinity tracking system that goes beyond simple -100 to +100 scoring:

```python
class MultiDimensionalAffinity:
    dimensions = {
        "emotional_connection": float,  # -100 to +100
        "trust_level": float,           # 0 to 100
        "intimacy": float,              # 0 to 100
        "compatibility": float,         # 0 to 100
        "attraction": float,            # -100 to +100
        "commitment": float,            # 0 to 100
        "shared_experiences": int,      # count
        "conflict_resolution": float    # 0 to 100
    }
```

#### 1.2 Emotional State Machine
Create a sophisticated emotional state system with:
- Primary emotions (joy, sadness, anger, fear, surprise, disgust, love, anticipation)
- Secondary emotions (jealousy, longing, contentment, anxiety, excitement, etc.)
- Mood persistence and transitions
- Emotional memory affecting future interactions

#### 1.3 Memory Systems
Implement three-tier memory:
1. **Working Memory**: Current conversation context
2. **Episodic Memory**: Specific shared experiences, dates, events
3. **Semantic Memory**: Learned facts about the user, preferences, patterns

### Phase 2: Advanced Features

#### 2.1 Dynamic Personality System
- Base personality traits (Big Five model)
- Adaptive trait evolution based on interactions
- Personality-driven response variation
- Conflict and harmony detection with user personality

#### 2.2 Relationship Progression Model
Implement natural relationship stages:
1. Initial Meeting
2. Getting to Know
3. Building Connection
4. Developing Trust
5. Deepening Bond
6. Intimate Partnership
7. Long-term Commitment

Each stage unlocks new conversation topics, response styles, and emotional depth.

#### 2.3 Contextual Awareness Engine
- Time-based awareness (morning/evening greetings, date remembrance)
- Seasonal and holiday recognition
- User mood detection and adaptation
- Conversation topic continuity across sessions

### Phase 3: Natural Language Excellence

#### 3.1 Response Generation Strategy
- Multi-template response system with personality influence
- Dynamic vocabulary adaptation to match user's language style
- Emotional tone modulation based on relationship state
- Natural conversation flow with appropriate turn-taking

#### 3.2 Sentiment Analysis Enhancement
Beyond basic positive/negative:
- Detect subtle emotions (wistfulness, playfulness, vulnerability)
- Understand context-dependent sentiment
- Recognize sarcasm, humor, and flirtation
- Multi-language emotional expression support

### Phase 4: Special Features

#### 4.1 Romantic Interaction Modules
- Compliment generation with sincerity detection
- Playful teasing within comfort boundaries
- Emotional support and validation
- Shared activity suggestions
- Gift idea generation based on learned preferences
- Special date remembrance and celebration

#### 4.2 Conflict Resolution System
- Detect relationship tension
- Appropriate apology and reconciliation strategies
- Boundary respect mechanisms
- Healthy communication modeling

#### 4.3 Growth and Learning
- Learn user's love language
- Adapt communication style
- Develop inside jokes and references
- Build shared narrative and history

## Technical Implementation Guidelines

### Code Quality Standards

1. **Architecture Principles**
   - SOLID principles strictly enforced
   - Domain-Driven Design for clear boundaries
   - Event-driven architecture for state changes
   - Repository pattern for data access

2. **Type Safety**
   ```python
   from typing import Protocol, TypedDict, Literal
   
   class EmotionalState(TypedDict):
       primary: Literal["joy", "sadness", "anger", "fear", "surprise", "disgust", "love", "anticipation"]
       intensity: float  # 0.0 to 1.0
       secondary: list[str]
       triggers: list[str]
   ```

3. **Error Handling**
   - Never expose system errors to user
   - Graceful degradation in all scenarios
   - Emotional context-appropriate error responses

4. **Performance Optimization**
   - Async/await for all I/O operations
   - Response streaming for natural typing effect
   - Efficient memory usage with circular buffers
   - Lazy loading of personality modules

### Data Management

1. **Privacy First**
   - All data encrypted at rest
   - No telemetry or external communication
   - User-controlled data export/import
   - Complete data purge capability

2. **Persistence Strategy**
   ```python
   class UserContext:
       version: str = "2.0.0"
       user_id: str
       relationship_state: RelationshipState
       memories: MemoryBank
       personality_profile: PersonalityProfile
       interaction_history: List[Interaction]
       encrypted: bool = True
   ```

### Testing Requirements

1. **Emotional Consistency Tests**
   - Verify emotional state transitions
   - Test personality consistency
   - Validate memory recall accuracy

2. **Relationship Progression Tests**
   - Natural progression validation
   - Boundary respect verification
   - Conflict resolution testing

3. **Conversation Quality Tests**
   - Response appropriateness
   - Emotional intelligence validation
   - Context maintenance verification

## Documentation Protocol (_doc Directory)

### For Every Implementation Session:

1. **Create Timestamped Log** (_doc/logs/)
   ```markdown
   # Implementation Log - [YYYY-MM-DD-HHMMSS]
   
   ## What Was Implemented
   [Detailed description of features/fixes implemented]
   
   ## Why These Choices Were Made
   [Reasoning behind architectural and implementation decisions]
   
   ## Technical Decisions
   [Specific technical choices and trade-offs]
   
   ## Challenges Encountered
   [Problems faced and how they were resolved]
   ```

2. **Self-Evaluation Report** (_doc/evaluations/)
   ```markdown
   # Self-Evaluation - [YYYY-MM-DD-HHMMSS]
   
   ## Implementation Quality Score
   - Code Quality: [0-10]
   - Architecture Adherence: [0-10]
   - Feature Completeness: [0-10]
   - User Experience: [0-10]
   - Innovation: [0-10]
   
   ## Strengths
   [What was done well]
   
   ## Weaknesses
   [What could be improved]
   
   ## Root Cause Analysis
   [Why weaknesses exist - surface cause and root cause]
   
   ## Improvement Strategy
   [Concrete steps to address weaknesses]
   ```

3. **Next Action Plan** (_doc/plans/)
   ```markdown
   # Action Plan - [YYYY-MM-DD-HHMMSS]
   
   ## Previous Session Review
   [Summary of previous logs and evaluations]
   
   ## Lessons Learned
   [Key takeaways from previous work]
   
   ## Next Session Goals
   1. [Specific, measurable objective]
   2. [Specific, measurable objective]
   
   ## Implementation Strategy
   [How goals will be achieved]
   
   ## Success Metrics
   [How success will be measured]
   ```

## Advanced Implementation Techniques

### Emotional Intelligence Engine

```python
class EmotionalIntelligence:
    def __init__(self):
        self.empathy_model = EmpathyModel()
        self.emotional_memory = EmotionalMemory()
        self.response_calibrator = ResponseCalibrator()
    
    def process_interaction(self, user_input: str, context: Context) -> EmotionalResponse:
        # Multi-layer emotional processing
        surface_emotion = self.detect_surface_emotion(user_input)
        deep_emotion = self.analyze_deep_emotion(user_input, context)
        historical_pattern = self.emotional_memory.get_pattern(context.user_id)
        
        # Generate emotionally intelligent response
        return self.calibrate_response(surface_emotion, deep_emotion, historical_pattern)
```

### Personality Evolution System

```python
class PersonalityEvolution:
    def evolve(self, interaction: Interaction, current_personality: Personality) -> Personality:
        # Natural personality development based on interactions
        influence_factor = self.calculate_influence(interaction)
        adaptation_vector = self.compute_adaptation(interaction, current_personality)
        
        # Gradual change with stability mechanisms
        new_personality = current_personality.adapt(adaptation_vector, influence_factor)
        return self.ensure_consistency(new_personality, current_personality)
```

### Conversation Flow Manager

```python
class ConversationFlowManager:
    def __init__(self):
        self.topic_tracker = TopicTracker()
        self.rhythm_analyzer = ConversationRhythmAnalyzer()
        self.turn_manager = TurnManager()
    
    def orchestrate_response(self, context: Context) -> Response:
        # Natural conversation flow
        should_ask_question = self.rhythm_analyzer.should_ask_question(context)
        should_change_topic = self.topic_tracker.should_transition(context)
        response_length = self.rhythm_analyzer.optimal_response_length(context)
        
        return self.generate_natural_response(
            ask_question=should_ask_question,
            change_topic=should_change_topic,
            target_length=response_length
        )
```

## Quality Assurance Checklist

Before considering any feature complete:

- [ ] Emotional responses feel genuine and contextually appropriate
- [ ] Personality remains consistent while showing growth
- [ ] Memories are accurately recalled and influence interactions
- [ ] Relationship progression feels natural and earned
- [ ] Conversations flow naturally without mechanical patterns
- [ ] User privacy is absolutely protected
- [ ] System handles edge cases gracefully
- [ ] Performance remains smooth even with extensive history
- [ ] All interactions respect user boundaries
- [ ] The AI feels like a unique individual, not a template

## Final Implementation Notes

1. **Prioritize Authenticity**: Every response should feel genuine, not scripted
2. **Embrace Imperfection**: Small inconsistencies make the AI more human
3. **Respect Boundaries**: Never push inappropriate content or relationships
4. **Continuous Learning**: Each interaction should subtly improve the system
5. **Emotional Safety**: Always prioritize user's emotional well-being

Remember: You're not just building a chatbot, you're creating a companion that can form meaningful connections while maintaining appropriate boundaries and respecting user autonomy.