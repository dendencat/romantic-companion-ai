import {
  EmotionState,
  PrimaryEmotion,
  SecondaryEmotion,
  EmotionDetection,
  EmotionPattern,
  Message,
} from '../types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';

interface EmotionKeyword {
  word: string;
  emotion: PrimaryEmotion;
  intensity: number;
  valence: number;
  arousal: number;
  weight: number;
}

interface EmotionRule {
  pattern: RegExp;
  emotion: PrimaryEmotion;
  intensity: number;
  valence: number;
  arousal: number;
  confidence: number;
}

interface EmotionContext {
  previousEmotion?: EmotionState;
  conversationTone: 'positive' | 'negative' | 'neutral';
  relationshipStage: string;
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
  recentEvents?: string[];
}

interface EmotionalProfile {
  dominantEmotions: Array<{ emotion: PrimaryEmotion; frequency: number }>;
  emotionalRange: number;
  emotionalStability: number;
  averageValence: number;
  averageArousal: number;
  emotionalPatterns: EmotionPattern[];
}

export class EmotionAnalyzer {
  private emotionKeywords: EmotionKeyword[] = [];
  private emotionRules: EmotionRule[] = [];
  private emotionHistory: EmotionState[] = [];
  private emotionalProfile: EmotionalProfile | null = null;
  private contextualModifiers: Map<string, (emotion: EmotionState) => EmotionState> = new Map();
  
  constructor() {
    this.initializeEmotionKeywords();
    this.initializeEmotionRules();
    this.initializeContextualModifiers();
  }

  /**
   * Analyze emotion from user text with context
   */
  analyzeEmotion(
    text: string,
    context?: EmotionContext,
    personality?: PersonalityProfile
  ): EmotionDetection {
    try {
      // Multi-layer emotion detection
      const keywordEmotion = this.detectKeywordBasedEmotion(text);
      const patternEmotion = this.detectPatternBasedEmotion(text);
      const contextualEmotion = this.applyContextualAnalysis(text, context);
      
      // Combine detection methods
      const combinedEmotion = this.combineEmotionDetections([
        keywordEmotion,
        patternEmotion,
        contextualEmotion,
      ]);
      
      // Apply personality influence if available
      const personalizedEmotion = personality 
        ? this.applyPersonalityInfluence(combinedEmotion, personality)
        : combinedEmotion;
      
      // Generate confidence score
      const confidence = this.calculateConfidence(text, personalizedEmotion, context);
      
      // Extract context clues
      const contextClues = this.extractContextClues(text);
      
      // Get historical pattern if available
      const historicalPattern = this.getHistoricalPattern();
      
      // Update emotion history
      this.updateEmotionHistory(personalizedEmotion);
      
      return {
        userEmotion: personalizedEmotion,
        confidence,
        contextClues,
        historicalPattern,
      };
    } catch (error) {
      console.error('Error analyzing emotion:', error);
      return this.getFallbackEmotionDetection();
    }
  }

  /**
   * Analyze conversation emotional flow
   */
  analyzeConversationFlow(messages: Message[]): {
    emotionalProgression: EmotionState[];
    emotionalStability: number;
    dominantTone: 'positive' | 'negative' | 'neutral';
    emotionalPeaks: Array<{ messageIndex: number; emotion: EmotionState }>;
    relationshipEmotionalHealth: number;
  } {
    const emotions = messages
      .filter(msg => msg.emotion)
      .map(msg => msg.emotion!);
    
    if (emotions.length === 0) {
      return {
        emotionalProgression: [],
        emotionalStability: 0.5,
        dominantTone: 'neutral',
        emotionalPeaks: [],
        relationshipEmotionalHealth: 0.5,
      };
    }
    
    // Calculate emotional stability
    const emotionalStability = this.calculateEmotionalStability(emotions);
    
    // Determine dominant tone
    const averageValence = emotions.reduce((sum, e) => sum + e.valence, 0) / emotions.length;
    const dominantTone = averageValence > 0.2 ? 'positive' : averageValence < -0.2 ? 'negative' : 'neutral';
    
    // Find emotional peaks
    const emotionalPeaks = this.findEmotionalPeaks(emotions, messages);
    
    // Calculate relationship emotional health
    const relationshipEmotionalHealth = this.calculateRelationshipEmotionalHealth(emotions);
    
    return {
      emotionalProgression: emotions,
      emotionalStability,
      dominantTone,
      emotionalPeaks,
      relationshipEmotionalHealth,
    };
  }

  /**
   * Generate empathetic response emotion
   */
  generateEmpatheticEmotion(
    userEmotion: EmotionState,
    personality: PersonalityProfile,
    relationshipStage: string
  ): EmotionState {
    let empatheticEmotion: EmotionState;
    
    // Base empathetic response
    if (userEmotion.valence < -0.3) {
      // User is negative - provide support
      empatheticEmotion = {
        primary: 'love',
        secondary: ['sympathy', 'support'],
        intensity: Math.min(userEmotion.intensity + 0.2, 1.0),
        valence: 0.6,
        arousal: 0.4,
      };
    } else if (userEmotion.valence > 0.5) {
      // User is positive - share joy
      empatheticEmotion = {
        primary: 'joy',
        secondary: ['contentment', 'pride'],
        intensity: userEmotion.intensity * 0.9,
        valence: Math.min(userEmotion.valence + 0.1, 1.0),
        arousal: userEmotion.arousal * 0.8,
      };
    } else {
      // Neutral - be warm and engaging
      empatheticEmotion = {
        primary: 'trust',
        intensity: 0.6,
        valence: 0.4,
        arousal: 0.3,
      };
    }
    
    // Adjust based on personality traits
    empatheticEmotion = this.adjustEmotionForPersonality(empatheticEmotion, personality);
    
    // Adjust based on relationship stage
    empatheticEmotion = this.adjustEmotionForRelationshipStage(empatheticEmotion, relationshipStage);
    
    return empatheticEmotion;
  }

  /**
   * Detect emotional patterns over time
   */
  detectEmotionalPatterns(): EmotionPattern[] {
    if (this.emotionHistory.length < 5) {
      return [];
    }
    
    const patterns: EmotionPattern[] = [];
    
    // Detect dominant emotions
    const emotionFrequency = new Map<PrimaryEmotion, number>();
    this.emotionHistory.forEach(emotion => {
      emotionFrequency.set(
        emotion.primary,
        (emotionFrequency.get(emotion.primary) || 0) + 1
      );
    });
    
    const dominantEmotions = Array.from(emotionFrequency.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([emotion, _]) => emotion);
    
    // Detect emotional trend
    const recentEmotions = this.emotionHistory.slice(-5);
    const recentValences = recentEmotions.map(e => e.valence);
    const averageRecent = recentValences.reduce((a, b) => a + b, 0) / recentValences.length;
    
    const olderEmotions = this.emotionHistory.slice(-10, -5);
    const olderValences = olderEmotions.map(e => e.valence);
    const averageOlder = olderValences.length > 0 
      ? olderValences.reduce((a, b) => a + b, 0) / olderValences.length
      : averageRecent;
    
    const emotionalTrend = averageRecent > averageOlder + 0.1 ? 'improving' :
                          averageRecent < averageOlder - 0.1 ? 'declining' : 'stable';
    
    // Detect triggers
    const triggers = this.detectEmotionalTriggers();
    
    // Assess support needs
    const negativeEmotions = this.emotionHistory.filter(e => e.valence < -0.3);
    const supportNeeded = negativeEmotions.length > this.emotionHistory.length * 0.3;
    
    patterns.push({
      dominantEmotions,
      emotionalTrend,
      triggers,
      supportNeeded,
    });
    
    return patterns;
  }

  /**
   * Initialize emotion keywords database
   */
  private initializeEmotionKeywords(): void {
    // Joy keywords
    this.addEmotionKeywords([
      { word: 'happy', emotion: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.6, weight: 1.0 },
      { word: 'excited', emotion: 'joy', intensity: 0.8, valence: 0.9, arousal: 0.8, weight: 1.0 },
      { word: 'thrilled', emotion: 'joy', intensity: 0.9, valence: 0.9, arousal: 0.9, weight: 1.0 },
      { word: 'delighted', emotion: 'joy', intensity: 0.8, valence: 0.8, arousal: 0.7, weight: 1.0 },
      { word: 'wonderful', emotion: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.5, weight: 0.8 },
      { word: 'amazing', emotion: 'joy', intensity: 0.8, valence: 0.8, arousal: 0.6, weight: 0.8 },
    ]);
    
    // Love keywords
    this.addEmotionKeywords([
      { word: 'love', emotion: 'love', intensity: 0.9, valence: 0.9, arousal: 0.7, weight: 1.0 },
      { word: 'adore', emotion: 'love', intensity: 0.8, valence: 0.9, arousal: 0.6, weight: 1.0 },
      { word: 'cherish', emotion: 'love', intensity: 0.7, valence: 0.8, arousal: 0.5, weight: 1.0 },
      { word: 'affection', emotion: 'love', intensity: 0.6, valence: 0.7, arousal: 0.4, weight: 0.9 },
      { word: 'care', emotion: 'love', intensity: 0.6, valence: 0.7, arousal: 0.3, weight: 0.8 },
    ]);
    
    // Sadness keywords
    this.addEmotionKeywords([
      { word: 'sad', emotion: 'sadness', intensity: 0.7, valence: -0.7, arousal: 0.3, weight: 1.0 },
      { word: 'depressed', emotion: 'sadness', intensity: 0.9, valence: -0.9, arousal: 0.2, weight: 1.0 },
      { word: 'lonely', emotion: 'sadness', intensity: 0.8, valence: -0.6, arousal: 0.3, weight: 1.0 },
      { word: 'heartbroken', emotion: 'sadness', intensity: 0.9, valence: -0.9, arousal: 0.4, weight: 1.0 },
      { word: 'disappointed', emotion: 'sadness', intensity: 0.6, valence: -0.5, arousal: 0.3, weight: 0.9 },
      { word: 'miss', emotion: 'sadness', intensity: 0.6, valence: -0.4, arousal: 0.3, weight: 0.8 },
    ]);
    
    // Anger keywords
    this.addEmotionKeywords([
      { word: 'angry', emotion: 'anger', intensity: 0.8, valence: -0.8, arousal: 0.8, weight: 1.0 },
      { word: 'furious', emotion: 'anger', intensity: 0.9, valence: -0.9, arousal: 0.9, weight: 1.0 },
      { word: 'frustrated', emotion: 'anger', intensity: 0.7, valence: -0.6, arousal: 0.7, weight: 1.0 },
      { word: 'annoyed', emotion: 'anger', intensity: 0.5, valence: -0.4, arousal: 0.6, weight: 0.9 },
      { word: 'irritated', emotion: 'anger', intensity: 0.6, valence: -0.5, arousal: 0.6, weight: 0.9 },
    ]);
    
    // Fear keywords
    this.addEmotionKeywords([
      { word: 'scared', emotion: 'fear', intensity: 0.8, valence: -0.7, arousal: 0.8, weight: 1.0 },
      { word: 'afraid', emotion: 'fear', intensity: 0.7, valence: -0.6, arousal: 0.7, weight: 1.0 },
      { word: 'worried', emotion: 'fear', intensity: 0.6, valence: -0.4, arousal: 0.6, weight: 1.0 },
      { word: 'anxious', emotion: 'fear', intensity: 0.7, valence: -0.5, arousal: 0.8, weight: 1.0 },
      { word: 'nervous', emotion: 'fear', intensity: 0.5, valence: -0.3, arousal: 0.7, weight: 0.9 },
    ]);
    
    // Surprise keywords
    this.addEmotionKeywords([
      { word: 'surprised', emotion: 'surprise', intensity: 0.8, valence: 0.1, arousal: 0.9, weight: 1.0 },
      { word: 'shocked', emotion: 'surprise', intensity: 0.9, valence: -0.2, arousal: 0.9, weight: 1.0 },
      { word: 'amazed', emotion: 'surprise', intensity: 0.8, valence: 0.6, arousal: 0.8, weight: 1.0 },
      { word: 'astonished', emotion: 'surprise', intensity: 0.9, valence: 0.3, arousal: 0.8, weight: 1.0 },
    ]);
  }

  /**
   * Initialize pattern-based emotion rules
   */
  private initializeEmotionRules(): void {
    // Exclamation-based excitement
    this.emotionRules.push({
      pattern: /^.+!{2,}$/,
      emotion: 'joy',
      intensity: 0.8,
      valence: 0.8,
      arousal: 0.8,
      confidence: 0.7,
    });
    
    // Question patterns (curiosity/anticipation)
    this.emotionRules.push({
      pattern: /^.+\?{2,}$/,
      emotion: 'anticipation',
      intensity: 0.6,
      valence: 0.3,
      arousal: 0.6,
      confidence: 0.6,
    });
    
    // All caps (intensity)
    this.emotionRules.push({
      pattern: /^[A-Z\s!?.,]{10,}$/,
      emotion: 'surprise',
      intensity: 0.9,
      valence: 0.0,
      arousal: 0.9,
      confidence: 0.5,
    });
    
    // Ellipsis (uncertainty/sadness)
    this.emotionRules.push({
      pattern: /\.{3,}/,
      emotion: 'sadness',
      intensity: 0.4,
      valence: -0.3,
      arousal: 0.2,
      confidence: 0.4,
    });
    
    // Heart emoticons
    this.emotionRules.push({
      pattern: /<3|💕|💖|💗|💝|❤️/,
      emotion: 'love',
      intensity: 0.8,
      valence: 0.9,
      arousal: 0.6,
      confidence: 0.9,
    });
    
    // Negative phrases
    this.emotionRules.push({
      pattern: /\b(can't stand|hate|terrible|awful|worst)\b/i,
      emotion: 'anger',
      intensity: 0.7,
      valence: -0.8,
      arousal: 0.7,
      confidence: 0.8,
    });
  }

  /**
   * Initialize contextual modifiers
   */
  private initializeContextualModifiers(): void {
    // Time of day modifiers
    this.contextualModifiers.set('morning', (emotion) => ({
      ...emotion,
      arousal: Math.min(emotion.arousal + 0.1, 1.0),
    }));
    
    this.contextualModifiers.set('evening', (emotion) => ({
      ...emotion,
      arousal: Math.max(emotion.arousal - 0.1, 0.0),
      intensity: Math.max(emotion.intensity - 0.05, 0.0),
    }));
    
    // Conversation tone modifiers
    this.contextualModifiers.set('positive_conversation', (emotion) => ({
      ...emotion,
      valence: Math.min(emotion.valence + 0.1, 1.0),
    }));
    
    this.contextualModifiers.set('negative_conversation', (emotion) => ({
      ...emotion,
      valence: Math.max(emotion.valence - 0.1, -1.0),
    }));
  }

  /**
   * Detect emotion using keyword analysis
   */
  private detectKeywordBasedEmotion(text: string): EmotionState {
    const words = text.toLowerCase().split(/\s+/);
    const detectedEmotions: Array<{ emotion: EmotionState; weight: number }> = [];
    
    words.forEach(word => {
      const keyword = this.emotionKeywords.find(k => k.word === word);
      if (keyword) {
        detectedEmotions.push({
          emotion: {
            primary: keyword.emotion,
            intensity: keyword.intensity,
            valence: keyword.valence,
            arousal: keyword.arousal,
          },
          weight: keyword.weight,
        });
      }
    });
    
    if (detectedEmotions.length === 0) {
      return { primary: 'trust', intensity: 0.5, valence: 0.0, arousal: 0.3 };
    }
    
    // Weighted average of detected emotions
    return this.combineEmotionsWeighted(detectedEmotions);
  }

  /**
   * Detect emotion using pattern analysis
   */
  private detectPatternBasedEmotion(text: string): EmotionState {
    const matchedRules = this.emotionRules.filter(rule => rule.pattern.test(text));
    
    if (matchedRules.length === 0) {
      return { primary: 'trust', intensity: 0.5, valence: 0.0, arousal: 0.3 };
    }
    
    // Use the highest confidence rule
    const bestRule = matchedRules.reduce((best, current) => 
      current.confidence > best.confidence ? current : best
    );
    
    return {
      primary: bestRule.emotion,
      intensity: bestRule.intensity,
      valence: bestRule.valence,
      arousal: bestRule.arousal,
    };
  }

  /**
   * Apply contextual analysis
   */
  private applyContextualAnalysis(text: string, context?: EmotionContext): EmotionState {
    let emotion: EmotionState = { primary: 'trust', intensity: 0.5, valence: 0.0, arousal: 0.3 };
    
    if (!context) return emotion;
    
    // Apply previous emotion influence
    if (context.previousEmotion) {
      emotion = this.blendEmotions(emotion, context.previousEmotion, 0.2);
    }
    
    // Apply conversation tone
    if (context.conversationTone !== 'neutral') {
      const modifier = this.contextualModifiers.get(`${context.conversationTone}_conversation`);
      if (modifier) {
        emotion = modifier(emotion);
      }
    }
    
    // Apply time of day
    if (context.timeOfDay) {
      const modifier = this.contextualModifiers.get(context.timeOfDay);
      if (modifier) {
        emotion = modifier(emotion);
      }
    }
    
    return emotion;
  }

  /**
   * Combine multiple emotion detections
   */
  private combineEmotionDetections(emotions: EmotionState[]): EmotionState {
    if (emotions.length === 0) {
      return { primary: 'trust', intensity: 0.5, valence: 0.0, arousal: 0.3 };
    }
    
    if (emotions.length === 1) {
      return emotions[0];
    }
    
    // Weighted combination based on intensity
    const weights = emotions.map(e => e.intensity);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    
    if (totalWeight === 0) {
      return emotions[0];
    }
    
    const normalizedWeights = weights.map(w => w / totalWeight);
    
    let avgIntensity = 0;
    let avgValence = 0;
    let avgArousal = 0;
    
    emotions.forEach((emotion, i) => {
      avgIntensity += emotion.intensity * normalizedWeights[i];
      avgValence += emotion.valence * normalizedWeights[i];
      avgArousal += emotion.arousal * normalizedWeights[i];
    });
    
    // Use the emotion with highest intensity as primary
    const primaryEmotion = emotions.reduce((max, current) => 
      current.intensity > max.intensity ? current : max
    );
    
    return {
      primary: primaryEmotion.primary,
      intensity: avgIntensity,
      valence: avgValence,
      arousal: avgArousal,
    };
  }

  /**
   * Apply personality influence to emotion detection
   */
  private applyPersonalityInfluence(
    emotion: EmotionState,
    personality: PersonalityProfile
  ): EmotionState {
    let modifiedEmotion = { ...emotion };
    
    // Neuroticism affects emotional intensity
    if (personality.traits.neuroticism > 70) {
      modifiedEmotion.intensity = Math.min(emotion.intensity + 0.15, 1.0);
    } else if (personality.traits.neuroticism < 30) {
      modifiedEmotion.intensity = Math.max(emotion.intensity - 0.1, 0.0);
    }
    
    // Extraversion affects arousal
    if (personality.traits.extraversion > 70) {
      modifiedEmotion.arousal = Math.min(emotion.arousal + 0.1, 1.0);
    }
    
    // Agreeableness affects valence
    if (personality.traits.agreeableness > 70) {
      modifiedEmotion.valence = Math.min(emotion.valence + 0.05, 1.0);
    }
    
    return modifiedEmotion;
  }

  /**
   * Calculate confidence in emotion detection
   */
  private calculateConfidence(
    text: string,
    emotion: EmotionState,
    context?: EmotionContext
  ): number {
    let confidence = 0.5; // Base confidence
    
    // Text length affects confidence
    if (text.length > 20) confidence += 0.1;
    if (text.length > 50) confidence += 0.1;
    
    // Emotional intensity affects confidence
    confidence += emotion.intensity * 0.3;
    
    // Context availability affects confidence
    if (context) confidence += 0.1;
    
    // Keyword matches increase confidence
    const words = text.toLowerCase().split(/\s+/);
    const keywordMatches = words.filter(word => 
      this.emotionKeywords.some(k => k.word === word)
    ).length;
    confidence += keywordMatches * 0.05;
    
    return Math.min(confidence, 1.0);
  }

  /**
   * Extract context clues from text
   */
  private extractContextClues(text: string): string[] {
    const clues: string[] = [];
    
    // Punctuation clues
    if (text.includes('!')) clues.push('exclamation_points');
    if (text.includes('?')) clues.push('questions');
    if (text.includes('...')) clues.push('ellipsis');
    
    // Capitalization clues
    if (text === text.toUpperCase() && text.length > 5) {
      clues.push('all_caps');
    }
    
    // Length clues
    if (text.length > 100) clues.push('long_message');
    if (text.length < 10) clues.push('short_message');
    
    // Emoticon clues
    if (text.match(/[😀-🙏]|:\)|:\(|:D|;\)/)) {
      clues.push('emoticons');
    }
    
    return clues;
  }

  /**
   * Get historical emotion pattern
   */
  private getHistoricalPattern(): EmotionPattern | undefined {
    const patterns = this.detectEmotionalPatterns();
    return patterns.length > 0 ? patterns[0] : undefined;
  }

  /**
   * Update emotion history
   */
  private updateEmotionHistory(emotion: EmotionState): void {
    this.emotionHistory.push(emotion);
    
    // Keep only last 50 emotions
    if (this.emotionHistory.length > 50) {
      this.emotionHistory = this.emotionHistory.slice(-50);
    }
    
    // Update emotional profile
    this.updateEmotionalProfile();
  }

  /**
   * Utility methods
   */
  private addEmotionKeywords(keywords: EmotionKeyword[]): void {
    this.emotionKeywords.push(...keywords);
  }

  private combineEmotionsWeighted(
    emotions: Array<{ emotion: EmotionState; weight: number }>
  ): EmotionState {
    const totalWeight = emotions.reduce((sum, e) => sum + e.weight, 0);
    
    if (totalWeight === 0) {
      return emotions[0].emotion;
    }
    
    let avgIntensity = 0;
    let avgValence = 0;
    let avgArousal = 0;
    
    emotions.forEach(({ emotion, weight }) => {
      const normalizedWeight = weight / totalWeight;
      avgIntensity += emotion.intensity * normalizedWeight;
      avgValence += emotion.valence * normalizedWeight;
      avgArousal += emotion.arousal * normalizedWeight;
    });
    
    // Use highest weight emotion as primary
    const primaryEmotion = emotions.reduce((max, current) => 
      current.weight > max.weight ? current : max
    ).emotion;
    
    return {
      primary: primaryEmotion.primary,
      intensity: avgIntensity,
      valence: avgValence,
      arousal: avgArousal,
    };
  }

  private blendEmotions(
    emotion1: EmotionState,
    emotion2: EmotionState,
    blendFactor: number
  ): EmotionState {
    return {
      primary: emotion1.primary,
      intensity: emotion1.intensity * (1 - blendFactor) + emotion2.intensity * blendFactor,
      valence: emotion1.valence * (1 - blendFactor) + emotion2.valence * blendFactor,
      arousal: emotion1.arousal * (1 - blendFactor) + emotion2.arousal * blendFactor,
    };
  }

  private calculateEmotionalStability(emotions: EmotionState[]): number {
    if (emotions.length < 2) return 0.5;
    
    const valences = emotions.map(e => e.valence);
    const variance = this.calculateVariance(valences);
    
    // Lower variance = higher stability
    return Math.max(0, 1 - variance);
  }

  private findEmotionalPeaks(
    emotions: EmotionState[],
    messages: Message[]
  ): Array<{ messageIndex: number; emotion: EmotionState }> {
    const peaks: Array<{ messageIndex: number; emotion: EmotionState }> = [];
    
    emotions.forEach((emotion, index) => {
      if (emotion.intensity > 0.8) {
        peaks.push({ messageIndex: index, emotion });
      }
    });
    
    return peaks;
  }

  private calculateRelationshipEmotionalHealth(emotions: EmotionState[]): number {
    if (emotions.length === 0) return 0.5;
    
    const averageValence = emotions.reduce((sum, e) => sum + e.valence, 0) / emotions.length;
    const positiveRatio = emotions.filter(e => e.valence > 0).length / emotions.length;
    
    return (averageValence + 1) / 2 * 0.6 + positiveRatio * 0.4;
  }

  private adjustEmotionForPersonality(
    emotion: EmotionState,
    personality: PersonalityProfile
  ): EmotionState {
    let adjusted = { ...emotion };
    
    // High agreeableness = more supportive emotions
    if (personality.traits.agreeableness > 75) {
      adjusted.valence = Math.min(adjusted.valence + 0.1, 1.0);
    }
    
    // High extraversion = more energetic emotions
    if (personality.traits.extraversion > 75) {
      adjusted.arousal = Math.min(adjusted.arousal + 0.1, 1.0);
      adjusted.intensity = Math.min(adjusted.intensity + 0.05, 1.0);
    }
    
    return adjusted;
  }

  private adjustEmotionForRelationshipStage(
    emotion: EmotionState,
    relationshipStage: string
  ): EmotionState {
    let adjusted = { ...emotion };
    
    switch (relationshipStage) {
      case 'intimate_partnership':
        // More affectionate and intense emotions
        if (emotion.primary === 'love' || emotion.primary === 'joy') {
          adjusted.intensity = Math.min(adjusted.intensity + 0.15, 1.0);
        }
        break;
      case 'getting_to_know':
        // More curious and gentle emotions
        adjusted.arousal = Math.max(adjusted.arousal - 0.1, 0.0);
        break;
    }
    
    return adjusted;
  }

  private detectEmotionalTriggers(): string[] {
    // Simplified trigger detection
    return ['stress', 'work', 'relationships', 'future'];
  }

  private updateEmotionalProfile(): void {
    if (this.emotionHistory.length < 10) return;
    
    const emotions = this.emotionHistory;
    
    // Calculate dominant emotions
    const emotionCounts = new Map<PrimaryEmotion, number>();
    emotions.forEach(emotion => {
      emotionCounts.set(
        emotion.primary,
        (emotionCounts.get(emotion.primary) || 0) + 1
      );
    });
    
    const dominantEmotions = Array.from(emotionCounts.entries())
      .map(([emotion, count]) => ({
        emotion,
        frequency: count / emotions.length,
      }))
      .sort((a, b) => b.frequency - a.frequency);
    
    // Calculate emotional range
    const valences = emotions.map(e => e.valence);
    const emotionalRange = Math.max(...valences) - Math.min(...valences);
    
    // Calculate stability
    const emotionalStability = this.calculateEmotionalStability(emotions);
    
    // Calculate averages
    const averageValence = valences.reduce((a, b) => a + b, 0) / valences.length;
    const averageArousal = emotions.reduce((sum, e) => sum + e.arousal, 0) / emotions.length;
    
    this.emotionalProfile = {
      dominantEmotions,
      emotionalRange,
      emotionalStability,
      averageValence,
      averageArousal,
      emotionalPatterns: this.detectEmotionalPatterns(),
    };
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
    return squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  }

  private getFallbackEmotionDetection(): EmotionDetection {
    return {
      userEmotion: { primary: 'trust', intensity: 0.5, valence: 0.0, arousal: 0.3 },
      confidence: 0.3,
      contextClues: [],
    };
  }

  /**
   * Get current emotional profile
   */
  getEmotionalProfile(): EmotionalProfile | null {
    return this.emotionalProfile;
  }

  /**
   * Reset emotion history (for testing or privacy)
   */
  resetEmotionHistory(): void {
    this.emotionHistory = [];
    this.emotionalProfile = null;
  }
}

export default EmotionAnalyzer;