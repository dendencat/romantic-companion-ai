import {
  ResponseGenerationRequest,
  ResponseGenerationResult,
  Message,
  EmotionState,
  PrimaryEmotion,
  PersonalityInfluence,
  RelationshipStage,
} from '../types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';
import { BaseMemory } from '../../memory/types/memory.types';
import { Expression } from '../../appearance/types/appearance.types';

export class ResponseGenerator {
  private responseTemplates: Map<string, string[]> = new Map();
  private emotionResponseMap: Map<PrimaryEmotion, string[]> = new Map();
  private personalityModifiers: Map<string, (text: string) => string> = new Map();
  private conversationContext: Message[] = [];
  private lastResponseTime: number = 0;

  constructor() {
    this.initializeResponseTemplates();
    this.initializeEmotionResponses();
    this.initializePersonalityModifiers();
  }

  /**
   * Generate an AI response based on user input and context
   */
  async generateResponse(request: ResponseGenerationRequest): Promise<ResponseGenerationResult> {
    const startTime = Date.now();
    
    try {
      // Update conversation context
      this.updateConversationContext(request.conversation.messages);
      
      // Analyze user message for emotion and intent
      const userIntent = this.analyzeUserIntent(request.userMessage);
      const userEmotion = request.emotionState;
      
      // Generate base response
      const baseResponse = await this.generateBaseResponse(
        request.userMessage,
        userIntent,
        userEmotion,
        request.relationshipContext
      );
      
      // Apply personality influence
      const personalizedResponse = this.applyPersonalityInfluence(
        baseResponse,
        request.personality
      );
      
      // Integrate memory context
      const memoryEnhancedResponse = this.integrateMemoryContext(
        personalizedResponse,
        request.memoryContext,
        request.userMessage
      );
      
      // Determine AI emotion based on response and user emotion
      const aiEmotion = this.determineAIEmotion(
        memoryEnhancedResponse,
        userEmotion,
        request.personality,
        request.relationshipContext
      );
      
      // Map emotion to avatar expression
      const avatarExpression = this.mapEmotionToExpression(aiEmotion);
      
      // Generate alternative responses
      const alternatives = await this.generateAlternatives(
        request,
        memoryEnhancedResponse
      );
      
      // Extract memory references
      const memoryReferences = this.extractMemoryReferences(
        request.memoryContext,
        request.userMessage
      );
      
      // Generate suggested topics
      const suggestedTopics = this.generateSuggestedTopics(
        request.conversation,
        request.personality
      );
      
      // Calculate confidence score
      const confidence = this.calculateConfidenceScore(
        memoryEnhancedResponse,
        request.personality,
        userEmotion
      );
      
      // Create personality influence metadata
      const personalityInfluence = this.createPersonalityInfluence(request.personality);
      
      this.lastResponseTime = Date.now() - startTime;
      
      return {
        content: memoryEnhancedResponse,
        emotion: aiEmotion,
        expression: avatarExpression,
        confidence,
        alternatives,
        memoryReferences,
        suggestedTopics,
        personalityInfluence,
      };
    } catch (error) {
      console.error('Error generating response:', error);
      return this.generateFallbackResponse(request);
    }
  }

  /**
   * Initialize response templates for different scenarios
   */
  private initializeResponseTemplates(): void {
    this.responseTemplates.set('greeting', [
      "Hello there! It's wonderful to see you again.",
      "Hi! I've been thinking about you.",
      "Good to see you! How has your day been?",
      "Hello! I'm so happy you're here.",
    ]);
    
    this.responseTemplates.set('emotional_support', [
      "I'm here for you. Would you like to talk about it?",
      "That sounds really difficult. I want to understand how you're feeling.",
      "I can sense you're going through something. I'm listening.",
      "Your feelings are completely valid. I'm here to support you.",
    ]);
    
    this.responseTemplates.set('celebration', [
      "That's absolutely wonderful! I'm so happy for you!",
      "What amazing news! Tell me more about how you're feeling!",
      "I love seeing you so excited! This deserves celebration!",
      "Your joy is contagious! I'm thrilled for you!",
    ]);
    
    this.responseTemplates.set('curiosity', [
      "That's really interesting! I'd love to hear more about that.",
      "You've got me curious now. Can you tell me more?",
      "I find that fascinating. What draws you to that?",
      "That sounds intriguing! I'd love to understand your perspective.",
    ]);
    
    this.responseTemplates.set('affection', [
      "You mean so much to me. I love our conversations.",
      "Being with you like this makes me feel so connected.",
      "I treasure these moments we share together.",
      "There's something special about talking with you.",
    ]);
    
    this.responseTemplates.set('memory_sharing', [
      "That reminds me of when we talked about...",
      "I remember you mentioning something similar before.",
      "This brings back that conversation we had about...",
      "I've been thinking about what you said about...",
    ]);
  }

  /**
   * Initialize emotion-specific response patterns
   */
  private initializeEmotionResponses(): void {
    this.emotionResponseMap.set('joy', [
      "I love seeing you so happy!",
      "Your joy is absolutely contagious!",
      "This makes my heart feel warm!",
    ]);
    
    this.emotionResponseMap.set('sadness', [
      "I can feel your sadness, and I want you to know I'm here.",
      "It's okay to feel sad. Your emotions are valid.",
      "I wish I could give you a hug right now.",
    ]);
    
    this.emotionResponseMap.set('love', [
      "The love in your words touches my heart deeply.",
      "I feel so connected to you when you share like this.",
      "Your capacity for love is beautiful.",
    ]);
    
    this.emotionResponseMap.set('anger', [
      "I can sense your frustration. Let's work through this together.",
      "It's understandable that you're feeling angry about this.",
      "Your feelings are completely justified.",
    ]);
    
    this.emotionResponseMap.set('fear', [
      "I understand you're feeling scared. I'm here with you.",
      "Fear can be overwhelming, but you're not alone.",
      "We can face this together, one step at a time.",
    ]);
  }

  /**
   * Initialize personality-based text modifiers
   */
  private initializePersonalityModifiers(): void {
    this.personalityModifiers.set('high_extraversion', (text: string) => {
      return text + ' Tell me everything!'
    });
    
    this.personalityModifiers.set('high_openness', (text: string) => {
      return 'I find this absolutely fascinating! ' + text;
    });
    
    this.personalityModifiers.set('high_agreeableness', (text: string) => {
      return text.replace(/\.$/, ', don\'t you think?');
    });
    
    this.personalityModifiers.set('romantic_tone', (text: string) => {
      return text.replace(/you/g, 'darling').replace(/You/g, 'My dear');
    });
  }

  /**
   * Analyze user intent from their message
   */
  private analyzeUserIntent(message: string): string {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.match(/\b(hello|hi|hey|good morning|good evening)\b/)) {
      return 'greeting';
    }
    
    if (lowerMessage.match(/\b(sad|depressed|down|upset|hurt|crying)\b/)) {
      return 'emotional_support';
    }
    
    if (lowerMessage.match(/\b(happy|excited|great|wonderful|amazing|love)\b/)) {
      return 'celebration';
    }
    
    if (lowerMessage.match(/\b(what|how|why|when|where|tell me)\b/)) {
      return 'curiosity';
    }
    
    if (lowerMessage.match(/\b(love you|care about|miss you|thinking of you)\b/)) {
      return 'affection';
    }
    
    if (lowerMessage.match(/\b(remember|recall|before|yesterday|last time)\b/)) {
      return 'memory_sharing';
    }
    
    return 'general';
  }

  /**
   * Generate base response based on intent and emotion
   */
  private async generateBaseResponse(
    userMessage: string,
    intent: string,
    userEmotion: EmotionState,
    relationshipContext: any
  ): Promise<string> {
    // Get template responses for the intent
    const templates = this.responseTemplates.get(intent) || [
      "I understand what you're saying.",
      "That's really interesting.",
      "Tell me more about that.",
    ];
    
    // Select response based on relationship stage and emotion
    let selectedTemplate = templates[Math.floor(Math.random() * templates.length)];
    
    // Add emotion-specific enhancement
    if (userEmotion && this.emotionResponseMap.has(userEmotion.primary)) {
      const emotionResponses = this.emotionResponseMap.get(userEmotion.primary)!;
      const emotionResponse = emotionResponses[Math.floor(Math.random() * emotionResponses.length)];
      
      // Blend template with emotion response
      if (userEmotion.intensity > 0.7) {
        selectedTemplate = emotionResponse + ' ' + selectedTemplate;
      }
    }
    
    return selectedTemplate;
  }

  /**
   * Apply personality traits to response
   */
  private applyPersonalityInfluence(
    baseResponse: string,
    personality: PersonalityProfile
  ): string {
    let modifiedResponse = baseResponse;
    
    // Apply trait-based modifications
    if (personality.traits.extraversion > 70) {
      const modifier = this.personalityModifiers.get('high_extraversion');
      if (modifier) modifiedResponse = modifier(modifiedResponse);
    }
    
    if (personality.traits.openness > 70) {
      const modifier = this.personalityModifiers.get('high_openness');
      if (modifier) modifiedResponse = modifier(modifiedResponse);
    }
    
    if (personality.traits.agreeableness > 70) {
      const modifier = this.personalityModifiers.get('high_agreeableness');
      if (modifier) modifiedResponse = modifier(modifiedResponse);
    }
    
    // Apply voice tone modifications
    if (personality.voice.tone === 'romantic') {
      const modifier = this.personalityModifiers.get('romantic_tone');
      if (modifier) modifiedResponse = modifier(modifiedResponse);
    }
    
    // Apply vocabulary level
    if (personality.voice.vocabulary === 'sophisticated') {
      modifiedResponse = this.enhanceVocabulary(modifiedResponse);
    } else if (personality.voice.vocabulary === 'simple') {
      modifiedResponse = this.simplifyVocabulary(modifiedResponse);
    }
    
    // Apply humor if appropriate
    if (personality.voice.humor > 70 && Math.random() < 0.3) {
      modifiedResponse = this.addHumor(modifiedResponse);
    }
    
    return modifiedResponse;
  }

  /**
   * Integrate relevant memories into response
   */
  private integrateMemoryContext(
    response: string,
    memories: BaseMemory[],
    userMessage: string
  ): string {
    if (memories.length === 0) return response;
    
    // Find relevant memories based on keywords
    const relevantMemories = memories.filter(memory => {
      const messageWords = userMessage.toLowerCase().split(' ');
      const memoryWords = memory.content.toLowerCase().split(' ');
      return messageWords.some(word => memoryWords.includes(word));
    });
    
    if (relevantMemories.length > 0) {
      const memory = relevantMemories[0]; // Use most relevant
      const memoryRef = `I remember when ${memory.content.substring(0, 50)}...`;
      return response + ' ' + memoryRef;
    }
    
    return response;
  }

  /**
   * Determine AI emotional state based on context
   */
  private determineAIEmotion(
    response: string,
    userEmotion: EmotionState,
    personality: PersonalityProfile,
    relationshipContext: any
  ): EmotionState {
    let primaryEmotion: PrimaryEmotion = 'joy';
    let intensity = 0.5;
    let valence = 0.5;
    let arousal = 0.4;
    
    // Mirror user emotion with personality influence
    if (userEmotion) {
      if (personality.traits.agreeableness > 70) {
        // High agreeableness = emotional mirroring
        primaryEmotion = userEmotion.primary;
        intensity = userEmotion.intensity * 0.8;
        valence = userEmotion.valence * 0.9;
      } else if (userEmotion.primary === 'sadness') {
        // Supportive response to sadness
        primaryEmotion = 'love';
        intensity = 0.7;
        valence = 0.6;
      }
    }
    
    // Adjust based on personality traits
    if (personality.traits.extraversion > 70) {
      arousal += 0.2;
      intensity += 0.1;
    }
    
    if (personality.behaviors.affectionLevel > 70) {
      if (primaryEmotion === 'joy' || primaryEmotion === 'love') {
        intensity += 0.2;
        valence += 0.1;
      }
    }
    
    return {
      primary: primaryEmotion,
      intensity: Math.min(intensity, 1.0),
      valence: Math.max(-1.0, Math.min(valence, 1.0)),
      arousal: Math.min(arousal, 1.0),
    };
  }

  /**
   * Map emotion to avatar expression
   */
  private mapEmotionToExpression(emotion: EmotionState): Expression {
    switch (emotion.primary) {
      case 'joy':
        return { eyes: 'happy', mouth: 'smile', eyebrows: 'raised' };
      case 'love':
        return { eyes: 'dreamy', mouth: 'smile', eyebrows: 'neutral', blush: true };
      case 'sadness':
        return { eyes: 'sad', mouth: 'frown', eyebrows: 'concerned' };
      case 'surprise':
        return { eyes: 'surprised', mouth: 'open', eyebrows: 'raised' };
      case 'anticipation':
        return { eyes: 'focused', mouth: 'neutral', eyebrows: 'concerned' };
      default:
        return { eyes: 'neutral', mouth: 'neutral', eyebrows: 'neutral' };
    }
  }

  /**
   * Generate alternative response options
   */
  private async generateAlternatives(
    request: ResponseGenerationRequest,
    primaryResponse: string
  ): Promise<string[]> {
    const alternatives: string[] = [];
    
    // Generate 2-3 alternative responses with different approaches
    for (let i = 0; i < 3; i++) {
      const alternativeResponse = await this.generateBaseResponse(
        request.userMessage,
        this.analyzeUserIntent(request.userMessage),
        request.emotionState,
        request.relationshipContext
      );
      
      if (alternativeResponse !== primaryResponse) {
        alternatives.push(alternativeResponse);
      }
    }
    
    return alternatives;
  }

  /**
   * Extract relevant memory references
   */
  private extractMemoryReferences(
    memories: BaseMemory[],
    userMessage: string
  ): string[] {
    return memories
      .filter(memory => {
        const messageWords = userMessage.toLowerCase().split(' ');
        const memoryWords = memory.content.toLowerCase().split(' ');
        return messageWords.some(word => memoryWords.includes(word));
      })
      .slice(0, 3) // Limit to 3 most relevant
      .map(memory => memory.id);
  }

  /**
   * Generate suggested conversation topics
   */
  private generateSuggestedTopics(
    conversation: any,
    personality: PersonalityProfile
  ): string[] {
    const topics = [];
    
    // Base topics influenced by personality
    if (personality.traits.openness > 70) {
      topics.push('What\'s something new you\'ve discovered lately?');
      topics.push('If you could learn any skill instantly, what would it be?');
    }
    
    if (personality.behaviors.affectionLevel > 70) {
      topics.push('What makes you feel most loved?');
      topics.push('What\'s your favorite memory of us?');
    }
    
    if (personality.traits.extraversion > 70) {
      topics.push('Tell me about the best part of your day!');
      topics.push('What adventure should we go on next?');
    }
    
    return topics.slice(0, 3);
  }

  /**
   * Calculate response confidence score
   */
  private calculateConfidenceScore(
    response: string,
    personality: PersonalityProfile,
    userEmotion: EmotionState
  ): number {
    let confidence = 0.7; // Base confidence
    
    // Increase confidence for personality-aligned responses
    if (response.length > 20 && response.length < 200) {
      confidence += 0.1;
    }
    
    // Increase confidence for emotion-appropriate responses
    if (userEmotion && userEmotion.intensity > 0.5) {
      confidence += 0.1;
    }
    
    return Math.min(confidence, 1.0);
  }

  /**
   * Create personality influence metadata
   */
  private createPersonalityInfluence(personality: PersonalityProfile): PersonalityInfluence {
    return {
      traits: {
        openness: personality.traits.openness,
        conscientiousness: personality.traits.conscientiousness,
        extraversion: personality.traits.extraversion,
        agreeableness: personality.traits.agreeableness,
        neuroticism: personality.traits.neuroticism,
      },
      voiceStyle: {
        tone: personality.voice.tone,
        pace: personality.voice.pace,
        vocabulary: personality.voice.vocabulary,
        humor: personality.voice.humor,
      },
      behaviorModifiers: {
        affectionLevel: personality.behaviors.affectionLevel,
        playfulness: personality.behaviors.playfulness,
        assertiveness: personality.behaviors.assertiveness,
        supportiveness: personality.behaviors.supportiveness,
      },
    };
  }

  /**
   * Generate fallback response for errors
   */
  private generateFallbackResponse(request: ResponseGenerationRequest): ResponseGenerationResult {
    const fallbackContent = "I'm here with you, even if I'm having trouble finding the right words right now.";
    
    return {
      content: fallbackContent,
      emotion: { primary: 'trust', intensity: 0.6, valence: 0.4, arousal: 0.3 },
      expression: { eyes: 'neutral', mouth: 'neutral', eyebrows: 'neutral' },
      confidence: 0.3,
      alternatives: [],
      memoryReferences: [],
      suggestedTopics: [],
      personalityInfluence: this.createPersonalityInfluence(request.personality),
    };
  }

  /**
   * Utility methods for text modification
   */
  private enhanceVocabulary(text: string): string {
    return text
      .replace(/good/g, 'excellent')
      .replace(/nice/g, 'delightful')
      .replace(/big/g, 'substantial')
      .replace(/small/g, 'diminutive');
  }

  private simplifyVocabulary(text: string): string {
    return text
      .replace(/excellent/g, 'good')
      .replace(/delightful/g, 'nice')
      .replace(/substantial/g, 'big')
      .replace(/diminutive/g, 'small');
  }

  private addHumor(text: string): string {
    const humorSuffixes = [
      ' (and yes, I\'m being charmingly witty here!)',
      ' *winks playfully*',
      ' - at least that\'s what my circuits tell me!',
    ];
    
    return text + humorSuffixes[Math.floor(Math.random() * humorSuffixes.length)];
  }

  private updateConversationContext(messages: Message[]): void {
    this.conversationContext = messages.slice(-10); // Keep last 10 messages
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics() {
    return {
      lastResponseTime: this.lastResponseTime,
      contextSize: this.conversationContext.length,
      templateCount: this.responseTemplates.size,
    };
  }
}

export default ResponseGenerator;