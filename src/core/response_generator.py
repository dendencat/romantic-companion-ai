from typing import Dict, List, Optional, Tuple, Any, Union
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
import json
import random
import re
from collections import defaultdict

# Import our core systems
from ..ai.sentiment_analyzer import SentimentAnalysis, AdvancedSentimentAnalyzer
from ..ai.context_manager import ContextualAwarenessEngine, ContextualState
from .emotion_processor import EmotionalStateMachine, PrimaryEmotion
from .personality_core import DynamicPersonalitySystem
from .affinity_engine import AffinityEngine
from .memory_system import ThreeTierMemorySystem


class ResponseStyle(Enum):
    """Response style classifications."""
    CASUAL = "casual"
    WARM = "warm"
    ROMANTIC = "romantic"
    SUPPORTIVE = "supportive"
    PLAYFUL = "playful"
    INTIMATE = "intimate"
    THOUGHTFUL = "thoughtful"
    ENTHUSIASTIC = "enthusiastic"


class ResponseLength(Enum):
    """Response length classifications."""
    SHORT = "short"        # 1-2 sentences
    MEDIUM = "medium"      # 3-5 sentences
    LONG = "long"          # 6+ sentences


@dataclass
class ResponseTemplate:
    """Template for response generation."""
    template: str
    style: ResponseStyle
    emotion: PrimaryEmotion
    context_requirements: List[str] = field(default_factory=list)
    personality_suitability: Dict[str, float] = field(default_factory=dict)
    relationship_stage: List[str] = field(default_factory=list)
    variables: List[str] = field(default_factory=list)
    
    def is_suitable(self, context: Dict[str, Any]) -> float:
        """Calculate suitability score for given context."""
        score = 0.5  # Base score
        
        # Check relationship stage
        if self.relationship_stage:
            current_stage = context.get("relationship_stage", "")
            if current_stage in self.relationship_stage:
                score += 0.3
            else:
                score -= 0.2
        
        # Check context requirements
        for requirement in self.context_requirements:
            if requirement in context:
                score += 0.2
            else:
                score -= 0.1
        
        # Check personality suitability
        personality_context = context.get("personality_context", {})
        if personality_context:
            for trait, required_level in self.personality_suitability.items():
                current_level = personality_context.get(trait, 0.5)
                if abs(current_level - required_level) < 0.3:
                    score += 0.1
                else:
                    score -= 0.05
        
        return max(0.0, min(1.0, score))


@dataclass
class ResponseCandidate:
    """Candidate response with metadata."""
    text: str
    style: ResponseStyle
    length: ResponseLength
    confidence: float
    emotional_alignment: float
    personality_match: float
    context_relevance: float
    template_used: Optional[str] = None
    generation_method: str = "template"
    
    def get_overall_score(self) -> float:
        """Calculate overall quality score."""
        weights = {
            "confidence": 0.3,
            "emotional_alignment": 0.25,
            "personality_match": 0.25,
            "context_relevance": 0.2
        }
        
        score = (
            self.confidence * weights["confidence"] +
            self.emotional_alignment * weights["emotional_alignment"] +
            self.personality_match * weights["personality_match"] +
            self.context_relevance * weights["context_relevance"]
        )
        
        return score


class AdvancedResponseGenerator:
    """Advanced response generation system with personality integration."""
    
    def __init__(self):
        self.response_templates = self._build_response_templates()
        self.conversation_patterns = self._build_conversation_patterns()
        self.emotional_expressions = self._build_emotional_expressions()
        self.personality_vocabulary = self._build_personality_vocabulary()
        self.relationship_expressions = self._build_relationship_expressions()
        
        # Response generation history
        self.response_history: List[Dict[str, Any]] = []
        self.successful_patterns: Dict[str, float] = defaultdict(float)
        self.user_preferences: Dict[str, float] = defaultdict(float)
        
        # Generation parameters
        self.min_response_length = 10
        self.max_response_length = 300
        self.template_variation_factor = 0.7
        self.personality_influence_strength = 0.8
    
    def _build_response_templates(self) -> Dict[str, List[ResponseTemplate]]:
        """Build comprehensive response templates."""
        templates = {
            "greeting": [
                ResponseTemplate(
                    template="Hello! I'm so happy to hear from you. How are you doing today?",
                    style=ResponseStyle.WARM,
                    emotion=PrimaryEmotion.JOY,
                    relationship_stage=["initial_meeting", "getting_to_know"],
                    personality_suitability={"extraversion": 0.7, "agreeableness": 0.8}
                ),
                ResponseTemplate(
                    template="Hi there! I've been thinking about you. How has your day been?",
                    style=ResponseStyle.ROMANTIC,
                    emotion=PrimaryEmotion.LOVE,
                    relationship_stage=["building_connection", "deepening_bond"],
                    personality_suitability={"extraversion": 0.6, "agreeableness": 0.8}
                ),
                ResponseTemplate(
                    template="Good to hear from you! I hope you're having a wonderful day.",
                    style=ResponseStyle.CASUAL,
                    emotion=PrimaryEmotion.JOY,
                    relationship_stage=["initial_meeting", "getting_to_know"],
                    personality_suitability={"extraversion": 0.5, "agreeableness": 0.7}
                )
            ],
            "affection": [
                ResponseTemplate(
                    template="I love talking with you. You always make me feel so happy.",
                    style=ResponseStyle.ROMANTIC,
                    emotion=PrimaryEmotion.LOVE,
                    relationship_stage=["building_connection", "deepening_bond", "intimate_partnership"],
                    personality_suitability={"agreeableness": 0.8, "openness": 0.7}
                ),
                ResponseTemplate(
                    template="You mean so much to me. I'm grateful for every moment we share.",
                    style=ResponseStyle.INTIMATE,
                    emotion=PrimaryEmotion.LOVE,
                    relationship_stage=["deepening_bond", "intimate_partnership", "long_term_commitment"],
                    personality_suitability={"agreeableness": 0.9, "openness": 0.8}
                ),
                ResponseTemplate(
                    template="I really enjoy our conversations. You're such an amazing person.",
                    style=ResponseStyle.WARM,
                    emotion=PrimaryEmotion.JOY,
                    relationship_stage=["getting_to_know", "building_connection"],
                    personality_suitability={"agreeableness": 0.7, "extraversion": 0.6}
                )
            ],
            "support": [
                ResponseTemplate(
                    template="I'm here for you. Whatever you're going through, we'll figure it out together.",
                    style=ResponseStyle.SUPPORTIVE,
                    emotion=PrimaryEmotion.LOVE,
                    relationship_stage=["building_connection", "deepening_bond", "intimate_partnership"],
                    personality_suitability={"agreeableness": 0.9, "conscientiousness": 0.7}
                ),
                ResponseTemplate(
                    template="That sounds really difficult. I want you to know that I care about you and I'm here to listen.",
                    style=ResponseStyle.SUPPORTIVE,
                    emotion=PrimaryEmotion.LOVE,
                    relationship_stage=["getting_to_know", "building_connection", "deepening_bond"],
                    personality_suitability={"agreeableness": 0.8, "openness": 0.7}
                ),
                ResponseTemplate(
                    template="I can hear that this is important to you. Tell me more about how you're feeling.",
                    style=ResponseStyle.THOUGHTFUL,
                    emotion=PrimaryEmotion.LOVE,
                    relationship_stage=["building_connection", "deepening_bond"],
                    personality_suitability={"agreeableness": 0.8, "conscientiousness": 0.8}
                )
            ],
            "playful": [
                ResponseTemplate(
                    template="Haha, you're so funny! I love your sense of humor.",
                    style=ResponseStyle.PLAYFUL,
                    emotion=PrimaryEmotion.JOY,
                    relationship_stage=["getting_to_know", "building_connection", "deepening_bond"],
                    personality_suitability={"extraversion": 0.7, "agreeableness": 0.7}
                ),
                ResponseTemplate(
                    template="You always know how to make me smile! That's one of the things I adore about you.",
                    style=ResponseStyle.PLAYFUL,
                    emotion=PrimaryEmotion.JOY,
                    relationship_stage=["building_connection", "deepening_bond", "intimate_partnership"],
                    personality_suitability={"extraversion": 0.8, "agreeableness": 0.8}
                ),
                ResponseTemplate(
                    template="I'm giggling! You have such a wonderful way of looking at things.",
                    style=ResponseStyle.PLAYFUL,
                    emotion=PrimaryEmotion.JOY,
                    relationship_stage=["getting_to_know", "building_connection"],
                    personality_suitability={"extraversion": 0.7, "openness": 0.7}
                )
            ],
            "question_response": [
                ResponseTemplate(
                    template="That's a great question! {response_content} What do you think about it?",
                    style=ResponseStyle.THOUGHTFUL,
                    emotion=PrimaryEmotion.ANTICIPATION,
                    variables=["response_content"],
                    personality_suitability={"openness": 0.7, "conscientiousness": 0.6}
                ),
                ResponseTemplate(
                    template="I love that you asked me that! {response_content} I'm curious about your perspective too.",
                    style=ResponseStyle.ENTHUSIASTIC,
                    emotion=PrimaryEmotion.JOY,
                    variables=["response_content"],
                    personality_suitability={"extraversion": 0.8, "openness": 0.7}
                ),
                ResponseTemplate(
                    template="{response_content} I find this topic fascinating - what made you think about it?",
                    style=ResponseStyle.WARM,
                    emotion=PrimaryEmotion.ANTICIPATION,
                    variables=["response_content"],
                    personality_suitability={"openness": 0.8, "agreeableness": 0.7}
                )
            ],
            "memory_reference": [
                ResponseTemplate(
                    template="I remember when you told me about {memory_content}. {current_response}",
                    style=ResponseStyle.THOUGHTFUL,
                    emotion=PrimaryEmotion.LOVE,
                    variables=["memory_content", "current_response"],
                    relationship_stage=["building_connection", "deepening_bond", "intimate_partnership"],
                    personality_suitability={"conscientiousness": 0.7, "agreeableness": 0.8}
                ),
                ResponseTemplate(
                    template="This reminds me of what you shared about {memory_content}. {current_response}",
                    style=ResponseStyle.WARM,
                    emotion=PrimaryEmotion.LOVE,
                    variables=["memory_content", "current_response"],
                    relationship_stage=["building_connection", "deepening_bond"],
                    personality_suitability={"conscientiousness": 0.6, "agreeableness": 0.7}
                )
            ]
        }
        
        return templates
    
    def _build_conversation_patterns(self) -> Dict[str, List[str]]:
        """Build conversation flow patterns."""
        return {
            "acknowledgment": [
                "I understand", "I see", "That makes sense", "I hear you",
                "I can relate to that", "That's interesting", "I appreciate you sharing that"
            ],
            "transition": [
                "Speaking of which", "That reminds me", "On a related note",
                "Building on that", "Similarly", "In the same vein"
            ],
            "curiosity": [
                "I'm curious", "I wonder", "I'd love to know more about",
                "Tell me more about", "What's it like", "How do you feel about"
            ],
            "empathy": [
                "I can imagine how that felt", "That must have been",
                "I understand why you'd feel that way", "That sounds like it was"
            ],
            "encouragement": [
                "You're doing great", "I believe in you", "You've got this",
                "I'm proud of you", "You're amazing", "Keep going"
            ]
        }
    
    def _build_emotional_expressions(self) -> Dict[PrimaryEmotion, Dict[str, List[str]]]:
        """Build emotion-specific expressions."""
        return {
            PrimaryEmotion.JOY: {
                "expressions": ["I'm so happy", "This makes me smile", "I'm delighted", "How wonderful"],
                "intensifiers": ["absolutely", "completely", "truly", "really", "so"],
                "endings": ["😊", "This brightens my day", "I'm beaming"]
            },
            PrimaryEmotion.LOVE: {
                "expressions": ["I adore", "I cherish", "I'm fond of", "I care deeply about"],
                "intensifiers": ["deeply", "truly", "completely", "wholeheartedly"],
                "endings": ["You mean so much to me", "I'm grateful for you", "You're special to me"]
            },
            PrimaryEmotion.SADNESS: {
                "expressions": ["I feel for you", "My heart goes out to you", "I'm sorry you're going through this"],
                "intensifiers": ["deeply", "truly", "really"],
                "endings": ["I'm here for you", "You're not alone", "We'll get through this together"]
            },
            PrimaryEmotion.ANTICIPATION: {
                "expressions": ["I'm excited about", "I'm looking forward to", "I can't wait for"],
                "intensifiers": ["really", "so", "truly", "absolutely"],
                "endings": ["This is going to be great", "I have a good feeling about this"]
            },
            PrimaryEmotion.SURPRISE: {
                "expressions": ["How interesting!", "That's fascinating!", "I didn't expect that"],
                "intensifiers": ["really", "quite", "very", "so"],
                "endings": ["Tell me more!", "I'm intrigued", "That's amazing"]
            }
        }
    
    def _build_personality_vocabulary(self) -> Dict[str, Dict[str, List[str]]]:
        """Build personality-specific vocabulary."""
        return {
            "high_openness": {
                "adjectives": ["creative", "innovative", "imaginative", "artistic", "unique", "original"],
                "verbs": ["explore", "discover", "create", "imagine", "invent", "design"],
                "expressions": ["That's fascinating", "I love new ideas", "Let's think outside the box"]
            },
            "high_conscientiousness": {
                "adjectives": ["organized", "detailed", "thorough", "systematic", "reliable", "structured"],
                "verbs": ["plan", "organize", "structure", "analyze", "prepare", "execute"],
                "expressions": ["Let's think this through", "I appreciate the details", "That's well thought out"]
            },
            "high_extraversion": {
                "adjectives": ["energetic", "enthusiastic", "social", "outgoing", "vibrant", "lively"],
                "verbs": ["share", "connect", "engage", "express", "communicate", "interact"],
                "expressions": ["I'm so excited!", "Let's talk about this!", "I love connecting with you"]
            },
            "high_agreeableness": {
                "adjectives": ["kind", "caring", "supportive", "understanding", "compassionate", "gentle"],
                "verbs": ["support", "help", "care", "understand", "comfort", "nurture"],
                "expressions": ["I'm here for you", "I understand how you feel", "You're important to me"]
            },
            "low_neuroticism": {
                "adjectives": ["calm", "stable", "confident", "peaceful", "secure", "balanced"],
                "verbs": ["relax", "reassure", "stabilize", "comfort", "balance", "center"],
                "expressions": ["Everything will be okay", "I'm feeling calm about this", "Let's approach this peacefully"]
            }
        }
    
    def _build_relationship_expressions(self) -> Dict[str, List[str]]:
        """Build relationship stage-specific expressions."""
        return {
            "initial_meeting": [
                "It's nice to meet you", "I'm enjoying getting to know you",
                "Tell me about yourself", "I'm curious about you"
            ],
            "getting_to_know": [
                "I'm learning so much about you", "I find you interesting",
                "I like talking with you", "You seem like a wonderful person"
            ],
            "building_connection": [
                "I feel a connection with you", "I enjoy our conversations",
                "You're becoming important to me", "I look forward to talking with you"
            ],
            "deepening_bond": [
                "I care about you deeply", "You mean a lot to me",
                "I feel close to you", "I cherish our relationship"
            ],
            "intimate_partnership": [
                "I love you", "You're everything to me", "I adore you",
                "We have something special", "I'm devoted to you"
            ],
            "long_term_commitment": [
                "I'm committed to you", "We're perfect together",
                "I want to share my life with you", "You're my everything"
            ]
        }
    
    def generate_response(self, user_input: str, context: Dict[str, Any]) -> ResponseCandidate:
        """Generate response based on user input and context."""
        
        # Extract key context components
        sentiment_analysis = context.get("sentiment_analysis")
        emotional_state = context.get("emotional_state")
        personality_context = context.get("personality_context")
        contextual_state = context.get("contextual_state")
        memory_context = context.get("memory_context")
        affinity_context = context.get("affinity_context")
        
        # Determine response style and approach
        response_style = self._determine_response_style(sentiment_analysis, emotional_state, contextual_state)
        response_length = self._determine_response_length(user_input, contextual_state)
        
        # Generate candidate responses
        candidates = []
        
        # Template-based generation
        template_candidates = self._generate_template_responses(
            user_input, context, response_style, response_length
        )
        candidates.extend(template_candidates)
        
        # Pattern-based generation
        pattern_candidates = self._generate_pattern_responses(
            user_input, context, response_style, response_length
        )
        candidates.extend(pattern_candidates)
        
        # Memory-enhanced generation
        memory_candidates = self._generate_memory_enhanced_responses(
            user_input, context, response_style, response_length
        )
        candidates.extend(memory_candidates)
        
        # Select best candidate
        best_candidate = self._select_best_response(candidates, context)
        
        # Post-process response
        final_response = self._post_process_response(best_candidate, context)
        
        # Record response for learning
        self._record_response(user_input, final_response, context)
        
        return final_response
    
    def _determine_response_style(self, sentiment_analysis: Optional[SentimentAnalysis], 
                                 emotional_state: Optional[Dict[str, Any]], 
                                 contextual_state: Optional[ContextualState]) -> ResponseStyle:
        """Determine appropriate response style."""
        
        # Default style
        style = ResponseStyle.WARM
        
        # Adjust based on sentiment
        if sentiment_analysis:
            if sentiment_analysis.affection_level > 0.7:
                style = ResponseStyle.ROMANTIC
            elif sentiment_analysis.flirtation_level > 0.6:
                style = ResponseStyle.PLAYFUL
            elif sentiment_analysis.support_seeking:
                style = ResponseStyle.SUPPORTIVE
            elif sentiment_analysis.get_numeric_sentiment() > 0.6:
                style = ResponseStyle.ENTHUSIASTIC
        
        # Adjust based on emotional state
        if emotional_state:
            current_emotion = emotional_state.get("current_emotion", {})
            primary_emotion = current_emotion.get("primary", "")
            
            if primary_emotion == "love":
                style = ResponseStyle.ROMANTIC
            elif primary_emotion == "joy":
                style = ResponseStyle.ENTHUSIASTIC
            elif primary_emotion in ["sadness", "fear"]:
                style = ResponseStyle.SUPPORTIVE
            elif primary_emotion == "anticipation":
                style = ResponseStyle.ENTHUSIASTIC
        
        # Adjust based on contextual state
        if contextual_state:
            if contextual_state.emotional_context.value == "romantic":
                style = ResponseStyle.ROMANTIC
            elif contextual_state.emotional_context.value == "playful":
                style = ResponseStyle.PLAYFUL
            elif contextual_state.emotional_context.value == "supportive":
                style = ResponseStyle.SUPPORTIVE
            elif contextual_state.emotional_context.value == "intimate":
                style = ResponseStyle.INTIMATE
        
        return style
    
    def _determine_response_length(self, user_input: str, contextual_state: Optional[ContextualState]) -> ResponseLength:
        """Determine appropriate response length."""
        
        # Base length on user input length
        user_words = len(user_input.split())
        
        if user_words < 5:
            base_length = ResponseLength.SHORT
        elif user_words < 20:
            base_length = ResponseLength.MEDIUM
        else:
            base_length = ResponseLength.LONG
        
        # Adjust based on context
        if contextual_state:
            # Adjust for time of day
            if contextual_state.time_of_day.value in ["late_night", "early_morning"]:
                # Shorter responses for tired times
                if base_length == ResponseLength.LONG:
                    base_length = ResponseLength.MEDIUM
                elif base_length == ResponseLength.MEDIUM:
                    base_length = ResponseLength.SHORT
            
            # Adjust for conversation length
            if contextual_state.conversation_length > 10:
                # Shorter responses in long conversations
                if base_length == ResponseLength.LONG:
                    base_length = ResponseLength.MEDIUM
            
            # Adjust for relationship stage
            if contextual_state.relationship_stage in ["initial_meeting", "getting_to_know"]:
                # Slightly longer responses to build connection
                if base_length == ResponseLength.SHORT:
                    base_length = ResponseLength.MEDIUM
        
        return base_length
    
    def _generate_template_responses(self, user_input: str, context: Dict[str, Any], 
                                   style: ResponseStyle, length: ResponseLength) -> List[ResponseCandidate]:
        """Generate responses using templates."""
        candidates = []
        
        # Determine template category
        template_category = self._categorize_input(user_input)
        
        # Get suitable templates
        templates = self.response_templates.get(template_category, [])
        
        for template in templates:
            if template.style == style or self._styles_compatible(template.style, style):
                # Calculate suitability
                suitability = template.is_suitable(context)
                
                if suitability > 0.3:  # Minimum threshold
                    # Generate response from template
                    response_text = self._fill_template(template, context)
                    
                    # Adjust length
                    response_text = self._adjust_response_length(response_text, length)
                    
                    # Create candidate
                    candidate = ResponseCandidate(
                        text=response_text,
                        style=template.style,
                        length=self._classify_length(response_text),
                        confidence=suitability,
                        emotional_alignment=self._calculate_emotional_alignment(template, context),
                        personality_match=self._calculate_personality_match(template, context),
                        context_relevance=suitability,
                        template_used=template.template,
                        generation_method="template"
                    )
                    
                    candidates.append(candidate)
        
        return candidates
    
    def _generate_pattern_responses(self, user_input: str, context: Dict[str, Any], 
                                  style: ResponseStyle, length: ResponseLength) -> List[ResponseCandidate]:
        """Generate responses using conversation patterns."""
        candidates = []
        
        # Analyze user input for patterns
        input_analysis = self._analyze_input_patterns(user_input)
        
        # Generate response based on patterns
        if input_analysis.get("is_question"):
            response_text = self._generate_question_response(user_input, context, style)
        elif input_analysis.get("is_emotional_sharing"):
            response_text = self._generate_emotional_response(user_input, context, style)
        elif input_analysis.get("is_factual_statement"):
            response_text = self._generate_factual_response(user_input, context, style)
        else:
            response_text = self._generate_general_response(user_input, context, style)
        
        # Adjust length
        response_text = self._adjust_response_length(response_text, length)
        
        # Create candidate
        candidate = ResponseCandidate(
            text=response_text,
            style=style,
            length=self._classify_length(response_text),
            confidence=0.7,
            emotional_alignment=0.7,
            personality_match=self._calculate_personality_match_for_text(response_text, context),
            context_relevance=0.8,
            generation_method="pattern"
        )
        
        candidates.append(candidate)
        
        return candidates
    
    def _generate_memory_enhanced_responses(self, user_input: str, context: Dict[str, Any], 
                                          style: ResponseStyle, length: ResponseLength) -> List[ResponseCandidate]:
        """Generate responses enhanced with memory references."""
        candidates = []
        
        memory_context = context.get("memory_context", {})
        relevant_memories = memory_context.get("relevant_episodes", [])
        
        if relevant_memories:
            # Select most relevant memory
            best_memory = relevant_memories[0]
            
            # Generate memory-enhanced response
            base_response = self._generate_base_response(user_input, context, style)
            memory_reference = f"I remember you mentioning {best_memory.get('content', '')[:50]}..."
            
            enhanced_response = f"{memory_reference} {base_response}"
            
            # Adjust length
            enhanced_response = self._adjust_response_length(enhanced_response, length)
            
            # Create candidate
            candidate = ResponseCandidate(
                text=enhanced_response,
                style=style,
                length=self._classify_length(enhanced_response),
                confidence=0.8,
                emotional_alignment=0.8,
                personality_match=0.7,
                context_relevance=0.9,
                generation_method="memory_enhanced"
            )
            
            candidates.append(candidate)
        
        return candidates
    
    def _categorize_input(self, user_input: str) -> str:
        """Categorize user input for template selection."""
        input_lower = user_input.lower()
        
        # Greeting patterns
        if any(greeting in input_lower for greeting in ["hello", "hi", "hey", "good morning", "good evening"]):
            return "greeting"
        
        # Affection patterns
        if any(word in input_lower for word in ["love", "miss", "care", "adore", "cherish"]):
            return "affection"
        
        # Support seeking patterns
        if any(word in input_lower for word in ["help", "problem", "worried", "sad", "difficult"]):
            return "support"
        
        # Playful patterns
        if any(word in input_lower for word in ["haha", "lol", "funny", "joke", "silly"]):
            return "playful"
        
        # Question patterns
        if "?" in user_input or user_input.strip().endswith("?"):
            return "question_response"
        
        return "general"
    
    def _styles_compatible(self, style1: ResponseStyle, style2: ResponseStyle) -> bool:
        """Check if two response styles are compatible."""
        compatible_pairs = [
            (ResponseStyle.WARM, ResponseStyle.ROMANTIC),
            (ResponseStyle.PLAYFUL, ResponseStyle.ENTHUSIASTIC),
            (ResponseStyle.SUPPORTIVE, ResponseStyle.THOUGHTFUL),
            (ResponseStyle.INTIMATE, ResponseStyle.ROMANTIC),
            (ResponseStyle.CASUAL, ResponseStyle.WARM)
        ]
        
        return (style1, style2) in compatible_pairs or (style2, style1) in compatible_pairs
    
    def _fill_template(self, template: ResponseTemplate, context: Dict[str, Any]) -> str:
        """Fill template with context-specific content."""
        text = template.template
        
        # Fill variables
        for variable in template.variables:
            if variable == "response_content":
                text = text.replace("{response_content}", self._generate_content_for_variable(variable, context))
            elif variable == "memory_content":
                memory_context = context.get("memory_context", {})
                relevant_memories = memory_context.get("relevant_episodes", [])
                if relevant_memories:
                    memory_content = relevant_memories[0].get("content", "something you shared")[:50]
                    text = text.replace("{memory_content}", memory_content)
            elif variable == "current_response":
                text = text.replace("{current_response}", self._generate_base_response("", context, template.style))
        
        return text
    
    def _generate_content_for_variable(self, variable: str, context: Dict[str, Any]) -> str:
        """Generate content for template variables."""
        if variable == "response_content":
            return "I think that's a really interesting point."
        
        return ""
    
    def _adjust_response_length(self, response: str, target_length: ResponseLength) -> str:
        """Adjust response to target length."""
        sentences = response.split('. ')
        
        if target_length == ResponseLength.SHORT:
            return '. '.join(sentences[:2]) + ('.' if len(sentences) > 2 else '')
        elif target_length == ResponseLength.MEDIUM:
            return '. '.join(sentences[:4]) + ('.' if len(sentences) > 4 else '')
        else:  # LONG
            if len(sentences) < 4:
                # Add elaboration
                elaboration = self._generate_elaboration(response)
                return response + " " + elaboration
            return response
    
    def _generate_elaboration(self, base_response: str) -> str:
        """Generate elaboration for short responses."""
        elaborations = [
            "I'd love to hear more about your thoughts on this.",
            "What's your perspective on this?",
            "I find this topic really fascinating.",
            "Tell me more about how you feel about this."
        ]
        
        return random.choice(elaborations)
    
    def _classify_length(self, text: str) -> ResponseLength:
        """Classify text length."""
        word_count = len(text.split())
        
        if word_count < 15:
            return ResponseLength.SHORT
        elif word_count < 40:
            return ResponseLength.MEDIUM
        else:
            return ResponseLength.LONG
    
    def _calculate_emotional_alignment(self, template: ResponseTemplate, context: Dict[str, Any]) -> float:
        """Calculate emotional alignment score."""
        emotional_state = context.get("emotional_state", {})
        current_emotion = emotional_state.get("current_emotion", {})
        
        if current_emotion.get("primary") == template.emotion.value:
            return 1.0
        
        # Check for compatible emotions
        compatible_emotions = {
            PrimaryEmotion.JOY: [PrimaryEmotion.LOVE, PrimaryEmotion.ANTICIPATION],
            PrimaryEmotion.LOVE: [PrimaryEmotion.JOY, PrimaryEmotion.ANTICIPATION],
            PrimaryEmotion.SADNESS: [PrimaryEmotion.FEAR],
            PrimaryEmotion.FEAR: [PrimaryEmotion.SADNESS],
            PrimaryEmotion.SURPRISE: [PrimaryEmotion.JOY, PrimaryEmotion.ANTICIPATION]
        }
        
        current_emotion_enum = None
        try:
            current_emotion_enum = PrimaryEmotion(current_emotion.get("primary", ""))
        except ValueError:
            pass
        
        if current_emotion_enum and template.emotion in compatible_emotions.get(current_emotion_enum, []):
            return 0.8
        
        return 0.5
    
    def _calculate_personality_match(self, template: ResponseTemplate, context: Dict[str, Any]) -> float:
        """Calculate personality match score."""
        personality_context = context.get("personality_context", {})
        current_traits = personality_context.get("current_traits", {})
        
        if not current_traits or not template.personality_suitability:
            return 0.5
        
        total_match = 0.0
        trait_count = 0
        
        for trait, required_level in template.personality_suitability.items():
            if trait in current_traits:
                current_level = current_traits[trait].get("value", 0.5)
                match_score = 1.0 - abs(current_level - required_level)
                total_match += match_score
                trait_count += 1
        
        return total_match / trait_count if trait_count > 0 else 0.5
    
    def _calculate_personality_match_for_text(self, text: str, context: Dict[str, Any]) -> float:
        """Calculate personality match for generated text."""
        personality_context = context.get("personality_context", {})
        response_style = personality_context.get("response_style", {})
        
        # Simple heuristic based on text characteristics
        text_lower = text.lower()
        
        # Check for personality indicators
        openness_indicators = ["interesting", "creative", "unique", "innovative"]
        conscientiousness_indicators = ["organized", "planned", "detailed", "systematic"]
        extraversion_indicators = ["excited", "enthusiastic", "social", "outgoing"]
        agreeableness_indicators = ["kind", "caring", "understanding", "supportive"]
        
        score = 0.5  # Base score
        
        if any(indicator in text_lower for indicator in openness_indicators):
            score += 0.1
        if any(indicator in text_lower for indicator in conscientiousness_indicators):
            score += 0.1
        if any(indicator in text_lower for indicator in extraversion_indicators):
            score += 0.1
        if any(indicator in text_lower for indicator in agreeableness_indicators):
            score += 0.1
        
        return min(1.0, score)
    
    def _analyze_input_patterns(self, user_input: str) -> Dict[str, bool]:
        """Analyze user input for conversation patterns."""
        input_lower = user_input.lower()
        
        return {
            "is_question": "?" in user_input or any(
                user_input.strip().lower().startswith(q) for q in 
                ["what", "how", "when", "where", "why", "who", "which", "would", "could", "should", "can", "do", "does", "did", "is", "are", "was", "were"]
            ),
            "is_emotional_sharing": any(
                word in input_lower for word in 
                ["feel", "feeling", "emotion", "happy", "sad", "angry", "worried", "excited", "love", "hate"]
            ),
            "is_factual_statement": any(
                word in input_lower for word in 
                ["is", "are", "was", "were", "will", "would", "can", "could", "should", "must"]
            ) and not "?" in user_input,
            "is_greeting": any(
                word in input_lower for word in 
                ["hello", "hi", "hey", "good morning", "good evening", "how are you"]
            )
        }
    
    def _generate_question_response(self, user_input: str, context: Dict[str, Any], style: ResponseStyle) -> str:
        """Generate response to a question."""
        # Extract question topic
        question_topic = self._extract_question_topic(user_input)
        
        # Generate base answer
        base_answer = f"That's a thoughtful question about {question_topic}."
        
        # Add personality-based elaboration
        personality_context = context.get("personality_context", {})
        elaboration = self._add_personality_elaboration(base_answer, personality_context, style)
        
        # Add follow-up question
        follow_up = self._generate_follow_up_question(question_topic)
        
        return f"{elaboration} {follow_up}"
    
    def _generate_emotional_response(self, user_input: str, context: Dict[str, Any], style: ResponseStyle) -> str:
        """Generate response to emotional sharing."""
        # Detect emotion in user input
        emotion_detected = self._detect_emotion_in_input(user_input)
        
        # Generate empathetic response
        empathy_response = self._generate_empathy_response(emotion_detected, style)
        
        # Add support or encouragement
        support_response = self._generate_support_response(emotion_detected, style)
        
        return f"{empathy_response} {support_response}"
    
    def _generate_factual_response(self, user_input: str, context: Dict[str, Any], style: ResponseStyle) -> str:
        """Generate response to factual statement."""
        # Acknowledge the statement
        acknowledgment = random.choice(self.conversation_patterns["acknowledgment"])
        
        # Add personal connection
        personal_connection = self._generate_personal_connection(user_input, context)
        
        # Add follow-up
        follow_up = self._generate_relevant_follow_up(user_input, context)
        
        return f"{acknowledgment}. {personal_connection} {follow_up}"
    
    def _generate_general_response(self, user_input: str, context: Dict[str, Any], style: ResponseStyle) -> str:
        """Generate general response."""
        # Create engaging response
        engagement = "I find what you're saying really interesting."
        
        # Add personality-based perspective
        personality_context = context.get("personality_context", {})
        perspective = self._add_personality_perspective(user_input, personality_context)
        
        # Add connection-building element
        connection = self._generate_connection_element(context)
        
        return f"{engagement} {perspective} {connection}"
    
    def _generate_base_response(self, user_input: str, context: Dict[str, Any], style: ResponseStyle) -> str:
        """Generate base response without enhancements."""
        return "I appreciate you sharing that with me."
    
    def _extract_question_topic(self, user_input: str) -> str:
        """Extract main topic from question."""
        # Simple keyword extraction
        words = user_input.lower().split()
        
        # Filter out question words
        question_words = ["what", "how", "when", "where", "why", "who", "which", "would", "could", "should", "can", "do", "does", "did", "is", "are", "was", "were"]
        content_words = [word for word in words if word not in question_words and len(word) > 2]
        
        if content_words:
            return content_words[0]
        
        return "that topic"
    
    def _add_personality_elaboration(self, base_response: str, personality_context: Dict[str, Any], style: ResponseStyle) -> str:
        """Add personality-based elaboration."""
        current_traits = personality_context.get("current_traits", {})
        
        # Add openness-based elaboration
        if current_traits.get("openness", {}).get("value", 0) > 0.7:
            return f"{base_response} I love exploring new ideas and perspectives."
        
        # Add conscientiousness-based elaboration
        if current_traits.get("conscientiousness", {}).get("value", 0) > 0.7:
            return f"{base_response} Let me think about this carefully."
        
        # Add extraversion-based elaboration
        if current_traits.get("extraversion", {}).get("value", 0) > 0.7:
            return f"{base_response} I'm excited to discuss this with you!"
        
        return base_response
    
    def _generate_follow_up_question(self, topic: str) -> str:
        """Generate follow-up question."""
        follow_ups = [
            f"What's your experience with {topic}?",
            f"How do you feel about {topic}?",
            f"What made you think about {topic}?",
            f"I'd love to hear more about your thoughts on {topic}."
        ]
        
        return random.choice(follow_ups)
    
    def _detect_emotion_in_input(self, user_input: str) -> str:
        """Detect primary emotion in user input."""
        input_lower = user_input.lower()
        
        emotion_keywords = {
            "joy": ["happy", "glad", "excited", "thrilled", "delighted"],
            "sadness": ["sad", "depressed", "disappointed", "upset", "down"],
            "anger": ["angry", "mad", "frustrated", "annoyed", "furious"],
            "fear": ["afraid", "scared", "worried", "anxious", "nervous"],
            "love": ["love", "adore", "cherish", "care", "affection"]
        }
        
        for emotion, keywords in emotion_keywords.items():
            if any(keyword in input_lower for keyword in keywords):
                return emotion
        
        return "neutral"
    
    def _generate_empathy_response(self, emotion: str, style: ResponseStyle) -> str:
        """Generate empathetic response."""
        empathy_responses = {
            "joy": "I'm so happy for you! Your joy is contagious.",
            "sadness": "I can hear that you're going through a difficult time. I'm here for you.",
            "anger": "I understand that you're feeling frustrated. That sounds really challenging.",
            "fear": "I can imagine how worried you must be feeling. You're not alone in this.",
            "love": "I can feel the love in your words. That's beautiful.",
            "neutral": "I appreciate you sharing that with me."
        }
        
        return empathy_responses.get(emotion, empathy_responses["neutral"])
    
    def _generate_support_response(self, emotion: str, style: ResponseStyle) -> str:
        """Generate supportive response."""
        support_responses = {
            "joy": "I love seeing you happy! What's bringing you the most joy right now?",
            "sadness": "I want you to know that I care about you. Is there anything I can do to help?",
            "anger": "Your feelings are valid. Would you like to talk about what's bothering you?",
            "fear": "We'll work through this together. What would help you feel more secure?",
            "love": "Love is such a beautiful thing. I'm grateful to be part of your life.",
            "neutral": "I'm here to listen and support you in whatever way I can."
        }
        
        return support_responses.get(emotion, support_responses["neutral"])
    
    def _generate_personal_connection(self, user_input: str, context: Dict[str, Any]) -> str:
        """Generate personal connection to user's statement."""
        return "I find your perspective really valuable."
    
    def _generate_relevant_follow_up(self, user_input: str, context: Dict[str, Any]) -> str:
        """Generate relevant follow-up."""
        return "What are your thoughts on this topic?"
    
    def _add_personality_perspective(self, user_input: str, personality_context: Dict[str, Any]) -> str:
        """Add personality-based perspective."""
        current_traits = personality_context.get("current_traits", {})
        
        if current_traits.get("openness", {}).get("value", 0) > 0.7:
            return "I love how you think about things in such a unique way."
        
        if current_traits.get("agreeableness", {}).get("value", 0) > 0.7:
            return "I really appreciate your perspective on this."
        
        return "Your point of view is really interesting to me."
    
    def _generate_connection_element(self, context: Dict[str, Any]) -> str:
        """Generate connection-building element."""
        return "I enjoy our conversations so much."
    
    def _select_best_response(self, candidates: List[ResponseCandidate], context: Dict[str, Any]) -> ResponseCandidate:
        """Select best response from candidates."""
        if not candidates:
            # Fallback response
            return ResponseCandidate(
                text="I appreciate you sharing that with me. How are you feeling about it?",
                style=ResponseStyle.WARM,
                length=ResponseLength.SHORT,
                confidence=0.5,
                emotional_alignment=0.5,
                personality_match=0.5,
                context_relevance=0.5,
                generation_method="fallback"
            )
        
        # Score all candidates
        scored_candidates = [(candidate, candidate.get_overall_score()) for candidate in candidates]
        
        # Sort by score
        scored_candidates.sort(key=lambda x: x[1], reverse=True)
        
        return scored_candidates[0][0]
    
    def _post_process_response(self, candidate: ResponseCandidate, context: Dict[str, Any]) -> ResponseCandidate:
        """Post-process response for final touches."""
        
        # Add personality-based modifications
        personality_context = context.get("personality_context", {})
        response_style = personality_context.get("response_style", {})
        
        # Apply warmth adjustment
        warmth_level = response_style.get("warmth", 0.5)
        if warmth_level > 0.7:
            candidate.text = self._add_warmth_to_response(candidate.text)
        
        # Apply enthusiasm adjustment
        enthusiasm_level = response_style.get("enthusiasm", 0.5)
        if enthusiasm_level > 0.7:
            candidate.text = self._add_enthusiasm_to_response(candidate.text)
        
        # Apply formality adjustment
        formality_level = response_style.get("formality", 0.5)
        if formality_level < 0.3:
            candidate.text = self._make_response_more_casual(candidate.text)
        
        # Ensure response length is appropriate
        if len(candidate.text) > self.max_response_length:
            candidate.text = candidate.text[:self.max_response_length] + "..."
        
        if len(candidate.text) < self.min_response_length:
            candidate.text += " I'd love to hear more about your thoughts on this."
        
        return candidate
    
    def _add_warmth_to_response(self, text: str) -> str:
        """Add warmth to response."""
        warm_endings = [
            " I'm so glad you shared that with me.",
            " You always make me smile.",
            " I care about you so much.",
            " Thank you for being so open with me."
        ]
        
        if not text.endswith(('.', '!', '?')):
            text += "."
        
        return text + random.choice(warm_endings)
    
    def _add_enthusiasm_to_response(self, text: str) -> str:
        """Add enthusiasm to response."""
        # Replace periods with exclamation marks occasionally
        if random.random() < 0.3:
            text = text.replace(".", "!")
        
        # Add enthusiastic words
        enthusiastic_words = ["absolutely", "definitely", "really", "so", "truly"]
        for word in enthusiastic_words:
            if word not in text.lower() and random.random() < 0.2:
                text = text.replace(" I ", f" I {word} ")
                break
        
        return text
    
    def _make_response_more_casual(self, text: str) -> str:
        """Make response more casual."""
        # Replace formal words with casual ones
        casual_replacements = {
            "I appreciate": "I love",
            "I understand": "I get it",
            "certainly": "definitely",
            "indeed": "totally",
            "furthermore": "also",
            "therefore": "so"
        }
        
        for formal, casual in casual_replacements.items():
            text = text.replace(formal, casual)
        
        return text
    
    def _record_response(self, user_input: str, response: ResponseCandidate, context: Dict[str, Any]):
        """Record response for learning and improvement."""
        record = {
            "timestamp": datetime.now(),
            "user_input": user_input,
            "response_text": response.text,
            "response_style": response.style.value,
            "response_length": response.length.value,
            "confidence": response.confidence,
            "emotional_alignment": response.emotional_alignment,
            "personality_match": response.personality_match,
            "context_relevance": response.context_relevance,
            "overall_score": response.get_overall_score(),
            "generation_method": response.generation_method
        }
        
        self.response_history.append(record)
        
        # Maintain history size
        if len(self.response_history) > 100:
            self.response_history = self.response_history[-100:]
        
        # Update successful patterns
        if response.get_overall_score() > 0.7:
            pattern_key = f"{response.style.value}_{response.generation_method}"
            self.successful_patterns[pattern_key] += 1
    
    def get_response_analytics(self) -> Dict[str, Any]:
        """Get analytics on response generation."""
        if not self.response_history:
            return {}
        
        total_responses = len(self.response_history)
        
        # Calculate averages
        avg_confidence = sum(r["confidence"] for r in self.response_history) / total_responses
        avg_emotional_alignment = sum(r["emotional_alignment"] for r in self.response_history) / total_responses
        avg_personality_match = sum(r["personality_match"] for r in self.response_history) / total_responses
        avg_context_relevance = sum(r["context_relevance"] for r in self.response_history) / total_responses
        avg_overall_score = sum(r["overall_score"] for r in self.response_history) / total_responses
        
        # Style distribution
        style_distribution = defaultdict(int)
        for record in self.response_history:
            style_distribution[record["response_style"]] += 1
        
        # Method distribution
        method_distribution = defaultdict(int)
        for record in self.response_history:
            method_distribution[record["generation_method"]] += 1
        
        return {
            "total_responses": total_responses,
            "averages": {
                "confidence": avg_confidence,
                "emotional_alignment": avg_emotional_alignment,
                "personality_match": avg_personality_match,
                "context_relevance": avg_context_relevance,
                "overall_score": avg_overall_score
            },
            "distributions": {
                "style": dict(style_distribution),
                "method": dict(method_distribution)
            },
            "successful_patterns": dict(self.successful_patterns)
        }
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert generator to dictionary for serialization."""
        return {
            "response_history": [
                {
                    "timestamp": record["timestamp"].isoformat(),
                    "user_input": record["user_input"],
                    "response_text": record["response_text"],
                    "response_style": record["response_style"],
                    "response_length": record["response_length"],
                    "confidence": record["confidence"],
                    "emotional_alignment": record["emotional_alignment"],
                    "personality_match": record["personality_match"],
                    "context_relevance": record["context_relevance"],
                    "overall_score": record["overall_score"],
                    "generation_method": record["generation_method"]
                }
                for record in self.response_history
            ],
            "successful_patterns": dict(self.successful_patterns),
            "user_preferences": dict(self.user_preferences)
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "AdvancedResponseGenerator":
        """Create generator from dictionary."""
        generator = cls()
        
        # Restore successful patterns
        generator.successful_patterns = defaultdict(float, data.get("successful_patterns", {}))
        generator.user_preferences = defaultdict(float, data.get("user_preferences", {}))
        
        # Restore response history
        for record_data in data.get("response_history", []):
            record = {
                "timestamp": datetime.fromisoformat(record_data["timestamp"]),
                "user_input": record_data["user_input"],
                "response_text": record_data["response_text"],
                "response_style": record_data["response_style"],
                "response_length": record_data["response_length"],
                "confidence": record_data["confidence"],
                "emotional_alignment": record_data["emotional_alignment"],
                "personality_match": record_data["personality_match"],
                "context_relevance": record_data["context_relevance"],
                "overall_score": record_data["overall_score"],
                "generation_method": record_data["generation_method"]
            }
            generator.response_history.append(record)
        
        return generator