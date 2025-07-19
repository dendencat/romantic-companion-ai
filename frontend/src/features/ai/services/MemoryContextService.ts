import {
  BaseMemory,
  MemoryType,
  ImportanceLevel,
  EpisodicMemory,
  SemanticMemory,
  WorkingMemory,
  MemorySearchResult,
} from '../../memory/types/memory.types';
import {
  Message,
  EmotionState,
  RelationshipStage,
  ConversationContext,
} from '../types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';

interface MemoryRelevanceScore {
  memoryId: string;
  relevanceScore: number;
  relevanceFactors: string[];
  contextualWeight: number;
}

interface ConversationMemoryContext {
  relevantMemories: MemorySearchResult[];
  memoryReferences: string[];
  contextualInsights: string[];
  suggestedRecalls: BaseMemory[];
  newMemoryOpportunities: Partial<BaseMemory>[];
}

interface MemoryPattern {
  topic: string;
  frequency: number;
  emotionalAssociation: EmotionState;
  timePattern: 'recent' | 'recurring' | 'milestone';
  relationshipSignificance: number;
}

export class MemoryContextService {
  private memoryCache: Map<string, BaseMemory> = new Map();
  private conversationHistory: Message[] = [];
  private memoryPatterns: MemoryPattern[] = [];
  private lastMemoryUpdate: number = 0;
  private relevanceThreshold: number = 0.3;
  
  constructor(private getAllMemories: () => Promise<BaseMemory[]>) {
    this.initializeMemoryPatterns();
  }

  /**
   * Get relevant memory context for current conversation
   */
  async getConversationMemoryContext(
    userMessage: string,
    conversationHistory: Message[],
    personality: PersonalityProfile,
    currentEmotion?: EmotionState
  ): Promise<ConversationMemoryContext> {
    try {
      // Update conversation history
      this.conversationHistory = conversationHistory;
      
      // Refresh memory cache if needed
      await this.refreshMemoryCache();
      
      // Find relevant memories using multiple strategies
      const relevantMemories = await this.findRelevantMemories(
        userMessage,
        conversationHistory,
        currentEmotion
      );
      
      // Extract memory references from conversation
      const memoryReferences = this.extractMemoryReferences(conversationHistory);
      
      // Generate contextual insights
      const contextualInsights = this.generateContextualInsights(
        relevantMemories,
        userMessage,
        personality
      );
      
      // Suggest memories for recall
      const suggestedRecalls = this.suggestMemoriesToRecall(
        relevantMemories,
        personality,
        currentEmotion
      );
      
      // Identify opportunities to create new memories
      const newMemoryOpportunities = this.identifyNewMemoryOpportunities(
        userMessage,
        conversationHistory,
        currentEmotion
      );
      
      return {
        relevantMemories,
        memoryReferences,
        contextualInsights,
        suggestedRecalls,
        newMemoryOpportunities,
      };
    } catch (error) {
      console.error('Error getting memory context:', error);
      return this.getEmptyMemoryContext();
    }
  }

  /**
   * Create new memory from conversation
   */
  async createMemoryFromConversation(
    userMessage: string,
    aiResponse: string,
    emotion: EmotionState,
    personality: PersonalityProfile,
    relationshipStage: RelationshipStage
  ): Promise<BaseMemory | null> {
    try {
      // Determine memory type based on content and context
      const memoryType = this.determineMemoryType(userMessage, aiResponse, emotion);
      
      // Calculate importance based on multiple factors
      const importance = this.calculateMemoryImportance(
        userMessage,
        aiResponse,
        emotion,
        relationshipStage
      );
      
      // Only create memory if it meets importance threshold
      if (importance === 'low' && Math.random() > 0.3) {
        return null;
      }
      
      const newMemory: BaseMemory = {
        id: `memory-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: memoryType,
        content: this.formatMemoryContent(userMessage, aiResponse, memoryType),
        timestamp: new Date().toISOString(),
        importance,
        emotionalContext: {
          primaryEmotion: emotion.primary,
          intensity: emotion.intensity,
          valence: emotion.valence,
          arousal: emotion.arousal,
        },
        tags: this.generateMemoryTags(userMessage, aiResponse, emotion),
        searchableText: `${userMessage} ${aiResponse}`.toLowerCase(),
        accessCount: 0,
        lastAccessed: new Date().toISOString(),
      };
      
      // Add type-specific fields
      if (memoryType === 'episodic') {
        (newMemory as EpisodicMemory).participants = ['user', 'ai'];
        (newMemory as EpisodicMemory).location = 'conversation';
        (newMemory as EpisodicMemory).duration = 'brief';
        (newMemory as EpisodicMemory).sensoryDetails = {
          visual: 'text conversation',
          emotional: emotion.primary,
        };
      } else if (memoryType === 'semantic') {
        (newMemory as SemanticMemory).category = this.categorizeSemanticMemory(userMessage);
        (newMemory as SemanticMemory).relatedConcepts = this.extractConcepts(userMessage, aiResponse);
        (newMemory as SemanticMemory).confidenceScore = this.calculateSemanticConfidence(userMessage);
      }
      
      // Update memory cache
      this.memoryCache.set(newMemory.id, newMemory);
      
      return newMemory;
    } catch (error) {
      console.error('Error creating memory from conversation:', error);
      return null;
    }
  }

  /**
   * Find memories related to current conversation context
   */
  async findRelevantMemories(
    userMessage: string,
    conversationHistory: Message[],
    currentEmotion?: EmotionState
  ): Promise<MemorySearchResult[]> {
    const allMemories = Array.from(this.memoryCache.values());
    
    // Calculate relevance scores for all memories
    const relevanceScores = allMemories.map(memory => 
      this.calculateMemoryRelevance(memory, userMessage, conversationHistory, currentEmotion)
    ).filter(score => score.relevanceScore >= this.relevanceThreshold);
    
    // Sort by relevance and return top matches
    relevanceScores.sort((a, b) => b.relevanceScore - a.relevanceScore);
    
    return relevanceScores.slice(0, 10).map(score => {
      const memory = this.memoryCache.get(score.memoryId)!;
      return {
        memory,
        relevanceScore: score.relevanceScore,
        matchType: this.determineMatchType(score.relevanceFactors),
        contextSnippet: this.generateContextSnippet(memory, userMessage),
      };
    });
  }

  /**
   * Calculate relevance score for a memory
   */
  private calculateMemoryRelevance(
    memory: BaseMemory,
    userMessage: string,
    conversationHistory: Message[],
    currentEmotion?: EmotionState
  ): MemoryRelevanceScore {
    let relevanceScore = 0;
    const relevanceFactors: string[] = [];
    
    // Text similarity (keyword matching)
    const textSimilarity = this.calculateTextSimilarity(memory.searchableText, userMessage.toLowerCase());
    relevanceScore += textSimilarity * 0.4;
    if (textSimilarity > 0.3) relevanceFactors.push('text_similarity');
    
    // Emotional context similarity
    if (currentEmotion && memory.emotionalContext) {
      const emotionalSimilarity = this.calculateEmotionalSimilarity(
        memory.emotionalContext,
        currentEmotion
      );
      relevanceScore += emotionalSimilarity * 0.2;
      if (emotionalSimilarity > 0.5) relevanceFactors.push('emotional_similarity');
    }
    
    // Temporal relevance (recent memories more relevant)
    const temporalRelevance = this.calculateTemporalRelevance(memory.timestamp);
    relevanceScore += temporalRelevance * 0.15;
    if (temporalRelevance > 0.7) relevanceFactors.push('temporal_relevance');
    
    // Importance weight
    const importanceWeight = this.getImportanceWeight(memory.importance);
    relevanceScore += importanceWeight * 0.15;
    if (importanceWeight > 0.6) relevanceFactors.push('high_importance');
    
    // Access frequency (frequently accessed memories more relevant)
    const accessWeight = Math.min(memory.accessCount / 10, 1) * 0.1;
    relevanceScore += accessWeight;
    if (accessWeight > 0.05) relevanceFactors.push('frequently_accessed');
    
    return {
      memoryId: memory.id,
      relevanceScore,
      relevanceFactors,
      contextualWeight: this.calculateContextualWeight(memory, conversationHistory),
    };
  }

  /**
   * Generate contextual insights from relevant memories
   */
  private generateContextualInsights(
    relevantMemories: MemorySearchResult[],
    userMessage: string,
    personality: PersonalityProfile
  ): string[] {
    const insights: string[] = [];
    
    if (relevantMemories.length === 0) return insights;
    
    // Pattern-based insights
    const emotionalPatterns = this.detectEmotionalPatterns(relevantMemories);
    if (emotionalPatterns.length > 0) {
      insights.push(`I notice patterns in how you feel about ${emotionalPatterns[0]}`);
    }
    
    // Relationship progression insights
    const progressionInsight = this.detectRelationshipProgression(relevantMemories);
    if (progressionInsight) {
      insights.push(progressionInsight);
    }
    
    // Topic continuity insights
    const topicContinuity = this.detectTopicContinuity(relevantMemories, userMessage);
    if (topicContinuity) {
      insights.push(topicContinuity);
    }
    
    return insights;
  }

  /**
   * Suggest memories that should be recalled in response
   */
  private suggestMemoriesToRecall(
    relevantMemories: MemorySearchResult[],
    personality: PersonalityProfile,
    currentEmotion?: EmotionState
  ): BaseMemory[] {
    // Select memories based on personality traits
    let suggestions = relevantMemories.slice(0, 3).map(result => result.memory);
    
    // High openness = more diverse memory recall
    if (personality.traits.openness > 70) {
      suggestions = this.diversifyMemorySelection(suggestions, relevantMemories);
    }
    
    // High agreeableness = recall positive shared experiences
    if (personality.traits.agreeableness > 70) {
      suggestions = this.prioritizePositiveMemories(suggestions, relevantMemories);
    }
    
    return suggestions;
  }

  /**
   * Identify opportunities to create new memories
   */
  private identifyNewMemoryOpportunities(
    userMessage: string,
    conversationHistory: Message[],
    currentEmotion?: EmotionState
  ): Partial<BaseMemory>[] {
    const opportunities: Partial<BaseMemory>[] = [];
    
    // Check for milestone moments
    if (this.isMilestoneConversation(userMessage, conversationHistory)) {
      opportunities.push({
        type: 'episodic',
        importance: 'high',
        tags: ['milestone', 'significant_moment'],
      });
    }
    
    // Check for new learned information
    if (this.containsNewInformation(userMessage, conversationHistory)) {
      opportunities.push({
        type: 'semantic',
        importance: 'medium',
        tags: ['learned_fact', 'user_preference'],
      });
    }
    
    // Check for emotional significance
    if (currentEmotion && currentEmotion.intensity > 0.7) {
      opportunities.push({
        type: 'episodic',
        importance: 'high',
        tags: ['emotional_moment', currentEmotion.primary],
      });
    }
    
    return opportunities;
  }

  /**
   * Utility methods for memory processing
   */
  private calculateTextSimilarity(text1: string, text2: string): number {
    const words1 = new Set(text1.split(' '));
    const words2 = new Set(text2.split(' '));
    const intersection = new Set([...words1].filter(x => words2.has(x)));
    const union = new Set([...words1, ...words2]);
    return intersection.size / union.size;
  }

  private calculateEmotionalSimilarity(
    emotion1: any,
    emotion2: EmotionState
  ): number {
    if (emotion1.primaryEmotion === emotion2.primary) {
      const intensityDiff = Math.abs(emotion1.intensity - emotion2.intensity);
      const valenceDiff = Math.abs(emotion1.valence - emotion2.valence);
      return 1 - (intensityDiff + valenceDiff) / 2;
    }
    return 0;
  }

  private calculateTemporalRelevance(timestamp: string): number {
    const now = Date.now();
    const memoryTime = new Date(timestamp).getTime();
    const daysSince = (now - memoryTime) / (1000 * 60 * 60 * 24);
    
    if (daysSince <= 1) return 1.0;
    if (daysSince <= 7) return 0.8;
    if (daysSince <= 30) return 0.6;
    if (daysSince <= 90) return 0.4;
    return 0.2;
  }

  private getImportanceWeight(importance: ImportanceLevel): number {
    switch (importance) {
      case 'critical': return 1.0;
      case 'high': return 0.8;
      case 'medium': return 0.6;
      case 'low': return 0.3;
      default: return 0.5;
    }
  }

  private determineMemoryType(
    userMessage: string,
    aiResponse: string,
    emotion: EmotionState
  ): MemoryType {
    const combined = (userMessage + ' ' + aiResponse).toLowerCase();
    
    // Episodic indicators
    if (combined.match(/\b(remember|happened|yesterday|when|story|experience)\b/)) {
      return 'episodic';
    }
    
    // Semantic indicators
    if (combined.match(/\b(like|prefer|always|never|believe|think)\b/)) {
      return 'semantic';
    }
    
    // Working memory for ongoing conversations
    return 'working';
  }

  private calculateMemoryImportance(
    userMessage: string,
    aiResponse: string,
    emotion: EmotionState,
    relationshipStage: RelationshipStage
  ): ImportanceLevel {
    let score = 0;
    
    // Emotional intensity
    score += emotion.intensity * 0.4;
    
    // Message length (longer = potentially more important)
    score += Math.min(userMessage.length / 200, 1) * 0.2;
    
    // Relationship stage influence
    const stageWeights = {
      'initial_meeting': 0.8,
      'getting_to_know': 0.7,
      'building_connection': 0.6,
      'developing_trust': 0.5,
      'deepening_bond': 0.4,
      'intimate_partnership': 0.3,
      'long_term_commitment': 0.2,
    };
    score += stageWeights[relationshipStage] * 0.2;
    
    // Content analysis
    const combined = (userMessage + ' ' + aiResponse).toLowerCase();
    if (combined.match(/\b(love|important|special|memory|significant)\b/)) {
      score += 0.2;
    }
    
    if (score > 0.8) return 'critical';
    if (score > 0.6) return 'high';
    if (score > 0.4) return 'medium';
    return 'low';
  }

  private formatMemoryContent(
    userMessage: string,
    aiResponse: string,
    memoryType: MemoryType
  ): string {
    switch (memoryType) {
      case 'episodic':
        return `Conversation: User said "${userMessage}" and I responded "${aiResponse}"`;
      case 'semantic':
        return this.extractSemanticContent(userMessage, aiResponse);
      case 'working':
        return `Recent exchange: ${userMessage}`;
      default:
        return userMessage;
    }
  }

  private extractSemanticContent(userMessage: string, aiResponse: string): string {
    // Extract factual information from the conversation
    const facts = [];
    
    // Look for preference statements
    const preferenceMatch = userMessage.match(/I (like|love|prefer|enjoy|hate|dislike) (.+)/i);
    if (preferenceMatch) {
      facts.push(`User ${preferenceMatch[1]}s ${preferenceMatch[2]}`);
    }
    
    // Look for factual statements
    const factMatch = userMessage.match(/I (am|have|work|live|study) (.+)/i);
    if (factMatch) {
      facts.push(`User ${factMatch[1]} ${factMatch[2]}`);
    }
    
    return facts.length > 0 ? facts.join('; ') : userMessage;
  }

  private generateMemoryTags(
    userMessage: string,
    aiResponse: string,
    emotion: EmotionState
  ): string[] {
    const tags = [emotion.primary];
    const combined = (userMessage + ' ' + aiResponse).toLowerCase();
    
    // Topic tags
    const topicMap = {
      'work': /\b(work|job|career|office|boss|colleague)\b/,
      'family': /\b(family|mother|father|parent|sibling|child)\b/,
      'relationship': /\b(relationship|love|partner|boyfriend|girlfriend)\b/,
      'hobby': /\b(hobby|interest|enjoy|fun|play|game)\b/,
      'future': /\b(future|plan|dream|goal|hope|want)\b/,
      'past': /\b(past|remember|ago|before|used to|childhood)\b/,
    };
    
    Object.entries(topicMap).forEach(([topic, pattern]) => {
      if (pattern.test(combined)) {
        tags.push(topic);
      }
    });
    
    return tags;
  }

  private async refreshMemoryCache(): Promise<void> {
    const now = Date.now();
    if (now - this.lastMemoryUpdate > 60000) { // 1 minute cache
      const memories = await this.getAllMemories();
      this.memoryCache.clear();
      memories.forEach(memory => this.memoryCache.set(memory.id, memory));
      this.lastMemoryUpdate = now;
    }
  }

  private getEmptyMemoryContext(): ConversationMemoryContext {
    return {
      relevantMemories: [],
      memoryReferences: [],
      contextualInsights: [],
      suggestedRecalls: [],
      newMemoryOpportunities: [],
    };
  }

  private extractMemoryReferences(conversationHistory: Message[]): string[] {
    return conversationHistory
      .filter(msg => msg.memoryReferences)
      .flatMap(msg => msg.memoryReferences!)
      .filter((id, index, arr) => arr.indexOf(id) === index); // unique
  }

  private calculateContextualWeight(memory: BaseMemory, conversationHistory: Message[]): number {
    // Calculate how well this memory fits the current conversation context
    let weight = 0.5;
    
    // Recent mentions increase weight
    const recentMentions = conversationHistory.slice(-5).some(msg => 
      msg.memoryReferences?.includes(memory.id)
    );
    if (recentMentions) weight += 0.3;
    
    // Topic continuity
    const topicContinuity = this.hasTopicContinuity(memory, conversationHistory);
    if (topicContinuity) weight += 0.2;
    
    return Math.min(weight, 1.0);
  }

  private determineMatchType(relevanceFactors: string[]): string {
    if (relevanceFactors.includes('text_similarity')) return 'content_match';
    if (relevanceFactors.includes('emotional_similarity')) return 'emotional_match';
    if (relevanceFactors.includes('temporal_relevance')) return 'recent_memory';
    if (relevanceFactors.includes('high_importance')) return 'significant_memory';
    return 'contextual_match';
  }

  private generateContextSnippet(memory: BaseMemory, userMessage: string): string {
    const words = userMessage.toLowerCase().split(' ');
    const memoryWords = memory.content.toLowerCase();
    
    // Find matching words to generate relevant snippet
    const matchingWords = words.filter(word => memoryWords.includes(word));
    if (matchingWords.length > 0) {
      return `Related to: ${matchingWords.join(', ')}`;
    }
    
    return memory.content.substring(0, 100) + '...';
  }

  // Pattern detection methods
  private detectEmotionalPatterns(memories: MemorySearchResult[]): string[] {
    // Simplified pattern detection
    const patterns = new Map<string, number>();
    
    memories.forEach(result => {
      if (result.memory.emotionalContext) {
        const emotion = result.memory.emotionalContext.primaryEmotion;
        patterns.set(emotion, (patterns.get(emotion) || 0) + 1);
      }
    });
    
    return Array.from(patterns.entries())
      .filter(([_, count]) => count >= 2)
      .map(([emotion, _]) => emotion);
  }

  private detectRelationshipProgression(memories: MemorySearchResult[]): string | null {
    // Simplified progression detection
    if (memories.length >= 3) {
      return 'I can see how our conversations have grown more meaningful over time';
    }
    return null;
  }

  private detectTopicContinuity(memories: MemorySearchResult[], userMessage: string): string | null {
    const messageTopics = this.extractTopics(userMessage);
    const memoryTopics = memories.flatMap(m => m.memory.tags || []);
    
    const commonTopics = messageTopics.filter(topic => memoryTopics.includes(topic));
    if (commonTopics.length > 0) {
      return `This continues our discussions about ${commonTopics[0]}`;
    }
    
    return null;
  }

  private extractTopics(text: string): string[] {
    // Simplified topic extraction
    const topics = [];
    const lowerText = text.toLowerCase();
    
    const topicKeywords = {
      'work': ['work', 'job', 'career'],
      'family': ['family', 'parent', 'sibling'],
      'hobby': ['hobby', 'interest', 'fun'],
      'future': ['future', 'plan', 'dream'],
    };
    
    Object.entries(topicKeywords).forEach(([topic, keywords]) => {
      if (keywords.some(keyword => lowerText.includes(keyword))) {
        topics.push(topic);
      }
    });
    
    return topics;
  }

  private diversifyMemorySelection(
    current: BaseMemory[],
    available: MemorySearchResult[]
  ): BaseMemory[] {
    // Add diversity by including different memory types
    const types = new Set(current.map(m => m.type));
    
    available.forEach(result => {
      if (current.length < 5 && !types.has(result.memory.type)) {
        current.push(result.memory);
        types.add(result.memory.type);
      }
    });
    
    return current;
  }

  private prioritizePositiveMemories(
    current: BaseMemory[],
    available: MemorySearchResult[]
  ): BaseMemory[] {
    // Prioritize memories with positive emotional context
    const positive = available
      .filter(result => result.memory.emotionalContext?.valence > 0.3)
      .slice(0, 3)
      .map(result => result.memory);
    
    return [...positive, ...current.filter(m => !positive.includes(m))].slice(0, 3);
  }

  private isMilestoneConversation(userMessage: string, history: Message[]): boolean {
    const milestoneKeywords = ['first time', 'milestone', 'important', 'special', 'anniversary'];
    return milestoneKeywords.some(keyword => userMessage.toLowerCase().includes(keyword));
  }

  private containsNewInformation(userMessage: string, history: Message[]): boolean {
    const infoKeywords = ['I am', 'I have', 'I like', 'I prefer', 'I work', 'I live'];
    return infoKeywords.some(keyword => userMessage.includes(keyword));
  }

  private hasTopicContinuity(memory: BaseMemory, history: Message[]): boolean {
    if (!memory.tags) return false;
    
    const recentMessages = history.slice(-3).map(m => m.content.toLowerCase()).join(' ');
    return memory.tags.some(tag => recentMessages.includes(tag));
  }

  private initializeMemoryPatterns(): void {
    // Initialize with common conversation patterns
    this.memoryPatterns = [
      {
        topic: 'greeting',
        frequency: 0,
        emotionalAssociation: { primary: 'joy', intensity: 0.6, valence: 0.7, arousal: 0.5 },
        timePattern: 'recurring',
        relationshipSignificance: 0.3,
      },
      {
        topic: 'personal_sharing',
        frequency: 0,
        emotionalAssociation: { primary: 'trust', intensity: 0.7, valence: 0.6, arousal: 0.4 },
        timePattern: 'milestone',
        relationshipSignificance: 0.8,
      },
    ];
  }

  private categorizeSemanticMemory(userMessage: string): string {
    const categories = {
      'personal_preference': /\b(like|love|prefer|enjoy|hate|dislike)\b/i,
      'factual_information': /\b(am|have|work|live|study)\b/i,
      'opinion': /\b(think|believe|feel|opinion)\b/i,
      'experience': /\b(experienced|tried|done|been)\b/i,
    };
    
    for (const [category, pattern] of Object.entries(categories)) {
      if (pattern.test(userMessage)) {
        return category;
      }
    }
    
    return 'general';
  }

  private extractConcepts(userMessage: string, aiResponse: string): string[] {
    const combined = (userMessage + ' ' + aiResponse).toLowerCase();
    const concepts = [];
    
    // Extract nouns and important concepts (simplified)
    const conceptPatterns = [
      /\b(technology|science|art|music|sports|travel|food|culture)\b/g,
      /\b(happiness|love|friendship|family|career|health)\b/g,
    ];
    
    conceptPatterns.forEach(pattern => {
      const matches = combined.match(pattern);
      if (matches) {
        concepts.push(...matches);
      }
    });
    
    return Array.from(new Set(concepts));
  }

  private calculateSemanticConfidence(userMessage: string): number {
    // Calculate confidence based on clarity and specificity
    let confidence = 0.5;
    
    // Clear preference statements increase confidence
    if (userMessage.match(/\b(definitely|absolutely|always|never)\b/i)) {
      confidence += 0.3;
    }
    
    // Specific details increase confidence
    if (userMessage.length > 50) {
      confidence += 0.2;
    }
    
    return Math.min(confidence, 1.0);
  }
}

export default MemoryContextService;