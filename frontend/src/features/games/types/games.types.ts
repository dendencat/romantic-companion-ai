/**
 * Voice Games Types for Romantic Companion AI
 * Interactive voice-based relationship building games and activities
 */

import { EmotionState } from '../../ai/types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';
import { VoiceMessage } from '../../voice/types/voice.types';

// Core Game Types
export type GameType = 
  | 'twenty_questions'
  | 'voice_charades'
  | 'emotional_guessing'
  | 'story_building'
  | 'memory_game'
  | 'personality_quiz'
  | 'voice_music'
  | 'poetry_collaboration'
  | 'riddle_challenge'
  | 'would_you_rather'
  | 'voice_art_description'
  | 'dream_sharing'
  | 'future_planning'
  | 'gratitude_exchange';

export type GameCategory = 
  | 'conversation'
  | 'creativity'
  | 'emotion'
  | 'memory'
  | 'personality'
  | 'music'
  | 'storytelling'
  | 'trivia'
  | 'planning';

export type GameDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type GameState = 
  | 'idle'
  | 'starting'
  | 'active'
  | 'paused'
  | 'completed'
  | 'cancelled'
  | 'error';

export type PlayerType = 'user' | 'ai' | 'both';

export interface GameConfig {
  id: string;
  name: string;
  type: GameType;
  category: GameCategory;
  description: string;
  shortDescription: string;
  difficulty: GameDifficulty;
  duration: {
    min: number; // minutes
    max: number;
    typical: number;
  };
  players: {
    min: number;
    max: number;
    ideal: number;
  };
  requirements: GameRequirement[];
  benefits: GameBenefit[];
  tags: string[];
  icon: string;
  color: string;
  voiceRequired: boolean;
  personalityAdaptation: boolean;
  emotionTracking: boolean;
  memoryBuilding: boolean;
  relationshipImpact: RelationshipImpact;
}

export interface GameRequirement {
  type: 'voice' | 'personality' | 'memory' | 'emotion' | 'time' | 'setting';
  description: string;
  optional: boolean;
}

export interface GameBenefit {
  type: 'emotional' | 'intellectual' | 'social' | 'creative' | 'memory' | 'personality';
  description: string;
  impact: 'low' | 'medium' | 'high';
}

export interface RelationshipImpact {
  connectionStrength: number;
  trustBuilding: number;
  intimacy: number;
  communication: number;
  funFactor: number;
  memoryCreation: number;
}

// Game Session Types
export interface GameSession {
  id: string;
  gameId: string;
  gameConfig: GameConfig;
  state: GameState;
  participants: GameParticipant[];
  startTime: Date;
  endTime?: Date;
  currentRound: number;
  totalRounds: number;
  score: GameScore;
  progress: GameProgress;
  context: GameContext;
  settings: GameSettings;
  events: GameEvent[];
  memories: GameMemory[];
  analytics: GameAnalytics;
}

export interface GameParticipant {
  id: string;
  type: PlayerType;
  name: string;
  personality?: PersonalityProfile;
  role: string;
  score: number;
  achievements: string[];
  preferences: GamePreferences;
  state: ParticipantState;
}

export interface ParticipantState {
  isActive: boolean;
  currentEmotion?: EmotionState;
  engagement: number;
  performance: number;
  fatigue: number;
  enjoyment: number;
}

export interface GamePreferences {
  difficulty: GameDifficulty;
  categories: GameCategory[];
  voiceSettings: {
    volume: number;
    speed: number;
    enableHints: boolean;
  };
  personalityAdaptation: boolean;
  timePreference: 'short' | 'medium' | 'long';
}

export interface GameScore {
  total: number;
  breakdown: ScoreBreakdown;
  multipliers: ScoreMultiplier[];
  achievements: Achievement[];
  ranking: 'excellent' | 'good' | 'average' | 'needs_improvement';
}

export interface ScoreBreakdown {
  creativity: number;
  accuracy: number;
  speed: number;
  emotion: number;
  collaboration: number;
  bonus: number;
}

export interface ScoreMultiplier {
  type: string;
  factor: number;
  description: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  points: number;
  unlockedAt: Date;
}

export interface GameProgress {
  currentPhase: string;
  phasesCompleted: number;
  totalPhases: number;
  percentage: number;
  milestones: GameMilestone[];
  nextObjective: string;
  estimatedTimeRemaining: number; // minutes
}

export interface GameMilestone {
  id: string;
  name: string;
  description: string;
  completed: boolean;
  completedAt?: Date;
  requiredForProgress: boolean;
}

export interface GameContext {
  conversationHistory: VoiceMessage[];
  emotionalJourney: EmotionState[];
  sharedReferences: SharedReference[];
  gameSpecificData: Record<string, any>;
  aiPersonality: PersonalityProfile;
  relationshipContext: RelationshipContext;
}

export interface SharedReference {
  id: string;
  type: 'memory' | 'joke' | 'story' | 'experience' | 'preference';
  content: string;
  emotion: EmotionState;
  timestamp: Date;
  significance: number;
}

export interface RelationshipContext {
  currentStage: string;
  connectionStrength: number;
  trustLevel: number;
  intimacyLevel: number;
  sharedExperiences: number;
  communicationStyle: string;
}

export interface GameSettings {
  voiceEnabled: boolean;
  emotionTracking: boolean;
  personalityAdaptation: boolean;
  difficultyAdaptation: boolean;
  timeLimit?: number; // minutes
  hints: boolean;
  pauseAllowed: boolean;
  skipAllowed: boolean;
  autoSave: boolean;
  musicEnabled: boolean;
}

export interface GameEvent {
  id: string;
  type: GameEventType;
  timestamp: Date;
  participant: string;
  data: Record<string, any>;
  emotion?: EmotionState;
  impact: GameImpact;
}

export type GameEventType = 
  | 'game_start'
  | 'round_start'
  | 'player_turn'
  | 'correct_answer'
  | 'incorrect_answer'
  | 'hint_used'
  | 'emotion_detected'
  | 'milestone_reached'
  | 'achievement_unlocked'
  | 'game_pause'
  | 'game_resume'
  | 'game_end'
  | 'error_occurred';

export interface GameImpact {
  emotional: number;
  relational: number;
  educational: number;
  memorable: number;
}

export interface GameMemory {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  participants: string[];
  emotion: EmotionState;
  significance: number;
  gameContext: string;
  outcome: string;
  funMoments: string[];
  learnings: string[];
}

export interface GameAnalytics {
  engagement: EngagementMetrics;
  performance: PerformanceMetrics;
  emotional: EmotionalMetrics;
  relationship: RelationshipMetrics;
  learning: LearningMetrics;
}

export interface EngagementMetrics {
  overallEngagement: number;
  peakEngagement: number;
  engagementTrend: 'increasing' | 'decreasing' | 'stable';
  dropoffPoints: string[];
  highEngagementMoments: string[];
}

export interface PerformanceMetrics {
  accuracy: number;
  speed: number;
  consistency: number;
  improvement: number;
  strengths: string[];
  weaknesses: string[];
}

export interface EmotionalMetrics {
  dominantEmotion: string;
  emotionalRange: number;
  positiveEmotions: number;
  emotionalStability: number;
  emotionalGrowth: number;
}

export interface RelationshipMetrics {
  bondingMoments: number;
  trustBuilding: number;
  intimacyGrowth: number;
  communicationQuality: number;
  conflictResolution: number;
  sharedJoy: number;
}

export interface LearningMetrics {
  newInsights: number;
  skillDevelopment: number;
  memoryFormation: number;
  personalityGrowth: number;
  adaptability: number;
}

// Specific Game Types

// Twenty Questions
export interface TwentyQuestionsData {
  secretItem: string;
  category: string;
  questionsAsked: GameQuestion[];
  hintsGiven: string[];
  revealedClues: string[];
  timeStarted: Date;
  currentGuesser: PlayerType;
  difficulty: GameDifficulty;
}

export interface GameQuestion {
  question: string;
  answer: 'yes' | 'no' | 'maybe' | 'invalid';
  reasoning: string;
  timestamp: Date;
  askedBy: PlayerType;
  emotion?: EmotionState;
}

// Voice Charades
export interface VoiceCharadesData {
  currentWord: string;
  category: string;
  description: string;
  forbiddenWords: string[];
  cluesGiven: string[];
  timeRemaining: number;
  currentActor: PlayerType;
  currentGuesser: PlayerType;
  wordsCompleted: string[];
}

// Emotional Guessing
export interface EmotionalGuessingData {
  targetEmotion: EmotionState;
  expressionMethod: 'voice' | 'words' | 'story';
  guesses: EmotionGuess[];
  currentExpressionText: string;
  timeStarted: Date;
  maxGuesses: number;
}

export interface EmotionGuess {
  emotion: string;
  confidence: number;
  timestamp: Date;
  accuracy: number;
  feedback: string;
}

// Story Building
export interface StoryBuildingData {
  theme: string;
  genre: string;
  currentStory: StorySegment[];
  storyPrompts: string[];
  charactersDeveloped: Character[];
  plotPoints: string[];
  currentTurn: PlayerType;
  turnsPerPerson: number;
}

export interface StorySegment {
  content: string;
  author: PlayerType;
  timestamp: Date;
  emotion: EmotionState;
  creativity: number;
  continuity: number;
}

export interface Character {
  name: string;
  description: string;
  personality: string[];
  role: string;
  createdBy: PlayerType;
}

// Memory Game
export interface MemoryGameData {
  gameType: 'personal' | 'shared' | 'factual';
  memories: GameMemoryItem[];
  currentMemory: GameMemoryItem;
  correctAnswers: number;
  totalQuestions: number;
  memoryCategory: string;
}

export interface GameMemoryItem {
  id: string;
  description: string;
  question: string;
  answer: string;
  options?: string[];
  difficulty: GameDifficulty;
  personalRelevance: number;
  emotionalSignificance: number;
}

// Voice Game Engine Types
export interface GameEngine {
  initialize(config: GameEngineConfig): Promise<void>;
  createSession(gameId: string, participants: GameParticipant[]): Promise<GameSession>;
  startGame(sessionId: string): Promise<void>;
  processVoiceInput(sessionId: string, input: VoiceMessage): Promise<GameResponse>;
  pauseGame(sessionId: string): Promise<void>;
  resumeGame(sessionId: string): Promise<void>;
  endGame(sessionId: string): Promise<GameResults>;
  getSession(sessionId: string): GameSession | null;
  getAvailableGames(): GameConfig[];
  getRecommendedGames(personality: PersonalityProfile): GameConfig[];
}

export interface GameEngineConfig {
  voiceSettings: {
    recognitionTimeout: number;
    confidenceThreshold: number;
    emotionDetection: boolean;
  };
  aiSettings: {
    difficultyAdaptation: boolean;
    personalityAdaptation: boolean;
    emotionalIntelligence: boolean;
  };
  analytics: {
    enabled: boolean;
    realTimeTracking: boolean;
    memoryCreation: boolean;
  };
  safety: {
    maxSessionDuration: number; // minutes
    contentFiltering: boolean;
    pauseOnFatigue: boolean;
  };
}

export interface GameResponse {
  success: boolean;
  type: GameResponseType;
  content: string;
  emotion: EmotionState;
  nextAction: string;
  feedback: GameFeedback;
  stateUpdate: Partial<GameSession>;
  events: GameEvent[];
}

export type GameResponseType = 
  | 'acknowledgment'
  | 'question'
  | 'hint'
  | 'feedback'
  | 'celebration'
  | 'encouragement'
  | 'correction'
  | 'next_round'
  | 'game_over';

export interface GameFeedback {
  accuracy: number;
  creativity: number;
  engagement: number;
  improvement: string[];
  celebration: string[];
}

export interface GameResults {
  session: GameSession;
  finalScore: GameScore;
  achievements: Achievement[];
  memories: GameMemory[];
  analytics: GameAnalytics;
  recommendations: GameRecommendation[];
  nextGames: GameConfig[];
}

export interface GameRecommendation {
  type: 'similar' | 'progression' | 'variety' | 'challenge';
  game: GameConfig;
  reason: string;
  confidence: number;
}

// Component Types
export interface GameLobbyProps {
  onGameSelect: (gameConfig: GameConfig) => void;
  personality: PersonalityProfile;
  recommendations?: GameConfig[];
  favoriteGames?: string[];
}

export interface GameInterfaceProps {
  session: GameSession;
  onVoiceInput: (input: VoiceMessage) => void;
  onGameAction: (action: GameAction) => void;
  onGameEnd: () => void;
}

export interface GameAction {
  type: 'pause' | 'resume' | 'hint' | 'skip' | 'quit' | 'settings';
  data?: any;
}

export interface GameResultsProps {
  results: GameResults;
  onPlayAgain: () => void;
  onNewGame: () => void;
  onClose: () => void;
}

export interface GameCardProps {
  game: GameConfig;
  onSelect: (game: GameConfig) => void;
  recommended?: boolean;
  disabled?: boolean;
  showDetails?: boolean;
}

// Hook Types
export interface UseGameEngineOptions {
  autoStart?: boolean;
  analytics?: boolean;
  voiceEnabled?: boolean;
}

export interface UseGameEngineReturn {
  currentSession: GameSession | null;
  gameState: GameState;
  loading: boolean;
  error: string | null;
  startGame: (gameId: string, settings?: Partial<GameSettings>) => Promise<void>;
  sendVoiceInput: (input: VoiceMessage) => Promise<void>;
  pauseGame: () => Promise<void>;
  resumeGame: () => Promise<void>;
  endGame: () => Promise<GameResults>;
  getRecommendations: () => GameConfig[];
}

export interface UseGameAnalyticsReturn {
  analytics: GameAnalytics | null;
  engagement: number;
  performance: number;
  emotional: number;
  relationship: number;
  updateAnalytics: (event: GameEvent) => void;
}

// Game Factory Types
export interface GameFactory {
  createGame(type: GameType): GameInstance;
  getSupportedTypes(): GameType[];
  getGameConfig(type: GameType): GameConfig;
}

export interface GameInstance {
  config: GameConfig;
  initialize(context: GameContext): Promise<void>;
  processInput(input: VoiceMessage, context: GameContext): Promise<GameResponse>;
  getNextPrompt(context: GameContext): string;
  calculateScore(context: GameContext): GameScore;
  isComplete(context: GameContext): boolean;
  cleanup(): Promise<void>;
}