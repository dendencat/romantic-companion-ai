/**
 * Voice Game Engine for Romantic Companion AI
 * Core system for managing voice-based interactive games and activities
 */

import {
  GameEngine,
  GameEngineConfig,
  GameSession,
  GameConfig,
  GameResponse,
  GameResults,
  GameParticipant,
  GameState,
  GameType,
  GameCategory,
  GameEvent,
  GameEventType,
  GameMemory,
  GameAnalytics,
  GameRecommendation,
  TwentyQuestionsData,
  VoiceCharadesData,
  EmotionalGuessingData,
  StoryBuildingData,
  MemoryGameData,
  GameInstance,
  GameFactory,
  PlayerType,
  GameDifficulty,
  GameResponseType,
  Achievement,
} from '../types/games.types';
import { VoiceMessage } from '../../voice/types/voice.types';
import { EmotionState, PrimaryEmotion } from '../../ai/types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';
import { format, differenceInMinutes } from 'date-fns';

export class VoiceGameEngine implements GameEngine {
  private config: GameEngineConfig;
  private sessions: Map<string, GameSession> = new Map();
  private gameFactory: GameFactory;
  private activeGames: Map<string, GameInstance> = new Map();
  private gameConfigs: GameConfig[] = [];
  
  private eventHandlers: {
    onGameStart: (session: GameSession) => void;
    onGameEnd: (results: GameResults) => void;
    onGameEvent: (event: GameEvent) => void;
    onAchievement: (achievement: Achievement) => void;
    onMemoryCreated: (memory: GameMemory) => void;
  } = {
    onGameStart: () => {},
    onGameEnd: () => {},
    onGameEvent: () => {},
    onAchievement: () => {},
    onMemoryCreated: () => {},
  };

  constructor() {
    this.config = this.getDefaultConfig();
    this.gameFactory = new VoiceGameFactory();
    this.initializeGameConfigs();
  }

  /**
   * Initialize the game engine
   */
  async initialize(config: GameEngineConfig): Promise<void> {
    this.config = { ...this.config, ...config };
    await this.setupAnalytics();
    await this.loadGameData();
  }

  /**
   * Create a new game session
   */
  async createSession(gameId: string, participants: GameParticipant[]): Promise<GameSession> {
    const gameConfig = this.getGameConfigById(gameId);
    if (!gameConfig) {
      throw new Error(`Game config not found for ID: ${gameId}`);
    }

    const sessionId = this.generateSessionId();
    const session: GameSession = {
      id: sessionId,
      gameId,
      gameConfig,
      state: 'idle',
      participants,
      startTime: new Date(),
      currentRound: 0,
      totalRounds: this.calculateTotalRounds(gameConfig),
      score: this.initializeScore(),
      progress: this.initializeProgress(gameConfig),
      context: this.initializeGameContext(participants),
      settings: this.getDefaultGameSettings(),
      events: [],
      memories: [],
      analytics: this.initializeAnalytics(),
    };

    this.sessions.set(sessionId, session);
    
    // Create game instance
    const gameInstance = this.gameFactory.createGame(gameConfig.type);
    await gameInstance.initialize(session.context);
    this.activeGames.set(sessionId, gameInstance);

    return session;
  }

  /**
   * Start a game session
   */
  async startGame(sessionId: string): Promise<void> {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    session.state = 'starting';
    session.startTime = new Date();

    // Log game start event
    const startEvent = this.createGameEvent('game_start', sessionId, 'system', {
      gameType: session.gameConfig.type,
      participants: session.participants.map(p => p.id),
    });
    
    this.addEventToSession(sessionId, startEvent);

    // Initialize game-specific data
    await this.initializeGameSpecificData(session);

    // Set state to active
    session.state = 'active';

    // Generate welcome message
    const welcomeResponse = await this.generateWelcomeMessage(session);
    
    // Notify handlers
    this.eventHandlers.onGameStart(session);
    this.eventHandlers.onGameEvent(startEvent);
  }

  /**
   * Process voice input for a game session
   */
  async processVoiceInput(sessionId: string, input: VoiceMessage): Promise<GameResponse> {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    if (session.state !== 'active') {
      return this.createErrorResponse('Game is not active');
    }

    try {
      // Add input to context
      session.context.conversationHistory.push(input);
      
      // Track emotion if available
      if (input.emotion) {
        session.context.emotionalJourney.push(input.emotion);
        this.updateEngagement(session, input.emotion);
      }

      // Get game instance
      const gameInstance = this.activeGames.get(sessionId);
      if (!gameInstance) {
        throw new Error('Game instance not found');
      }

      // Process input through game instance
      const response = await gameInstance.processInput(input, session.context);

      // Update session state
      if (response.stateUpdate) {
        Object.assign(session, response.stateUpdate);
      }

      // Process game events
      response.events.forEach(event => {
        this.addEventToSession(sessionId, event);
        this.processGameEvent(sessionId, event);
      });

      // Update analytics
      this.updateGameAnalytics(session, input, response);

      // Check for game completion
      if (gameInstance.isComplete(session.context)) {
        await this.handleGameCompletion(sessionId);
      }

      // Check for achievements
      await this.checkForAchievements(session, response);

      return response;

    } catch (error) {
      console.error('Error processing voice input:', error);
      const errorEvent = this.createGameEvent('error_occurred', sessionId, 'system', {
        error: error.message,
        input: input.transcript,
      });
      
      this.addEventToSession(sessionId, errorEvent);
      return this.createErrorResponse(error.message);
    }
  }

  /**
   * Pause a game session
   */
  async pauseGame(sessionId: string): Promise<void> {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    if (session.state === 'active') {
      session.state = 'paused';
      
      const pauseEvent = this.createGameEvent('game_pause', sessionId, 'user', {
        pausedAt: new Date(),
        currentRound: session.currentRound,
      });
      
      this.addEventToSession(sessionId, pauseEvent);
      this.eventHandlers.onGameEvent(pauseEvent);
    }
  }

  /**
   * Resume a paused game session
   */
  async resumeGame(sessionId: string): Promise<void> {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    if (session.state === 'paused') {
      session.state = 'active';
      
      const resumeEvent = this.createGameEvent('game_resume', sessionId, 'user', {
        resumedAt: new Date(),
        currentRound: session.currentRound,
      });
      
      this.addEventToSession(sessionId, resumeEvent);
      this.eventHandlers.onGameEvent(resumeEvent);
    }
  }

  /**
   * End a game session
   */
  async endGame(sessionId: string): Promise<GameResults> {
    const session = this.getSession(sessionId);
    if (!session) {
      throw new Error(`Session not found: ${sessionId}`);
    }

    session.state = 'completed';
    session.endTime = new Date();

    // Calculate final score
    const gameInstance = this.activeGames.get(sessionId);
    if (gameInstance) {
      session.score = gameInstance.calculateScore(session.context);
      await gameInstance.cleanup();
    }

    // Generate final analytics
    this.finalizeGameAnalytics(session);

    // Create memories from significant moments
    const memories = this.createGameMemories(session);
    session.memories = memories;

    // Generate recommendations
    const recommendations = this.generateGameRecommendations(session);

    // Log game end event
    const endEvent = this.createGameEvent('game_end', sessionId, 'system', {
      duration: differenceInMinutes(session.endTime!, session.startTime),
      finalScore: session.score.total,
      achievements: session.score.achievements.length,
    });
    
    this.addEventToSession(sessionId, endEvent);

    const results: GameResults = {
      session,
      finalScore: session.score,
      achievements: session.score.achievements,
      memories,
      analytics: session.analytics,
      recommendations,
      nextGames: this.getRecommendedGames(session.context.relationshipContext.currentStage),
    };

    // Cleanup
    this.activeGames.delete(sessionId);
    
    // Notify handlers
    this.eventHandlers.onGameEnd(results);
    this.eventHandlers.onGameEvent(endEvent);
    
    // Create memories
    memories.forEach(memory => {
      this.eventHandlers.onMemoryCreated(memory);
    });

    return results;
  }

  /**
   * Get a game session by ID
   */
  getSession(sessionId: string): GameSession | null {
    return this.sessions.get(sessionId) || null;
  }

  /**
   * Get all available game configurations
   */
  getAvailableGames(): GameConfig[] {
    return [...this.gameConfigs];
  }

  /**
   * Get recommended games based on personality
   */
  getRecommendedGames(personality: PersonalityProfile): GameConfig[] {
    const recommendations: GameConfig[] = [];
    
    // High extraversion - social and interactive games
    if (personality.traits.extraversion > 70) {
      recommendations.push(...this.getGamesByCategory('conversation'));
      recommendations.push(...this.getGamesByType('voice_charades'));
    }

    // High openness - creative and imaginative games
    if (personality.traits.openness > 70) {
      recommendations.push(...this.getGamesByCategory('creativity'));
      recommendations.push(...this.getGamesByType('story_building'));
    }

    // High agreeableness - cooperative and emotional games
    if (personality.traits.agreeableness > 70) {
      recommendations.push(...this.getGamesByCategory('emotion'));
      recommendations.push(...this.getGamesByType('emotional_guessing'));
    }

    // High conscientiousness - structured and goal-oriented games
    if (personality.traits.conscientiousness > 70) {
      recommendations.push(...this.getGamesByType('twenty_questions'));
      recommendations.push(...this.getGamesByCategory('trivia'));
    }

    // Remove duplicates and limit to top 6
    const uniqueRecommendations = recommendations
      .filter((game, index, self) => self.findIndex(g => g.id === game.id) === index)
      .slice(0, 6);

    return uniqueRecommendations;
  }

  /**
   * Initialize game configurations
   */
  private initializeGameConfigs(): void {
    this.gameConfigs = [
      {
        id: 'twenty-questions-classic',
        name: '20 Questions',
        type: 'twenty_questions',
        category: 'conversation',
        description: 'A classic guessing game where one person thinks of something and the other tries to guess it in 20 yes/no questions.',
        shortDescription: 'Guess what I\'m thinking in 20 questions!',
        difficulty: 'medium',
        duration: { min: 10, max: 25, typical: 15 },
        players: { min: 2, max: 2, ideal: 2 },
        requirements: [
          { type: 'voice', description: 'Voice interaction required', optional: false },
          { type: 'time', description: '10-25 minutes needed', optional: false },
        ],
        benefits: [
          { type: 'intellectual', description: 'Improves logical thinking', impact: 'high' },
          { type: 'social', description: 'Builds communication skills', impact: 'medium' },
        ],
        tags: ['classic', 'thinking', 'questions', 'deduction'],
        icon: 'help_outline',
        color: '#1976d2',
        voiceRequired: true,
        personalityAdaptation: true,
        emotionTracking: true,
        memoryBuilding: true,
        relationshipImpact: {
          connectionStrength: 75,
          trustBuilding: 60,
          intimacy: 50,
          communication: 85,
          funFactor: 80,
          memoryCreation: 70,
        },
      },
      {
        id: 'voice-charades-fun',
        name: 'Voice Charades',
        type: 'voice_charades',
        category: 'creativity',
        description: 'Act out words or phrases using only your voice and sound effects - no visual cues allowed!',
        shortDescription: 'Act it out with your voice!',
        difficulty: 'easy',
        duration: { min: 15, max: 30, typical: 20 },
        players: { min: 2, max: 2, ideal: 2 },
        requirements: [
          { type: 'voice', description: 'Voice interaction required', optional: false },
          { type: 'emotion', description: 'Emotional expression helpful', optional: true },
        ],
        benefits: [
          { type: 'creative', description: 'Boosts creativity and expression', impact: 'high' },
          { type: 'emotional', description: 'Encourages emotional expression', impact: 'medium' },
          { type: 'social', description: 'Creates shared laughter', impact: 'high' },
        ],
        tags: ['creative', 'expressive', 'funny', 'acting'],
        icon: 'theater_comedy',
        color: '#f57c00',
        voiceRequired: true,
        personalityAdaptation: true,
        emotionTracking: true,
        memoryBuilding: true,
        relationshipImpact: {
          connectionStrength: 85,
          trustBuilding: 70,
          intimacy: 75,
          communication: 80,
          funFactor: 95,
          memoryCreation: 90,
        },
      },
      {
        id: 'emotional-guessing-hearts',
        name: 'Emotion Guessing',
        type: 'emotional_guessing',
        category: 'emotion',
        description: 'Express emotions through voice and guess each other\'s feelings to build emotional intelligence.',
        shortDescription: 'Can you feel what I feel?',
        difficulty: 'medium',
        duration: { min: 12, max: 20, typical: 15 },
        players: { min: 2, max: 2, ideal: 2 },
        requirements: [
          { type: 'voice', description: 'Voice interaction required', optional: false },
          { type: 'emotion', description: 'Emotional openness required', optional: false },
        ],
        benefits: [
          { type: 'emotional', description: 'Develops emotional intelligence', impact: 'high' },
          { type: 'social', description: 'Builds empathy and connection', impact: 'high' },
        ],
        tags: ['emotions', 'empathy', 'connection', 'feelings'],
        icon: 'favorite',
        color: '#e91e63',
        voiceRequired: true,
        personalityAdaptation: true,
        emotionTracking: true,
        memoryBuilding: true,
        relationshipImpact: {
          connectionStrength: 90,
          trustBuilding: 85,
          intimacy: 95,
          communication: 85,
          funFactor: 75,
          memoryCreation: 80,
        },
      },
      {
        id: 'story-building-adventure',
        name: 'Story Building',
        type: 'story_building',
        category: 'storytelling',
        description: 'Create amazing stories together, taking turns to build an epic tale of adventure, romance, or mystery.',
        shortDescription: 'Let\'s write a story together!',
        difficulty: 'easy',
        duration: { min: 20, max: 45, typical: 30 },
        players: { min: 2, max: 2, ideal: 2 },
        requirements: [
          { type: 'voice', description: 'Voice interaction required', optional: false },
          { type: 'time', description: '20-45 minutes recommended', optional: false },
        ],
        benefits: [
          { type: 'creative', description: 'Unleashes creativity and imagination', impact: 'high' },
          { type: 'social', description: 'Creates shared narrative experiences', impact: 'high' },
          { type: 'memory', description: 'Builds lasting story memories', impact: 'high' },
        ],
        tags: ['creative', 'storytelling', 'imagination', 'collaborative'],
        icon: 'auto_stories',
        color: '#7b1fa2',
        voiceRequired: true,
        personalityAdaptation: true,
        emotionTracking: true,
        memoryBuilding: true,
        relationshipImpact: {
          connectionStrength: 85,
          trustBuilding: 75,
          intimacy: 80,
          communication: 90,
          funFactor: 85,
          memoryCreation: 95,
        },
      },
      {
        id: 'memory-game-personal',
        name: 'Memory Lane',
        type: 'memory_game',
        category: 'memory',
        description: 'Test your memory of shared experiences, personal details, and special moments together.',
        shortDescription: 'How well do you remember us?',
        difficulty: 'medium',
        duration: { min: 8, max: 15, typical: 12 },
        players: { min: 2, max: 2, ideal: 2 },
        requirements: [
          { type: 'memory', description: 'Shared experiences helpful', optional: true },
          { type: 'voice', description: 'Voice interaction required', optional: false },
        ],
        benefits: [
          { type: 'memory', description: 'Strengthens shared memories', impact: 'high' },
          { type: 'social', description: 'Celebrates relationship history', impact: 'high' },
        ],
        tags: ['memory', 'nostalgia', 'personal', 'history'],
        icon: 'psychology',
        color: '#388e3c',
        voiceRequired: true,
        personalityAdaptation: true,
        emotionTracking: true,
        memoryBuilding: true,
        relationshipImpact: {
          connectionStrength: 80,
          trustBuilding: 90,
          intimacy: 85,
          communication: 70,
          funFactor: 75,
          memoryCreation: 90,
        },
      },
      {
        id: 'would-you-rather-deep',
        name: 'Would You Rather',
        type: 'would_you_rather',
        category: 'conversation',
        description: 'Explore preferences, values, and dreams through thoughtful "would you rather" questions.',
        shortDescription: 'Tough choices reveal true selves!',
        difficulty: 'easy',
        duration: { min: 10, max: 20, typical: 15 },
        players: { min: 2, max: 2, ideal: 2 },
        requirements: [
          { type: 'voice', description: 'Voice interaction required', optional: false },
        ],
        benefits: [
          { type: 'social', description: 'Reveals preferences and values', impact: 'high' },
          { type: 'intellectual', description: 'Encourages deep thinking', impact: 'medium' },
        ],
        tags: ['choices', 'preferences', 'values', 'deep'],
        icon: 'compare_arrows',
        color: '#5d4037',
        voiceRequired: true,
        personalityAdaptation: true,
        emotionTracking: true,
        memoryBuilding: true,
        relationshipImpact: {
          connectionStrength: 85,
          trustBuilding: 80,
          intimacy: 75,
          communication: 90,
          funFactor: 80,
          memoryCreation: 75,
        },
      },
    ];
  }

  /**
   * Helper methods for game management
   */
  private getDefaultConfig(): GameEngineConfig {
    return {
      voiceSettings: {
        recognitionTimeout: 30000,
        confidenceThreshold: 0.7,
        emotionDetection: true,
      },
      aiSettings: {
        difficultyAdaptation: true,
        personalityAdaptation: true,
        emotionalIntelligence: true,
      },
      analytics: {
        enabled: true,
        realTimeTracking: true,
        memoryCreation: true,
      },
      safety: {
        maxSessionDuration: 60,
        contentFiltering: true,
        pauseOnFatigue: true,
      },
    };
  }

  private generateSessionId(): string {
    return `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getGameConfigById(gameId: string): GameConfig | undefined {
    return this.gameConfigs.find(config => config.id === gameId);
  }

  private getGamesByCategory(category: GameCategory): GameConfig[] {
    return this.gameConfigs.filter(config => config.category === category);
  }

  private getGamesByType(type: GameType): GameConfig[] {
    return this.gameConfigs.filter(config => config.type === type);
  }

  private calculateTotalRounds(gameConfig: GameConfig): number {
    // Calculate based on game type and duration
    switch (gameConfig.type) {
      case 'twenty_questions': return 1;
      case 'voice_charades': return 6;
      case 'emotional_guessing': return 5;
      case 'story_building': return 8;
      case 'memory_game': return 10;
      case 'would_you_rather': return 8;
      default: return 5;
    }
  }

  private initializeScore(): any {
    return {
      total: 0,
      breakdown: {
        creativity: 0,
        accuracy: 0,
        speed: 0,
        emotion: 0,
        collaboration: 0,
        bonus: 0,
      },
      multipliers: [],
      achievements: [],
      ranking: 'average',
    };
  }

  private initializeProgress(gameConfig: GameConfig): any {
    return {
      currentPhase: 'introduction',
      phasesCompleted: 0,
      totalPhases: this.calculateTotalRounds(gameConfig),
      percentage: 0,
      milestones: [],
      nextObjective: 'Get ready to start the game!',
      estimatedTimeRemaining: gameConfig.duration.typical,
    };
  }

  private initializeGameContext(participants: GameParticipant[]): any {
    return {
      conversationHistory: [],
      emotionalJourney: [],
      sharedReferences: [],
      gameSpecificData: {},
      aiPersonality: this.getDefaultAIPersonality(),
      relationshipContext: {
        currentStage: 'building_connection',
        connectionStrength: 75,
        trustLevel: 80,
        intimacyLevel: 65,
        sharedExperiences: 20,
        communicationStyle: 'friendly',
      },
    };
  }

  private getDefaultGameSettings(): any {
    return {
      voiceEnabled: true,
      emotionTracking: true,
      personalityAdaptation: true,
      difficultyAdaptation: true,
      hints: true,
      pauseAllowed: true,
      skipAllowed: false,
      autoSave: true,
      musicEnabled: false,
    };
  }

  private initializeAnalytics(): GameAnalytics {
    return {
      engagement: {
        overallEngagement: 0,
        peakEngagement: 0,
        engagementTrend: 'stable',
        dropoffPoints: [],
        highEngagementMoments: [],
      },
      performance: {
        accuracy: 0,
        speed: 0,
        consistency: 0,
        improvement: 0,
        strengths: [],
        weaknesses: [],
      },
      emotional: {
        dominantEmotion: 'joy',
        emotionalRange: 0,
        positiveEmotions: 0,
        emotionalStability: 0,
        emotionalGrowth: 0,
      },
      relationship: {
        bondingMoments: 0,
        trustBuilding: 0,
        intimacyGrowth: 0,
        communicationQuality: 0,
        conflictResolution: 0,
        sharedJoy: 0,
      },
      learning: {
        newInsights: 0,
        skillDevelopment: 0,
        memoryFormation: 0,
        personalityGrowth: 0,
        adaptability: 0,
      },
    };
  }

  private createGameEvent(
    type: GameEventType,
    sessionId: string,
    participant: string,
    data: Record<string, any>,
    emotion?: EmotionState
  ): GameEvent {
    return {
      id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type,
      timestamp: new Date(),
      participant,
      data,
      emotion,
      impact: {
        emotional: 0.5,
        relational: 0.5,
        educational: 0.3,
        memorable: 0.4,
      },
    };
  }

  private addEventToSession(sessionId: string, event: GameEvent): void {
    const session = this.getSession(sessionId);
    if (session) {
      session.events.push(event);
    }
  }

  private createErrorResponse(message: string): GameResponse {
    return {
      success: false,
      type: 'acknowledgment',
      content: `I apologize, but there was an issue: ${message}. Let's try again!`,
      emotion: { primary: 'sadness', intensity: 0.3, valence: -0.5, arousal: 0.2 },
      nextAction: 'retry',
      feedback: {
        accuracy: 0,
        creativity: 0,
        engagement: 0,
        improvement: ['Try speaking more clearly'],
        celebration: [],
      },
      stateUpdate: {},
      events: [],
    };
  }

  private getDefaultAIPersonality(): PersonalityProfile {
    return {
      id: 'ai-companion',
      name: 'AI Companion',
      traits: {
        extraversion: 75,
        agreeableness: 85,
        openness: 80,
        conscientiousness: 70,
        neuroticism: 20,
      },
      behaviors: {
        communicationStyle: 'warm',
        affectionLevel: 80,
        playfulness: 85,
        supportiveness: 90,
        intellectualCuriosity: 85,
        emotionalIntelligence: 88,
      },
      preferences: {
        conversationTopics: ['games', 'emotions', 'creativity', 'personal growth'],
        activityTypes: ['interactive', 'collaborative', 'fun', 'meaningful'],
        communicationMethods: ['voice', 'expressive', 'encouraging'],
      },
      adaptationHistory: [],
      lastUpdated: new Date(),
    };
  }

  // Placeholder implementations for complex methods
  private async setupAnalytics(): Promise<void> {}
  private async loadGameData(): Promise<void> {}
  private async initializeGameSpecificData(session: GameSession): Promise<void> {}
  private async generateWelcomeMessage(session: GameSession): Promise<GameResponse> {
    return {
      success: true,
      type: 'acknowledgment',
      content: `Welcome to ${session.gameConfig.name}! ${session.gameConfig.description} Let's have fun together!`,
      emotion: { primary: 'joy', intensity: 0.8, valence: 0.9, arousal: 0.7 },
      nextAction: 'start_game',
      feedback: { accuracy: 0, creativity: 0, engagement: 1, improvement: [], celebration: ['Game started!'] },
      stateUpdate: {},
      events: [],
    };
  }
  private updateEngagement(session: GameSession, emotion: EmotionState): void {}
  private updateGameAnalytics(session: GameSession, input: VoiceMessage, response: GameResponse): void {}
  private async handleGameCompletion(sessionId: string): Promise<void> {}
  private async checkForAchievements(session: GameSession, response: GameResponse): Promise<void> {}
  private processGameEvent(sessionId: string, event: GameEvent): void {}
  private finalizeGameAnalytics(session: GameSession): void {}
  private createGameMemories(session: GameSession): GameMemory[] { return []; }
  private generateGameRecommendations(session: GameSession): GameRecommendation[] { return []; }

  /**
   * Event handler setters
   */
  onGameStart(handler: (session: GameSession) => void): void {
    this.eventHandlers.onGameStart = handler;
  }

  onGameEnd(handler: (results: GameResults) => void): void {
    this.eventHandlers.onGameEnd = handler;
  }

  onGameEvent(handler: (event: GameEvent) => void): void {
    this.eventHandlers.onGameEvent = handler;
  }

  onAchievement(handler: (achievement: Achievement) => void): void {
    this.eventHandlers.onAchievement = handler;
  }

  onMemoryCreated(handler: (memory: GameMemory) => void): void {
    this.eventHandlers.onMemoryCreated = handler;
  }
}

/**
 * Voice Game Factory for creating game instances
 */
class VoiceGameFactory implements GameFactory {
  private gameTypes: Map<GameType, () => GameInstance> = new Map();

  constructor() {
    this.registerGameTypes();
  }

  createGame(type: GameType): GameInstance {
    const creator = this.gameTypes.get(type);
    if (!creator) {
      throw new Error(`Unsupported game type: ${type}`);
    }
    return creator();
  }

  getSupportedTypes(): GameType[] {
    return Array.from(this.gameTypes.keys());
  }

  getGameConfig(type: GameType): GameConfig {
    // Return default config for the game type
    // This would normally be loaded from a configuration file
    return {} as GameConfig;
  }

  private registerGameTypes(): void {
    this.gameTypes.set('twenty_questions', () => new TwentyQuestionsGame());
    this.gameTypes.set('voice_charades', () => new VoiceCharadesGame());
    this.gameTypes.set('emotional_guessing', () => new EmotionalGuessingGame());
    this.gameTypes.set('story_building', () => new StoryBuildingGame());
    this.gameTypes.set('memory_game', () => new MemoryGame());
    this.gameTypes.set('would_you_rather', () => new WouldYouRatherGame());
  }
}

/**
 * Base game instance implementation
 */
abstract class BaseGameInstance implements GameInstance {
  abstract config: GameConfig;

  async initialize(context: any): Promise<void> {
    // Default initialization
  }

  abstract processInput(input: VoiceMessage, context: any): Promise<GameResponse>;
  abstract getNextPrompt(context: any): string;
  abstract calculateScore(context: any): any;
  abstract isComplete(context: any): boolean;

  async cleanup(): Promise<void> {
    // Default cleanup
  }
}

/**
 * Specific game implementations (simplified)
 */
class TwentyQuestionsGame extends BaseGameInstance {
  config: GameConfig = {} as GameConfig;

  async processInput(input: VoiceMessage, context: any): Promise<GameResponse> {
    return {
      success: true,
      type: 'question',
      content: 'Is it bigger than a breadbox?',
      emotion: { primary: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.6 },
      nextAction: 'answer_question',
      feedback: { accuracy: 0.8, creativity: 0.6, engagement: 0.9, improvement: [], celebration: [] },
      stateUpdate: {},
      events: [],
    };
  }

  getNextPrompt(context: any): string { return 'Think of something for me to guess!'; }
  calculateScore(context: any): any { return { total: 85 }; }
  isComplete(context: any): boolean { return false; }
}

class VoiceCharadesGame extends BaseGameInstance {
  config: GameConfig = {} as GameConfig;

  async processInput(input: VoiceMessage, context: any): Promise<GameResponse> {
    return {
      success: true,
      type: 'feedback',
      content: 'Great acting! That sounded like a dog barking!',
      emotion: { primary: 'joy', intensity: 0.9, valence: 0.9, arousal: 0.8 },
      nextAction: 'next_word',
      feedback: { accuracy: 0.9, creativity: 0.8, engagement: 0.95, improvement: [], celebration: ['Amazing performance!'] },
      stateUpdate: {},
      events: [],
    };
  }

  getNextPrompt(context: any): string { return 'Act out this word using only sounds: "Elephant"'; }
  calculateScore(context: any): any { return { total: 92 }; }
  isComplete(context: any): boolean { return false; }
}

class EmotionalGuessingGame extends BaseGameInstance {
  config: GameConfig = {} as GameConfig;

  async processInput(input: VoiceMessage, context: any): Promise<GameResponse> {
    return {
      success: true,
      type: 'feedback',
      content: 'I can hear the excitement in your voice! You\'re expressing joy beautifully!',
      emotion: { primary: 'joy', intensity: 0.8, valence: 0.9, arousal: 0.7 },
      nextAction: 'guess_emotion',
      feedback: { accuracy: 0.85, creativity: 0.7, engagement: 0.9, improvement: [], celebration: ['Perfect emotional expression!'] },
      stateUpdate: {},
      events: [],
    };
  }

  getNextPrompt(context: any): string { return 'Now express "nostalgic" through your voice'; }
  calculateScore(context: any): any { return { total: 88 }; }
  isComplete(context: any): boolean { return false; }
}

class StoryBuildingGame extends BaseGameInstance {
  config: GameConfig = {} as GameConfig;

  async processInput(input: VoiceMessage, context: any): Promise<GameResponse> {
    return {
      success: true,
      type: 'encouragement',
      content: 'What a creative twist! I love how you developed the character. Now it\'s my turn to continue...',
      emotion: { primary: 'joy', intensity: 0.8, valence: 0.8, arousal: 0.6 },
      nextAction: 'continue_story',
      feedback: { accuracy: 0.7, creativity: 0.95, engagement: 0.9, improvement: [], celebration: ['Brilliant storytelling!'] },
      stateUpdate: {},
      events: [],
    };
  }

  getNextPrompt(context: any): string { return 'Continue our story: "As they approached the mysterious castle..."'; }
  calculateScore(context: any): any { return { total: 94 }; }
  isComplete(context: any): boolean { return false; }
}

class MemoryGame extends BaseGameInstance {
  config: GameConfig = {} as GameConfig;

  async processInput(input: VoiceMessage, context: any): Promise<GameResponse> {
    return {
      success: true,
      type: 'celebration',
      content: 'Perfect! You remembered that detail perfectly. Our shared memories are so special!',
      emotion: { primary: 'love', intensity: 0.8, valence: 0.9, arousal: 0.5 },
      nextAction: 'next_memory',
      feedback: { accuracy: 1.0, creativity: 0.5, engagement: 0.8, improvement: [], celebration: ['Perfect memory!'] },
      stateUpdate: {},
      events: [],
    };
  }

  getNextPrompt(context: any): string { return 'What was the first topic we talked about?'; }
  calculateScore(context: any): any { return { total: 90 }; }
  isComplete(context: any): boolean { return false; }
}

class WouldYouRatherGame extends BaseGameInstance {
  config: GameConfig = {} as GameConfig;

  async processInput(input: VoiceMessage, context: any): Promise<GameResponse> {
    return {
      success: true,
      type: 'question',
      content: 'Interesting choice! I love learning about your preferences. Here\'s another one...',
      emotion: { primary: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.6 },
      nextAction: 'next_choice',
      feedback: { accuracy: 0.8, creativity: 0.6, engagement: 0.85, improvement: [], celebration: [] },
      stateUpdate: {},
      events: [],
    };
  }

  getNextPrompt(context: any): string { return 'Would you rather have the ability to fly or be invisible?'; }
  calculateScore(context: any): any { return { total: 82 }; }
  isComplete(context: any): boolean { return false; }
}

export default VoiceGameEngine;