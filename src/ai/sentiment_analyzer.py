from typing import Dict, List, Optional, Tuple, Any
from dataclasses import dataclass
from datetime import datetime
import re
import json
import math
from enum import Enum
from collections import defaultdict


class SentimentPolarity(Enum):
    """Sentiment polarity classifications."""
    VERY_POSITIVE = "very_positive"
    POSITIVE = "positive"
    SLIGHTLY_POSITIVE = "slightly_positive"
    NEUTRAL = "neutral"
    SLIGHTLY_NEGATIVE = "slightly_negative"
    NEGATIVE = "negative"
    VERY_NEGATIVE = "very_negative"


class EmotionalIntensity(Enum):
    """Emotional intensity levels."""
    SUBTLE = "subtle"
    MODERATE = "moderate"
    STRONG = "strong"
    INTENSE = "intense"


@dataclass
class SentimentAnalysis:
    """Comprehensive sentiment analysis result."""
    polarity: SentimentPolarity
    intensity: EmotionalIntensity
    confidence: float  # 0.0 to 1.0
    
    # Detailed emotional breakdown
    emotions: Dict[str, float]  # emotion -> strength (0.0 to 1.0)
    
    # Contextual factors
    sarcasm_detected: bool
    uncertainty_level: float  # 0.0 to 1.0
    formality_level: float    # 0.0 to 1.0
    
    # Relationship-specific analysis
    affection_level: float    # 0.0 to 1.0
    intimacy_cues: List[str]
    flirtation_level: float   # 0.0 to 1.0
    
    # Conversational context
    question_intent: bool
    support_seeking: bool
    conflict_indicators: List[str]
    
    # Metadata
    processing_time: float
    analysis_method: str
    
    def get_numeric_sentiment(self) -> float:
        """Get numeric sentiment score (-1.0 to 1.0)."""
        polarity_map = {
            SentimentPolarity.VERY_NEGATIVE: -1.0,
            SentimentPolarity.NEGATIVE: -0.7,
            SentimentPolarity.SLIGHTLY_NEGATIVE: -0.3,
            SentimentPolarity.NEUTRAL: 0.0,
            SentimentPolarity.SLIGHTLY_POSITIVE: 0.3,
            SentimentPolarity.POSITIVE: 0.7,
            SentimentPolarity.VERY_POSITIVE: 1.0
        }
        
        base_score = polarity_map[self.polarity]
        
        # Adjust for intensity
        intensity_multiplier = {
            EmotionalIntensity.SUBTLE: 0.5,
            EmotionalIntensity.MODERATE: 0.8,
            EmotionalIntensity.STRONG: 1.0,
            EmotionalIntensity.INTENSE: 1.2
        }
        
        adjusted_score = base_score * intensity_multiplier[self.intensity]
        
        # Apply confidence weighting
        final_score = adjusted_score * self.confidence
        
        return max(-1.0, min(1.0, final_score))


class AdvancedSentimentAnalyzer:
    """Multi-layer sentiment analysis system with romantic context awareness."""
    
    def __init__(self):
        self.emotion_lexicon = self._build_emotion_lexicon()
        self.romantic_indicators = self._build_romantic_indicators()
        self.sarcasm_patterns = self._build_sarcasm_patterns()
        self.conflict_indicators = self._build_conflict_indicators()
        self.support_keywords = self._build_support_keywords()
        self.formality_indicators = self._build_formality_indicators()
        
        # Analysis history for context
        self.analysis_history: List[SentimentAnalysis] = []
        self.user_patterns: Dict[str, Any] = {}
        
        # Confidence thresholds
        self.min_confidence = 0.3
        self.high_confidence = 0.8
    
    def _build_emotion_lexicon(self) -> Dict[str, Dict[str, float]]:
        """Build comprehensive emotion lexicon."""
        return {
            "joy": {
                "happy": 0.8, "joyful": 0.9, "delighted": 0.9, "ecstatic": 1.0,
                "pleased": 0.7, "cheerful": 0.8, "elated": 0.9, "euphoric": 1.0,
                "glad": 0.6, "content": 0.6, "satisfied": 0.7, "thrilled": 0.9,
                "excited": 0.8, "blissful": 0.9, "overjoyed": 1.0, "radiant": 0.8,
                "wonderful": 0.8, "amazing": 0.9, "fantastic": 0.9, "great": 0.7,
                "awesome": 0.8, "brilliant": 0.8, "excellent": 0.8, "perfect": 0.9
            },
            "love": {
                "love": 1.0, "adore": 0.9, "cherish": 0.9, "treasure": 0.8,
                "affection": 0.7, "devoted": 0.8, "passionate": 0.9, "romantic": 0.8,
                "tender": 0.7, "caring": 0.7, "sweet": 0.6, "darling": 0.8,
                "honey": 0.7, "dear": 0.6, "beloved": 0.9, "precious": 0.8,
                "intimate": 0.8, "close": 0.6, "connected": 0.7, "bonded": 0.8
            },
            "sadness": {
                "sad": 0.8, "depressed": 0.9, "melancholy": 0.8, "sorrowful": 0.9,
                "disappointed": 0.7, "heartbroken": 1.0, "devastated": 1.0,
                "miserable": 0.9, "gloomy": 0.7, "dejected": 0.8, "downcast": 0.7,
                "blue": 0.6, "unhappy": 0.8, "grief": 0.9, "mourning": 0.9,
                "terrible": 0.8, "awful": 0.8, "horrible": 0.9, "worst": 0.9
            },
            "anger": {
                "angry": 0.8, "furious": 1.0, "enraged": 1.0, "livid": 1.0,
                "irritated": 0.7, "annoyed": 0.6, "frustrated": 0.8, "mad": 0.8,
                "outraged": 0.9, "infuriated": 1.0, "hostile": 0.9, "aggressive": 0.9,
                "hate": 1.0, "despise": 0.9, "detest": 0.9, "loathe": 0.9,
                "disgusted": 0.8, "appalled": 0.8, "revolted": 0.9, "sickened": 0.8
            },
            "fear": {
                "afraid": 0.8, "scared": 0.8, "terrified": 1.0, "frightened": 0.9,
                "anxious": 0.7, "worried": 0.7, "nervous": 0.6, "concerned": 0.6,
                "panicked": 0.9, "alarmed": 0.8, "distressed": 0.8, "uneasy": 0.6,
                "apprehensive": 0.7, "fearful": 0.8, "intimidated": 0.7, "threatened": 0.8
            },
            "surprise": {
                "surprised": 0.8, "amazed": 0.9, "astonished": 0.9, "stunned": 0.9,
                "shocked": 0.9, "bewildered": 0.8, "confused": 0.7, "puzzled": 0.6,
                "perplexed": 0.7, "baffled": 0.7, "startled": 0.8, "unexpected": 0.7,
                "incredible": 0.8, "unbelievable": 0.9, "remarkable": 0.8, "extraordinary": 0.9
            },
            "disgust": {
                "disgusted": 0.9, "revolted": 0.9, "nauseated": 0.8, "sickened": 0.8,
                "repulsed": 0.9, "appalled": 0.8, "horrified": 0.9, "gross": 0.7,
                "nasty": 0.7, "vile": 0.8, "repugnant": 0.9, "loathsome": 0.9,
                "abhorrent": 0.9, "detestable": 0.9, "offensive": 0.7, "foul": 0.8
            },
            "trust": {
                "trust": 0.8, "reliable": 0.7, "dependable": 0.8, "faithful": 0.8,
                "loyal": 0.8, "honest": 0.7, "genuine": 0.7, "sincere": 0.7,
                "authentic": 0.7, "truthful": 0.7, "trustworthy": 0.8, "credible": 0.7,
                "believable": 0.6, "confident": 0.7, "secure": 0.7, "safe": 0.6
            },
            "anticipation": {
                "excited": 0.8, "eager": 0.8, "expectant": 0.7, "hopeful": 0.7,
                "optimistic": 0.7, "looking forward": 0.8, "can't wait": 0.9,
                "anticipating": 0.8, "impatient": 0.7, "enthusiastic": 0.8,
                "thrilled": 0.9, "pumped": 0.8, "ready": 0.6, "prepared": 0.6
            }
        }
    
    def _build_romantic_indicators(self) -> Dict[str, float]:
        """Build romantic context indicators."""
        return {
            # Affection terms
            "love": 1.0, "adore": 0.9, "cherish": 0.9, "treasure": 0.8,
            "darling": 0.8, "honey": 0.7, "sweetheart": 0.8, "dear": 0.6,
            "babe": 0.7, "baby": 0.7, "beautiful": 0.8, "gorgeous": 0.9,
            "handsome": 0.8, "cute": 0.7, "adorable": 0.8, "stunning": 0.9,
            
            # Intimacy indicators
            "miss you": 0.8, "thinking of you": 0.8, "dream about": 0.9,
            "can't stop thinking": 0.9, "on my mind": 0.7, "heart": 0.8,
            "soul": 0.8, "forever": 0.9, "always": 0.7, "together": 0.7,
            
            # Flirtation markers
            "flirt": 0.8, "tease": 0.6, "playful": 0.6, "wink": 0.7,
            "smile": 0.5, "laugh": 0.5, "giggle": 0.6, "blush": 0.7,
            "shy": 0.6, "nervous": 0.5, "butterflies": 0.8, "chemistry": 0.8,
            
            # Physical affection
            "hug": 0.7, "kiss": 0.8, "hold": 0.7, "cuddle": 0.8,
            "embrace": 0.8, "touch": 0.7, "caress": 0.8, "gentle": 0.6,
            "soft": 0.5, "warm": 0.6, "close": 0.7, "near": 0.5,
            
            # Commitment indicators
            "future": 0.6, "plans": 0.5, "relationship": 0.7, "couple": 0.8,
            "partner": 0.7, "boyfriend": 0.8, "girlfriend": 0.8, "dating": 0.7,
            "commitment": 0.8, "serious": 0.7, "exclusive": 0.8, "marry": 0.9
        }
    
    def _build_sarcasm_patterns(self) -> List[str]:
        """Build sarcasm detection patterns."""
        return [
            r"oh\s+(great|wonderful|fantastic|perfect)",
            r"(sure|yeah|right),?\s+(sure|right|okay)",
            r"(totally|absolutely|definitely)\s+(not|never)",
            r"(oh\s+)?really\?+",
            r"(how\s+)?wonderful",
            r"just\s+(perfect|great|wonderful)",
            r"(that's|thats)\s+(just\s+)?(great|perfect|wonderful)",
            r"(obviously|clearly|apparently)",
            r"(well|oh)\s+(obviously|clearly|apparently)",
            r"(of\s+course|naturally|obviously)\s+not"
        ]
    
    def _build_conflict_indicators(self) -> List[str]:
        """Build conflict detection indicators."""
        return [
            "disagree", "wrong", "mistake", "error", "incorrect", "false",
            "argue", "argument", "fight", "conflict", "dispute", "quarrel",
            "upset", "hurt", "disappointed", "frustrated", "angry", "mad",
            "unfair", "unjust", "unreasonable", "ridiculous", "stupid",
            "never", "always", "everything", "nothing", "everyone", "nobody",
            "can't believe", "unbelievable", "impossible", "seriously",
            "whatever", "fine", "okay then", "if you say so", "sure thing"
        ]
    
    def _build_support_keywords(self) -> List[str]:
        """Build support-seeking keywords."""
        return [
            "help", "advice", "support", "comfort", "understand", "listen",
            "talk", "share", "tell", "explain", "guidance", "opinion",
            "think", "feel", "believe", "worried", "concerned", "troubled",
            "confused", "lost", "stuck", "difficult", "hard", "tough",
            "problem", "issue", "struggle", "challenge", "stress", "pressure",
            "need", "want", "wish", "hope", "dream", "desire", "long"
        ]
    
    def _build_formality_indicators(self) -> Dict[str, float]:
        """Build formality level indicators."""
        return {
            # Formal indicators (higher values = more formal)
            "please": 0.7, "thank you": 0.8, "appreciate": 0.8, "grateful": 0.8,
            "kindly": 0.9, "would you": 0.7, "could you": 0.7, "may i": 0.8,
            "excuse me": 0.9, "pardon": 0.9, "apologies": 0.8, "regret": 0.8,
            "sincerely": 0.9, "respectfully": 0.9, "cordially": 0.9,
            
            # Informal indicators (lower values = more casual)
            "hey": 0.2, "hi": 0.3, "yo": 0.1, "sup": 0.1, "what's up": 0.2,
            "yeah": 0.3, "yep": 0.2, "nah": 0.2, "nope": 0.2, "ok": 0.3,
            "cool": 0.3, "awesome": 0.3, "dude": 0.1, "bro": 0.1, "man": 0.2,
            "gonna": 0.2, "wanna": 0.2, "gotta": 0.2, "dunno": 0.2, "kinda": 0.2,
            "lol": 0.1, "lmao": 0.1, "omg": 0.1, "wtf": 0.1, "tbh": 0.2
        }
    
    def analyze_sentiment(self, text: str, context: Dict[str, Any] = None) -> SentimentAnalysis:
        """Perform comprehensive sentiment analysis."""
        start_time = datetime.now()
        
        # Preprocess text
        processed_text = self._preprocess_text(text)
        
        # Multi-layer analysis
        basic_sentiment = self._analyze_basic_sentiment(processed_text)
        emotional_breakdown = self._analyze_emotional_breakdown(processed_text)
        contextual_factors = self._analyze_contextual_factors(processed_text)
        romantic_context = self._analyze_romantic_context(processed_text)
        conversational_context = self._analyze_conversational_context(processed_text)
        
        # Combine results
        polarity = self._determine_polarity(basic_sentiment, emotional_breakdown)
        intensity = self._determine_intensity(emotional_breakdown, contextual_factors)
        confidence = self._calculate_confidence(basic_sentiment, emotional_breakdown, contextual_factors)
        
        # Create analysis result
        analysis = SentimentAnalysis(
            polarity=polarity,
            intensity=intensity,
            confidence=confidence,
            emotions=emotional_breakdown,
            sarcasm_detected=contextual_factors.get("sarcasm", False),
            uncertainty_level=contextual_factors.get("uncertainty", 0.0),
            formality_level=contextual_factors.get("formality", 0.5),
            affection_level=romantic_context.get("affection", 0.0),
            intimacy_cues=romantic_context.get("intimacy_cues", []),
            flirtation_level=romantic_context.get("flirtation", 0.0),
            question_intent=conversational_context.get("question_intent", False),
            support_seeking=conversational_context.get("support_seeking", False),
            conflict_indicators=conversational_context.get("conflict_indicators", []),
            processing_time=(datetime.now() - start_time).total_seconds(),
            analysis_method="multi_layer_analysis"
        )
        
        # Update history and patterns
        self._update_analysis_history(analysis)
        self._update_user_patterns(text, analysis)
        
        return analysis
    
    def _preprocess_text(self, text: str) -> str:
        """Preprocess text for analysis."""
        # Convert to lowercase
        text = text.lower()
        
        # Handle contractions
        contractions = {
            "i'm": "i am", "you're": "you are", "he's": "he is", "she's": "she is",
            "it's": "it is", "we're": "we are", "they're": "they are",
            "i'll": "i will", "you'll": "you will", "he'll": "he will", "she'll": "she will",
            "it'll": "it will", "we'll": "we will", "they'll": "they will",
            "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have",
            "i'd": "i would", "you'd": "you would", "he'd": "he would", "she'd": "she would",
            "we'd": "we would", "they'd": "they would",
            "won't": "will not", "can't": "cannot", "don't": "do not", "doesn't": "does not",
            "didn't": "did not", "wouldn't": "would not", "couldn't": "could not",
            "shouldn't": "should not", "isn't": "is not", "aren't": "are not",
            "wasn't": "was not", "weren't": "were not", "hasn't": "has not", "haven't": "have not",
            "hadn't": "had not", "mustn't": "must not", "needn't": "need not"
        }
        
        for contraction, expansion in contractions.items():
            text = text.replace(contraction, expansion)
        
        return text
    
    def _analyze_basic_sentiment(self, text: str) -> float:
        """Analyze basic positive/negative sentiment."""
        words = text.split()
        sentiment_score = 0.0
        word_count = 0
        
        for word in words:
            for emotion, lexicon in self.emotion_lexicon.items():
                if word in lexicon:
                    # Positive emotions
                    if emotion in ["joy", "love", "trust", "anticipation"]:
                        sentiment_score += lexicon[word]
                    # Negative emotions
                    elif emotion in ["sadness", "anger", "fear", "disgust"]:
                        sentiment_score -= lexicon[word]
                    # Neutral emotions (surprise)
                    else:
                        sentiment_score += lexicon[word] * 0.1
                    
                    word_count += 1
                    break
        
        # Normalize by word count
        if word_count > 0:
            sentiment_score /= word_count
        
        return max(-1.0, min(1.0, sentiment_score))
    
    def _analyze_emotional_breakdown(self, text: str) -> Dict[str, float]:
        """Analyze emotional breakdown across all emotions."""
        emotions = {emotion: 0.0 for emotion in self.emotion_lexicon.keys()}
        word_counts = {emotion: 0 for emotion in self.emotion_lexicon.keys()}
        
        words = text.split()
        
        for word in words:
            for emotion, lexicon in self.emotion_lexicon.items():
                if word in lexicon:
                    emotions[emotion] += lexicon[word]
                    word_counts[emotion] += 1
        
        # Normalize by word count for each emotion
        for emotion in emotions:
            if word_counts[emotion] > 0:
                emotions[emotion] /= word_counts[emotion]
        
        return emotions
    
    def _analyze_contextual_factors(self, text: str) -> Dict[str, Any]:
        """Analyze contextual factors like sarcasm, uncertainty, formality."""
        factors = {
            "sarcasm": False,
            "uncertainty": 0.0,
            "formality": 0.5
        }
        
        # Sarcasm detection
        for pattern in self.sarcasm_patterns:
            if re.search(pattern, text, re.IGNORECASE):
                factors["sarcasm"] = True
                break
        
        # Uncertainty indicators
        uncertainty_words = ["maybe", "perhaps", "possibly", "might", "could", "would", 
                           "i think", "i guess", "probably", "likely", "seems", "appears",
                           "i suppose", "i imagine", "i wonder", "unsure", "uncertain"]
        
        uncertainty_count = 0
        for word in uncertainty_words:
            if word in text:
                uncertainty_count += 1
        
        factors["uncertainty"] = min(1.0, uncertainty_count / 10.0)
        
        # Formality level
        formality_score = 0.0
        formality_count = 0
        
        for indicator, score in self.formality_indicators.items():
            if indicator in text:
                formality_score += score
                formality_count += 1
        
        if formality_count > 0:
            factors["formality"] = formality_score / formality_count
        
        return factors
    
    def _analyze_romantic_context(self, text: str) -> Dict[str, Any]:
        """Analyze romantic and intimate context."""
        context = {
            "affection": 0.0,
            "intimacy_cues": [],
            "flirtation": 0.0
        }
        
        affection_score = 0.0
        affection_count = 0
        
        for indicator, score in self.romantic_indicators.items():
            if indicator in text:
                affection_score += score
                affection_count += 1
                
                # Categorize the indicator
                if score > 0.7:
                    context["intimacy_cues"].append(indicator)
                if score > 0.5 and indicator in ["flirt", "tease", "playful", "wink", "smile"]:
                    context["flirtation"] += score
        
        if affection_count > 0:
            context["affection"] = affection_score / affection_count
        
        # Normalize flirtation
        context["flirtation"] = min(1.0, context["flirtation"] / 5.0)
        
        return context
    
    def _analyze_conversational_context(self, text: str) -> Dict[str, Any]:
        """Analyze conversational intent and context."""
        context = {
            "question_intent": False,
            "support_seeking": False,
            "conflict_indicators": []
        }
        
        # Question detection
        if "?" in text or any(text.startswith(q) for q in ["what", "how", "when", "where", "why", "who", "which", "would", "could", "should", "can", "do", "does", "did", "is", "are", "was", "were"]):
            context["question_intent"] = True
        
        # Support seeking
        support_count = 0
        for keyword in self.support_keywords:
            if keyword in text:
                support_count += 1
        
        context["support_seeking"] = support_count > 2
        
        # Conflict indicators
        for indicator in self.conflict_indicators:
            if indicator in text:
                context["conflict_indicators"].append(indicator)
        
        return context
    
    def _determine_polarity(self, basic_sentiment: float, emotional_breakdown: Dict[str, float]) -> SentimentPolarity:
        """Determine overall sentiment polarity."""
        # Weight basic sentiment with emotional breakdown
        positive_emotions = emotional_breakdown.get("joy", 0) + emotional_breakdown.get("love", 0) + emotional_breakdown.get("trust", 0)
        negative_emotions = emotional_breakdown.get("sadness", 0) + emotional_breakdown.get("anger", 0) + emotional_breakdown.get("fear", 0) + emotional_breakdown.get("disgust", 0)
        
        combined_score = (basic_sentiment + positive_emotions - negative_emotions) / 2
        
        if combined_score > 0.6:
            return SentimentPolarity.VERY_POSITIVE
        elif combined_score > 0.3:
            return SentimentPolarity.POSITIVE
        elif combined_score > 0.1:
            return SentimentPolarity.SLIGHTLY_POSITIVE
        elif combined_score > -0.1:
            return SentimentPolarity.NEUTRAL
        elif combined_score > -0.3:
            return SentimentPolarity.SLIGHTLY_NEGATIVE
        elif combined_score > -0.6:
            return SentimentPolarity.NEGATIVE
        else:
            return SentimentPolarity.VERY_NEGATIVE
    
    def _determine_intensity(self, emotional_breakdown: Dict[str, float], contextual_factors: Dict[str, Any]) -> EmotionalIntensity:
        """Determine emotional intensity."""
        # Calculate overall emotional intensity
        max_emotion = max(emotional_breakdown.values()) if emotional_breakdown else 0.0
        
        # Adjust for contextual factors
        if contextual_factors.get("sarcasm", False):
            max_emotion *= 0.7  # Sarcasm reduces intensity
        
        if contextual_factors.get("uncertainty", 0) > 0.5:
            max_emotion *= 0.8  # Uncertainty reduces intensity
        
        if max_emotion > 0.8:
            return EmotionalIntensity.INTENSE
        elif max_emotion > 0.6:
            return EmotionalIntensity.STRONG
        elif max_emotion > 0.3:
            return EmotionalIntensity.MODERATE
        else:
            return EmotionalIntensity.SUBTLE
    
    def _calculate_confidence(self, basic_sentiment: float, emotional_breakdown: Dict[str, float], contextual_factors: Dict[str, Any]) -> float:
        """Calculate confidence in sentiment analysis."""
        confidence = 0.5  # Base confidence
        
        # Confidence increases with clear emotional signals
        max_emotion = max(emotional_breakdown.values()) if emotional_breakdown else 0.0
        confidence += max_emotion * 0.3
        
        # Confidence increases with strong basic sentiment
        confidence += abs(basic_sentiment) * 0.2
        
        # Confidence decreases with sarcasm
        if contextual_factors.get("sarcasm", False):
            confidence *= 0.6
        
        # Confidence decreases with high uncertainty
        uncertainty = contextual_factors.get("uncertainty", 0)
        confidence *= (1.0 - uncertainty * 0.4)
        
        return max(0.0, min(1.0, confidence))
    
    def _update_analysis_history(self, analysis: SentimentAnalysis):
        """Update analysis history for pattern recognition."""
        self.analysis_history.append(analysis)
        
        # Keep only last 50 analyses
        if len(self.analysis_history) > 50:
            self.analysis_history = self.analysis_history[-50:]
    
    def _update_user_patterns(self, text: str, analysis: SentimentAnalysis):
        """Update user communication patterns."""
        # Track formality patterns
        if "formality_pattern" not in self.user_patterns:
            self.user_patterns["formality_pattern"] = []
        
        self.user_patterns["formality_pattern"].append(analysis.formality_level)
        
        # Track emotional patterns
        if "emotional_pattern" not in self.user_patterns:
            self.user_patterns["emotional_pattern"] = []
        
        self.user_patterns["emotional_pattern"].append(analysis.get_numeric_sentiment())
        
        # Track affection patterns
        if "affection_pattern" not in self.user_patterns:
            self.user_patterns["affection_pattern"] = []
        
        self.user_patterns["affection_pattern"].append(analysis.affection_level)
        
        # Keep patterns manageable
        for pattern in self.user_patterns:
            if len(self.user_patterns[pattern]) > 20:
                self.user_patterns[pattern] = self.user_patterns[pattern][-20:]
    
    def get_user_communication_profile(self) -> Dict[str, Any]:
        """Get user's communication profile based on analysis history."""
        if not self.analysis_history:
            return {}
        
        # Calculate averages
        avg_formality = sum(a.formality_level for a in self.analysis_history) / len(self.analysis_history)
        avg_sentiment = sum(a.get_numeric_sentiment() for a in self.analysis_history) / len(self.analysis_history)
        avg_affection = sum(a.affection_level for a in self.analysis_history) / len(self.analysis_history)
        
        # Analyze patterns
        formality_trend = self._calculate_trend(self.user_patterns.get("formality_pattern", []))
        sentiment_trend = self._calculate_trend(self.user_patterns.get("emotional_pattern", []))
        affection_trend = self._calculate_trend(self.user_patterns.get("affection_pattern", []))
        
        return {
            "communication_style": {
                "average_formality": avg_formality,
                "average_sentiment": avg_sentiment,
                "average_affection": avg_affection,
                "formality_trend": formality_trend,
                "sentiment_trend": sentiment_trend,
                "affection_trend": affection_trend
            },
            "interaction_patterns": {
                "questions_asked": sum(1 for a in self.analysis_history if a.question_intent),
                "support_sought": sum(1 for a in self.analysis_history if a.support_seeking),
                "conflicts_detected": sum(len(a.conflict_indicators) for a in self.analysis_history),
                "sarcasm_frequency": sum(1 for a in self.analysis_history if a.sarcasm_detected) / len(self.analysis_history)
            },
            "emotional_profile": {
                "dominant_emotions": self._get_dominant_emotions(),
                "emotional_stability": self._calculate_emotional_stability(),
                "intensity_preference": self._get_intensity_preference()
            }
        }
    
    def _calculate_trend(self, values: List[float]) -> str:
        """Calculate trend in values."""
        if len(values) < 3:
            return "stable"
        
        # Simple linear regression
        n = len(values)
        x_sum = sum(range(n))
        y_sum = sum(values)
        xy_sum = sum(i * values[i] for i in range(n))
        x2_sum = sum(i * i for i in range(n))
        
        slope = (n * xy_sum - x_sum * y_sum) / (n * x2_sum - x_sum * x_sum)
        
        if slope > 0.01:
            return "increasing"
        elif slope < -0.01:
            return "decreasing"
        else:
            return "stable"
    
    def _get_dominant_emotions(self) -> List[str]:
        """Get user's dominant emotions."""
        emotion_totals = defaultdict(float)
        
        for analysis in self.analysis_history:
            for emotion, strength in analysis.emotions.items():
                emotion_totals[emotion] += strength
        
        # Sort by total strength
        sorted_emotions = sorted(emotion_totals.items(), key=lambda x: x[1], reverse=True)
        
        return [emotion for emotion, _ in sorted_emotions[:3]]
    
    def _calculate_emotional_stability(self) -> float:
        """Calculate emotional stability based on sentiment variance."""
        if len(self.analysis_history) < 2:
            return 1.0
        
        sentiments = [a.get_numeric_sentiment() for a in self.analysis_history]
        mean_sentiment = sum(sentiments) / len(sentiments)
        variance = sum((s - mean_sentiment) ** 2 for s in sentiments) / len(sentiments)
        
        # Convert variance to stability (lower variance = higher stability)
        stability = max(0.0, 1.0 - variance)
        
        return stability
    
    def _get_intensity_preference(self) -> str:
        """Get user's preferred emotional intensity."""
        intensity_counts = defaultdict(int)
        
        for analysis in self.analysis_history:
            intensity_counts[analysis.intensity.value] += 1
        
        if not intensity_counts:
            return "moderate"
        
        return max(intensity_counts.items(), key=lambda x: x[1])[0]
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert analyzer state to dictionary for serialization."""
        return {
            "analysis_history": [
                {
                    "polarity": analysis.polarity.value,
                    "intensity": analysis.intensity.value,
                    "confidence": analysis.confidence,
                    "emotions": analysis.emotions,
                    "numeric_sentiment": analysis.get_numeric_sentiment(),
                    "affection_level": analysis.affection_level,
                    "formality_level": analysis.formality_level,
                    "sarcasm_detected": analysis.sarcasm_detected,
                    "processing_time": analysis.processing_time
                }
                for analysis in self.analysis_history
            ],
            "user_patterns": self.user_patterns,
            "communication_profile": self.get_user_communication_profile()
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "AdvancedSentimentAnalyzer":
        """Create analyzer from dictionary."""
        analyzer = cls()
        
        # Restore user patterns
        analyzer.user_patterns = data.get("user_patterns", {})
        
        # Note: analysis_history would need full reconstruction
        # For now, just restore the patterns
        
        return analyzer