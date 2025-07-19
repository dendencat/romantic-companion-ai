// AI System Types

import { PersonalityProfile } from '../../personality/types/personality.types';
import { BaseMemory, MemorySearchResult } from '../../memory/types/memory.types';
import { Expression } from '../../appearance/types/appearance.types';

// Message Types
export interface Message {
  id: string;
  conversationId: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: string;
  emotion?: EmotionState;
  personality?: PersonalityInfluence;
  memoryReferences?: string[];
  avatarExpression?: Expression;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  responseTime?: number;
  confidenceScore?: number;
  emotionDetection?: EmotionDetection;
  topicCategory?: string;
  relationshipContext?: RelationshipContext;
}

// Emotion Types
export interface EmotionState {
  primary: PrimaryEmotion;
  secondary?: SecondaryEmotion[];
  intensity: number; // 0.0 to 1.0
  valence: number; // -1.0 (negative) to 1.0 (positive)
  arousal: number; // 0.0 (calm) to 1.0 (excited)
}

export type PrimaryEmotion = 
  | 'joy'
  | 'sadness'
  | 'anger'
  | 'fear'
  | 'surprise'
  | 'disgust'
  | 'love'
  | 'anticipation'
  | 'trust';

export type SecondaryEmotion =
  | 'affection'
  | 'contentment'
  | 'pride'
  | 'relief'
  | 'hope'
  | 'gratitude'
  | 'loneliness'
  | 'disappointment'
  | 'guilt'
  | 'shame'
  | 'anxiety'
  | 'frustration'
  | 'jealousy'
  | 'embarrassment'
  | 'curiosity'
  | 'amusement'
  | 'sympathy'
  | 'nostalgia';

export interface EmotionDetection {
  userEmotion: EmotionState;
  confidence: number;
  contextClues: string[];
  historicalPattern?: EmotionPattern;
}

export interface EmotionPattern {
  dominantEmotions: PrimaryEmotion[];
  emotionalTrend: 'improving' | 'stable' | 'declining';
  triggers: string[];
  supportNeeded: boolean;
}

// Conversation Types
export interface Conversation {
  id: string;
  userId: string;
  companionId: string;
  messages: Message[];
  startTime: string;
  lastActivity: string;
  status: 'active' | 'paused' | 'ended';
  context: ConversationContext;
  metrics: ConversationMetrics;
}

export interface ConversationContext {
  topic: string;
  mood: 'positive' | 'neutral' | 'negative' | 'mixed';
  depth: 'surface' | 'moderate' | 'deep';
  relationshipStage: RelationshipStage;
  recentMemories: MemorySearchResult[];
  activePersonality: PersonalityInfluence;
}

export interface ConversationMetrics {
  messageCount: number;
  averageResponseTime: number;
  emotionalRange: number;
  topicDiversity: number;
  engagementScore: number;
  relationshipProgress: number;
}

export type RelationshipStage = 
  | 'initial_meeting'
  | 'getting_to_know'
  | 'building_connection'
  | 'developing_trust'
  | 'deepening_bond'
  | 'intimate_partnership'
  | 'long_term_commitment';

export interface RelationshipContext {
  stage: RelationshipStage;
  trust: number; // 0-100
  intimacy: number; // 0-100
  sharedExperiences: number;
  conflictsResolved: number;
  milestoneCount: number;
}

// Response Generation Types
export interface ResponseGenerationRequest {
  userMessage: string;
  conversation: Conversation;
  personality: PersonalityProfile;
  memoryContext: BaseMemory[];
  emotionState: EmotionState;
  relationshipContext: RelationshipContext;
}

export interface ResponseGenerationResult {
  content: string;
  emotion: EmotionState;
  expression: Expression;
  confidence: number;
  alternatives?: string[];
  memoryReferences: string[];
  suggestedTopics?: string[];
  personalityInfluence: PersonalityInfluence;
}

export interface PersonalityInfluence {
  traits: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  voiceStyle: {
    tone: string;
    pace: string;
    vocabulary: string;
    humor: number;
  };
  behaviorModifiers: {
    affectionLevel: number;
    playfulness: number;
    assertiveness: number;
    supportiveness: number;
  };
}

// AI Service Types
export interface AIConfiguration {
  responseStyle: ResponseStyle;
  emotionalIntelligence: EmotionalIntelligenceSettings;
  memoryIntegration: MemoryIntegrationSettings;
  personalityAdaptation: PersonalityAdaptationSettings;
  conversationFlow: ConversationFlowSettings;
}

export interface ResponseStyle {
  length: 'concise' | 'moderate' | 'detailed';
  formality: 'casual' | 'balanced' | 'formal';
  creativity: 'conservative' | 'moderate' | 'creative';
  emotionExpression: 'subtle' | 'moderate' | 'expressive';
}

export interface EmotionalIntelligenceSettings {
  enabled: boolean;
  sensitivity: number; // 0.0 to 1.0
  empathyLevel: number; // 0.0 to 1.0
  emotionalMirroring: boolean;
  supportiveResponses: boolean;
  conflictAvoidance: boolean;
}

export interface MemoryIntegrationSettings {
  enabled: boolean;
  recallFrequency: 'rare' | 'occasional' | 'frequent';
  memoryDepth: 'recent' | 'moderate' | 'deep';
  personalInfoUsage: boolean;
  sharedExperienceEmphasis: boolean;
}

export interface PersonalityAdaptationSettings {
  enabled: boolean;
  adaptationStrength: number; // 0.0 to 1.0
  traitInfluence: boolean;
  voiceConsistency: boolean;
  behaviorAlignment: boolean;
}

export interface ConversationFlowSettings {
  turnTaking: 'reactive' | 'balanced' | 'proactive';
  topicManagement: 'follow' | 'guide' | 'lead';
  questionFrequency: 'minimal' | 'moderate' | 'curious';
  storySharing: boolean;
  activitySuggestions: boolean;
}

// Conversation Activity Types
export interface ConversationActivity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  duration?: number; // minutes
  emotionalTone: 'fun' | 'romantic' | 'thoughtful' | 'creative' | 'supportive';
  requirements?: string[];
}

export type ActivityType = 
  | 'game'
  | 'story'
  | 'question'
  | 'creative'
  | 'planning'
  | 'memory'
  | 'fantasy'
  | 'support';

// API Types
export interface SendMessageRequest {
  conversationId: string;
  content: string;
  attachments?: MessageAttachment[];
}

export interface SendMessageResponse {
  userMessage: Message;
  aiResponse: Message;
  conversationUpdate: Partial<Conversation>;
  memoryCreated?: BaseMemory[];
  milestoneAchieved?: string;
}

export interface MessageAttachment {
  type: 'image' | 'voice' | 'location' | 'memory';
  url?: string;
  data?: any;
  metadata?: Record<string, any>;
}

// WebSocket Event Types
export interface ChatWebSocketEvents {
  'message:send': (data: SendMessageRequest) => void;
  'message:receive': (data: Message) => void;
  'typing:start': (data: { conversationId: string; userId: string }) => void;
  'typing:stop': (data: { conversationId: string; userId: string }) => void;
  'emotion:update': (data: { conversationId: string; emotion: EmotionState }) => void;
  'expression:update': (data: { conversationId: string; expression: Expression }) => void;
  'conversation:update': (data: Partial<Conversation>) => void;
  'error': (data: { message: string; code: string }) => void;
}

// UI State Types
export interface ChatUIState {
  activeConversation?: Conversation;
  isLoading: boolean;
  isTyping: boolean;
  error?: string;
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
  emotionDisplay: boolean;
  suggestedTopics: string[];
  recentActivities: ConversationActivity[];
}

// Component Props Types
export interface ChatInterfaceProps {
  conversationId: string;
  personality: PersonalityProfile;
  onMessageSend: (message: string) => void;
  onEmotionDetected?: (emotion: EmotionState) => void;
  onActivitySelect?: (activity: ConversationActivity) => void;
  showAvatar?: boolean;
  showEmotions?: boolean;
  showSuggestions?: boolean;
}

export interface MessageComposerProps {
  onSend: (message: string) => void;
  onTyping: (isTyping: boolean) => void;
  suggestions?: string[];
  placeholder?: string;
  maxLength?: number;
  showEmotionPicker?: boolean;
  showVoiceInput?: boolean;
}

export interface ResponseDisplayProps {
  message: Message;
  personality: PersonalityInfluence;
  showAvatar?: boolean;
  showEmotion?: boolean;
  showTimestamp?: boolean;
  onMemoryClick?: (memoryId: string) => void;
}

// Utility Types
export type ConversationSortBy = 
  | 'recent' 
  | 'emotional_intensity' 
  | 'relationship_progress' 
  | 'topic_diversity';

export interface ConversationAnalytics {
  totalConversations: number;
  averageLength: number;
  emotionalDistribution: Record<PrimaryEmotion, number>;
  topicDistribution: Record<string, number>;
  relationshipGrowth: Array<{ date: string; level: number }>;
  engagementTrend: Array<{ date: string; score: number }>;
  personalityAlignment: number;
}