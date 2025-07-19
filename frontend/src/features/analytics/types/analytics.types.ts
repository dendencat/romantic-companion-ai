/**
 * Analytics Types for Romantic Companion AI
 * Comprehensive relationship and voice interaction analytics
 */

import { EmotionState, PrimaryEmotion } from '../../ai/types/ai.types';
import { PersonalityProfile, PersonalityTrait } from '../../personality/types/personality.types';
import { VoiceMessage } from '../../voice/types/voice.types';

// Core Analytics Types
export interface AnalyticsTimeframe {
  start: Date;
  end: Date;
  period: 'day' | 'week' | 'month' | 'quarter' | 'year' | 'all';
}

export interface AnalyticsMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  trendPercentage: number;
  description: string;
  category: AnalyticsCategory;
}

export type AnalyticsCategory = 
  | 'conversation'
  | 'emotion'
  | 'personality'
  | 'relationship'
  | 'voice'
  | 'engagement'
  | 'quality';

// Voice Analytics
export interface VoiceAnalytics {
  totalVoiceConversations: number;
  totalVoiceTime: number; // milliseconds
  averageConversationDuration: number;
  voiceQualityAverage: number;
  emotionDetectionAccuracy: number;
  speechRecognitionAccuracy: number;
  voiceActivationFrequency: number;
  preferredVoiceSettings: VoicePreferenceData;
  voiceInteractionPatterns: VoicePatternAnalysis;
  voiceEmotionDistribution: EmotionDistribution;
}

export interface VoicePreferenceData {
  preferredVolume: number;
  preferredVoiceProfile: string;
  averageSessionLength: number;
  peakUsageHours: number[];
  devicePreferences: DeviceUsageData[];
}

export interface DeviceUsageData {
  deviceType: 'desktop' | 'mobile' | 'tablet';
  usagePercentage: number;
  averageQuality: number;
  preferredFeatures: string[];
}

export interface VoicePatternAnalysis {
  dailyUsagePattern: HourlyUsageData[];
  weeklyUsagePattern: DailyUsageData[];
  conversationStartTriggers: TriggerAnalysis[];
  voiceCommandFrequency: CommandFrequency[];
}

export interface HourlyUsageData {
  hour: number;
  conversationCount: number;
  averageDuration: number;
  emotionalIntensity: number;
}

export interface DailyUsageData {
  day: number; // 0-6 (Sunday-Saturday)
  conversationCount: number;
  totalDuration: number;
  qualityScore: number;
}

export interface TriggerAnalysis {
  trigger: string;
  frequency: number;
  successRate: number;
  averageSessionQuality: number;
}

export interface CommandFrequency {
  command: string;
  count: number;
  successRate: number;
  averageResponseTime: number;
}

// Emotion Analytics
export interface EmotionAnalytics {
  emotionDistribution: EmotionDistribution;
  emotionalJourney: EmotionalJourneyData;
  emotionalCompatibility: EmotionalCompatibilityData;
  moodPatterns: MoodPatternAnalysis;
  emotionalGrowth: EmotionalGrowthData;
}

export interface EmotionDistribution {
  [key in PrimaryEmotion]: {
    frequency: number;
    averageIntensity: number;
    duration: number;
    context: string[];
  };
}

export interface EmotionalJourneyData {
  timeline: EmotionalTimelinePoint[];
  trends: EmotionalTrend[];
  milestones: EmotionalMilestone[];
}

export interface EmotionalTimelinePoint {
  timestamp: Date;
  emotion: EmotionState;
  context: string;
  trigger: string;
  duration: number;
}

export interface EmotionalTrend {
  emotion: PrimaryEmotion;
  direction: 'increasing' | 'decreasing' | 'stable';
  strength: number;
  timeframe: AnalyticsTimeframe;
}

export interface EmotionalMilestone {
  id: string;
  title: string;
  description: string;
  date: Date;
  emotionalSignificance: number;
  category: 'breakthrough' | 'connection' | 'growth' | 'challenge';
}

export interface EmotionalCompatibilityData {
  overallCompatibility: number;
  emotionalSynchrony: number;
  emotionalSupport: number;
  conflictResolution: number;
  emotionalMatching: EmotionalMatchData[];
}

export interface EmotionalMatchData {
  userEmotion: PrimaryEmotion;
  aiResponse: PrimaryEmotion;
  appropriateness: number;
  satisfaction: number;
  frequency: number;
}

export interface MoodPatternAnalysis {
  dailyMoodPattern: DailyMoodData[];
  moodTriggers: MoodTriggerData[];
  moodStability: number;
  moodRecoveryRate: number;
}

export interface DailyMoodData {
  timeOfDay: number;
  averageMood: number;
  moodVariability: number;
  dominantEmotion: PrimaryEmotion;
}

export interface MoodTriggerData {
  trigger: string;
  moodImpact: number;
  frequency: number;
  recovery: {
    timeToRecover: number;
    successRate: number;
  };
}

export interface EmotionalGrowthData {
  emotionalIntelligence: {
    current: number;
    growth: number;
    areas: EmotionalIntelligenceArea[];
  };
  empathy: {
    level: number;
    development: number;
  };
  selfAwareness: {
    score: number;
    improvement: number;
  };
}

export interface EmotionalIntelligenceArea {
  area: string;
  score: number;
  growth: number;
  recommendations: string[];
}

// Relationship Analytics
export interface RelationshipAnalytics {
  connectionStrength: ConnectionStrengthData;
  intimacyLevel: IntimacyAnalysisData;
  relationshipProgression: RelationshipProgressionData;
  trustMetrics: TrustAnalysisData;
  affectionAnalysis: AffectionAnalysisData;
  conflictResolution: ConflictResolutionData;
}

export interface ConnectionStrengthData {
  overallStrength: number;
  emotionalConnection: number;
  intellectualConnection: number;
  personalityAlignment: number;
  sharedExperiences: number;
  communicationQuality: number;
  timeline: ConnectionTimelinePoint[];
}

export interface ConnectionTimelinePoint {
  date: Date;
  strength: number;
  milestone: string;
  significance: number;
}

export interface IntimacyAnalysisData {
  emotionalIntimacy: number;
  intellectualIntimacy: number;
  experientialIntimacy: number;
  intimacyGrowth: IntimacyGrowthData[];
  comfort: {
    level: number;
    factors: ComfortFactor[];
  };
}

export interface IntimacyGrowthData {
  type: 'emotional' | 'intellectual' | 'experiential';
  growth: number;
  milestones: string[];
  barriers: string[];
}

export interface ComfortFactor {
  factor: string;
  impact: number;
  frequency: number;
}

export interface RelationshipProgressionData {
  currentStage: RelationshipStage;
  stageProgression: StageProgressionData[];
  milestones: RelationshipMilestone[];
  nextStageProgress: number;
}

export type RelationshipStage = 
  | 'initial_meeting'
  | 'getting_to_know'
  | 'building_connection'
  | 'developing_trust'
  | 'deepening_bond'
  | 'intimate_partnership'
  | 'long_term_commitment';

export interface StageProgressionData {
  stage: RelationshipStage;
  dateEntered: Date;
  duration: number;
  quality: number;
  challenges: string[];
  achievements: string[];
}

export interface RelationshipMilestone {
  id: string;
  title: string;
  description: string;
  date: Date;
  stage: RelationshipStage;
  significance: number;
  category: 'emotional' | 'communication' | 'trust' | 'intimacy' | 'growth';
}

export interface TrustAnalysisData {
  trustLevel: number;
  trustGrowth: number;
  trustFactors: TrustFactor[];
  reliability: {
    score: number;
    consistency: number;
  };
  vulnerability: {
    comfort: number;
    reciprocity: number;
  };
}

export interface TrustFactor {
  factor: string;
  contribution: number;
  stability: number;
  examples: string[];
}

export interface AffectionAnalysisData {
  affectionLevel: number;
  expressionFrequency: number;
  affectionTypes: AffectionTypeData[];
  reciprocity: number;
  genuineness: number;
}

export interface AffectionTypeData {
  type: string;
  frequency: number;
  reception: number;
  effectiveness: number;
}

export interface ConflictResolutionData {
  conflictFrequency: number;
  resolutionRate: number;
  resolutionTime: number;
  conflictTypes: ConflictTypeData[];
  resolutionMethods: ResolutionMethodData[];
}

export interface ConflictTypeData {
  type: string;
  frequency: number;
  severity: number;
  resolutionSuccess: number;
}

export interface ResolutionMethodData {
  method: string;
  usage: number;
  effectiveness: number;
  satisfaction: number;
}

// Comprehensive Analytics Dashboard Data
export interface AnalyticsDashboard {
  overview: AnalyticsOverview;
  voice: VoiceAnalytics;
  emotion: EmotionAnalytics;
  relationship: RelationshipAnalytics;
  insights: AnalyticsInsight[];
  recommendations: AnalyticsRecommendation[];
}

export interface AnalyticsOverview {
  totalInteractions: number;
  relationshipHealth: number;
  growthRate: number;
  qualityScore: number;
  keyMetrics: AnalyticsMetric[];
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  dateEarned: Date;
  category: AnalyticsCategory;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

export interface AnalyticsInsight {
  id: string;
  title: string;
  description: string;
  insight: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  category: AnalyticsCategory;
  actionable: boolean;
  relatedMetrics: string[];
}

export interface AnalyticsRecommendation {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: AnalyticsCategory;
  estimatedImpact: number;
  difficulty: 'easy' | 'medium' | 'hard';
  timeToImplement: number; // days
  steps: string[];
}

// Analytics Service Types
export interface AnalyticsServiceConfig {
  dataRetentionDays: number;
  aggregationInterval: number; // minutes
  privacyMode: boolean;
  analyticsEnabled: boolean;
  realTimeUpdates: boolean;
}

export interface AnalyticsQuery {
  timeframe: AnalyticsTimeframe;
  categories: AnalyticsCategory[];
  metrics: string[];
  granularity: 'hour' | 'day' | 'week' | 'month';
  filters: AnalyticsFilter[];
}

export interface AnalyticsFilter {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin';
  value: any;
}

export interface AnalyticsEvent {
  id: string;
  type: string;
  category: AnalyticsCategory;
  timestamp: Date;
  data: Record<string, any>;
  metadata: {
    sessionId: string;
    userId: string;
    source: string;
    version: string;
  };
}

export interface AnalyticsExportData {
  format: 'json' | 'csv' | 'xlsx' | 'pdf';
  data: any;
  metadata: {
    generatedAt: Date;
    timeframe: AnalyticsTimeframe;
    categories: AnalyticsCategory[];
    version: string;
  };
}

// React Component Types
export interface AnalyticsChartProps {
  data: any;
  type: 'line' | 'bar' | 'pie' | 'area' | 'scatter' | 'radar';
  height?: number;
  responsive?: boolean;
  theme?: 'light' | 'dark';
  interactive?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  animations?: boolean;
  colors?: string[];
}

export interface AnalyticsDashboardProps {
  timeframe: AnalyticsTimeframe;
  categories: AnalyticsCategory[];
  refreshInterval?: number;
  realTime?: boolean;
  compact?: boolean;
  exportEnabled?: boolean;
}

// Hook Types
export interface UseAnalyticsOptions {
  timeframe?: AnalyticsTimeframe;
  categories?: AnalyticsCategory[];
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export interface UseAnalyticsReturn {
  analytics: AnalyticsDashboard | null;
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  exportData: (format: AnalyticsExportData['format']) => Promise<AnalyticsExportData>;
}