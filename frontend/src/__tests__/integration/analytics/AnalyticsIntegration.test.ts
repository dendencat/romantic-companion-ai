/**
 * Integration Tests for Analytics Services
 * Tests the interaction between AnalyticsService and RelationshipInsightsEngine
 */

import { AnalyticsService } from '../../../features/analytics/services/AnalyticsService';
import { RelationshipInsightsEngine } from '../../../features/analytics/services/RelationshipInsightsEngine';
import { 
  VoiceConversationRecord,
  RelationshipMetrics,
  AnalyticsConfig,
  InsightGenerationConfig,
  CompatibilityAnalysis,
  RelationshipInsight,
  TrendData,
} from '../../../features/analytics/types/analytics.types';
import { PersonalityProfile } from '../../../features/personality/types/personality.types';
import { EmotionState } from '../../../features/ai/types/ai.types';

describe('Analytics Integration Tests', () => {
  let analyticsService: AnalyticsService;
  let insightsEngine: RelationshipInsightsEngine;
  let mockPersonality: PersonalityProfile;
  let mockPartnerPersonality: PersonalityProfile;

  beforeEach(() => {
    const analyticsConfig: AnalyticsConfig = {
      trackingEnabled: true,
      realTimeProcessing: true,
      dataRetentionDays: 30,
      privacyMode: false,
      aggregationInterval: 'daily',
    };

    const insightsConfig: InsightGenerationConfig = {
      enablePersonalityAnalysis: true,
      enableEmotionalTracking: true,
      enableCompatibilityScoring: true,
      insightFrequency: 'daily',
      confidenceThreshold: 0.7,
    };

    mockPersonality = {
      id: 'user-personality',
      name: 'User',
      traits: {
        extraversion: 75,
        agreeableness: 80,
        conscientiousness: 70,
        neuroticism: 30,
        openness: 85,
      },
      preferences: {
        communicationStyle: 'warm',
        topicInterests: ['technology', 'art'],
        humorStyle: 'playful',
        intimacyLevel: 'moderate',
      },
      adaptationRules: {
        learningRate: 0.1,
        adaptationThreshold: 0.05,
        maxPersonalityShift: 10,
      },
      version: '1.0.0',
      createdAt: new Date(),
      lastUpdated: new Date(),
    };

    mockPartnerPersonality = {
      id: 'ai-personality',
      name: 'AI Partner',
      traits: {
        extraversion: 70,
        agreeableness: 85,
        conscientiousness: 75,
        neuroticism: 25,
        openness: 90,
      },
      preferences: {
        communicationStyle: 'supportive',
        topicInterests: ['psychology', 'philosophy'],
        humorStyle: 'witty',
        intimacyLevel: 'deep',
      },
      adaptationRules: {
        learningRate: 0.15,
        adaptationThreshold: 0.04,
        maxPersonalityShift: 15,
      },
      version: '1.0.0',
      createdAt: new Date(),
      lastUpdated: new Date(),
    };

    analyticsService = new AnalyticsService(analyticsConfig);
    insightsEngine = new RelationshipInsightsEngine(insightsConfig);
  });

  afterEach(async () => {
    await analyticsService.dispose();
    await insightsEngine.dispose();
  });

  describe('Service Integration', () => {
    it('should integrate analytics data with insights generation', async () => {
      // Create sample conversation data
      const conversations = createSampleConversations();
      
      // Track conversations in analytics service
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      // Get analytics data
      const metrics = await analyticsService.getRelationshipMetrics();
      const trends = await analyticsService.getTrendData('emotional_health', 7);

      // Generate insights using the analytics data
      const insights = await insightsEngine.generateInsights(
        metrics,
        mockPersonality,
        mockPartnerPersonality
      );

      expect(insights).toBeDefined();
      expect(insights.length).toBeGreaterThan(0);
      expect(insights[0].type).toBeDefined();
      expect(insights[0].confidence).toBeGreaterThan(0);
    });

    it('should perform compatibility analysis with real conversation data', async () => {
      // Add conversation data with varied emotional patterns
      const emotionalConversations = createEmotionalConversations();
      
      for (const conversation of emotionalConversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      // Perform compatibility analysis
      const compatibility = await insightsEngine.analyzeCompatibility(
        mockPersonality,
        mockPartnerPersonality,
        { includeConversationHistory: true }
      );

      expect(compatibility).toBeDefined();
      expect(compatibility.overallScore).toBeGreaterThan(0);
      expect(compatibility.overallScore).toBeLessThanOrEqual(1);
      expect(compatibility.dimensionScores).toBeDefined();
      expect(compatibility.strengthAreas.length).toBeGreaterThan(0);
    });

    it('should track relationship progression over time', async () => {
      // Simulate relationship progression with improving metrics
      const progressionData = createProgressionConversations();
      
      for (const conversation of progressionData) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      // Get progression metrics
      const progression = await analyticsService.getRelationshipProgression();
      const weeklyTrends = await analyticsService.getTrendData('relationship_health', 28);

      expect(progression).toBeDefined();
      expect(progression.currentStage).toBeDefined();
      expect(progression.stageProgress).toBeGreaterThan(0);
      expect(weeklyTrends.dataPoints.length).toBeGreaterThan(0);
    });

    it('should generate personalized recommendations', async () => {
      // Add varied conversation data
      const conversations = [
        ...createSampleConversations(),
        ...createEmotionalConversations(),
      ];
      
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      // Generate recommendations
      const recommendations = await insightsEngine.generateRecommendations(
        mockPersonality,
        mockPartnerPersonality,
        { includeActivitySuggestions: true, includeCommunicationTips: true }
      );

      expect(recommendations).toBeDefined();
      expect(recommendations.length).toBeGreaterThan(0);
      expect(recommendations[0].category).toBeDefined();
      expect(recommendations[0].actionItems.length).toBeGreaterThan(0);
    });
  });

  describe('Real-time Analytics', () => {
    it('should process real-time conversation updates', async () => {
      const realtimeHandler = jest.fn();
      analyticsService.onRealtimeUpdate(realtimeHandler);

      // Start real-time conversation
      const conversationId = 'realtime-conversation-1';
      await analyticsService.startConversationTracking(conversationId);

      // Simulate real-time updates
      const updates = [
        { emotion: { primary: 'joy', intensity: 0.8, valence: 0.9, arousal: 0.7 } },
        { emotion: { primary: 'love', intensity: 0.9, valence: 0.9, arousal: 0.6 } },
        { emotion: { primary: 'excitement', intensity: 0.7, valence: 0.8, arousal: 0.9 } },
      ];

      for (const update of updates) {
        await analyticsService.updateConversationMetrics(conversationId, {
          currentEmotion: update.emotion as EmotionState,
          timestamp: new Date(),
        });
      }

      await analyticsService.endConversationTracking(conversationId);

      expect(realtimeHandler).toHaveBeenCalledTimes(updates.length);
    });

    it('should update insights based on real-time data', async () => {
      // Start with baseline insights
      const conversations = createSampleConversations();
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      const initialInsights = await insightsEngine.generateInsights(
        await analyticsService.getRelationshipMetrics(),
        mockPersonality,
        mockPartnerPersonality
      );

      // Add significant new conversation data
      const significantConversation = createHighImpactConversation();
      await analyticsService.trackVoiceConversation(significantConversation);

      // Generate updated insights
      const updatedInsights = await insightsEngine.generateInsights(
        await analyticsService.getRelationshipMetrics(),
        mockPersonality,
        mockPartnerPersonality
      );

      expect(updatedInsights.length).toBeGreaterThanOrEqual(initialInsights.length);
      
      // Should detect the significant change
      const hasNewInsight = updatedInsights.some(insight => 
        !initialInsights.some(initial => initial.id === insight.id)
      );
      expect(hasNewInsight).toBe(true);
    });
  });

  describe('Data Consistency', () => {
    it('should maintain consistency between analytics and insights', async () => {
      const conversations = createSampleConversations();
      
      // Track all conversations
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      // Get analytics metrics
      const metrics = await analyticsService.getRelationshipMetrics();
      const conversationStats = await analyticsService.getConversationStatistics();

      // Generate insights
      const insights = await insightsEngine.generateInsights(
        metrics,
        mockPersonality,
        mockPartnerPersonality
      );

      // Verify consistency
      expect(conversationStats.totalConversations).toBe(conversations.length);
      
      // Insights should reference metrics that exist in analytics
      insights.forEach(insight => {
        if (insight.dataSource) {
          expect(insight.dataSource).toBeDefined();
        }
      });
    });

    it('should handle concurrent analytics operations', async () => {
      const conversations = createLargeConversationDataset();
      
      // Process conversations concurrently
      const trackingPromises = conversations.map(conversation => 
        analyticsService.trackVoiceConversation(conversation)
      );

      await Promise.all(trackingPromises);

      // Verify all data was processed correctly
      const metrics = await analyticsService.getRelationshipMetrics();
      const stats = await analyticsService.getConversationStatistics();

      expect(stats.totalConversations).toBe(conversations.length);
      expect(metrics.connectionStrength).toBeGreaterThan(0);
    });
  });

  describe('Performance Integration', () => {
    it('should handle large datasets efficiently', async () => {
      const largeDataset = createLargeConversationDataset();
      
      const startTime = Date.now();
      
      // Process large dataset
      for (const conversation of largeDataset) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      // Generate insights for large dataset
      const insights = await insightsEngine.generateInsights(
        await analyticsService.getRelationshipMetrics(),
        mockPersonality,
        mockPartnerPersonality
      );

      const endTime = Date.now();
      const processingTime = endTime - startTime;

      // Should complete within reasonable time (adjust threshold as needed)
      expect(processingTime).toBeLessThan(10000); // 10 seconds
      expect(insights.length).toBeGreaterThan(0);
    });

    it('should optimize memory usage during processing', async () => {
      const conversations = createLargeConversationDataset();
      
      // Monitor memory usage (simplified)
      const initialMemory = process.memoryUsage();
      
      // Process data in chunks to test memory optimization
      const chunkSize = 10;
      for (let i = 0; i < conversations.length; i += chunkSize) {
        const chunk = conversations.slice(i, i + chunkSize);
        
        for (const conversation of chunk) {
          await analyticsService.trackVoiceConversation(conversation);
        }
        
        // Trigger garbage collection opportunity
        if (global.gc) {
          global.gc();
        }
      }

      const finalMemory = process.memoryUsage();
      
      // Memory usage should not grow excessively
      const memoryGrowth = finalMemory.heapUsed - initialMemory.heapUsed;
      expect(memoryGrowth).toBeLessThan(100 * 1024 * 1024); // Less than 100MB growth
    });
  });

  // Helper functions to create test data
  function createSampleConversations(): VoiceConversationRecord[] {
    return [
      {
        id: 'conv-1',
        startTime: new Date(Date.now() - 86400000), // 1 day ago
        endTime: new Date(Date.now() - 86400000 + 1800000), // 30 minutes
        duration: 1800000,
        messageCount: 25,
        emotions: [
          { primary: 'joy', intensity: 0.8, valence: 0.9, arousal: 0.7 },
          { primary: 'love', intensity: 0.7, valence: 0.8, arousal: 0.5 },
        ],
        topics: ['daily_life', 'future_plans'],
        qualityScore: 85,
        intimacyLevel: 7,
        conflictLevel: 1,
        satisfactionRating: 9,
        metadata: {
          voiceClarity: 0.9,
          emotionalRange: 0.8,
          conversationFlow: 0.85,
        },
      },
      {
        id: 'conv-2',
        startTime: new Date(Date.now() - 43200000), // 12 hours ago
        endTime: new Date(Date.now() - 43200000 + 2400000), // 40 minutes
        duration: 2400000,
        messageCount: 32,
        emotions: [
          { primary: 'excitement', intensity: 0.9, valence: 0.9, arousal: 0.8 },
          { primary: 'gratitude', intensity: 0.8, valence: 0.8, arousal: 0.4 },
        ],
        topics: ['shared_interests', 'memories'],
        qualityScore: 92,
        intimacyLevel: 8,
        conflictLevel: 0,
        satisfactionRating: 10,
        metadata: {
          voiceClarity: 0.95,
          emotionalRange: 0.9,
          conversationFlow: 0.9,
        },
      },
    ];
  }

  function createEmotionalConversations(): VoiceConversationRecord[] {
    const emotions: EmotionState[] = [
      { primary: 'joy', intensity: 0.9, valence: 0.9, arousal: 0.8 },
      { primary: 'sadness', intensity: 0.6, valence: -0.7, arousal: 0.3 },
      { primary: 'love', intensity: 0.95, valence: 0.9, arousal: 0.6 },
      { primary: 'surprise', intensity: 0.7, valence: 0.5, arousal: 0.8 },
    ];

    return emotions.map((emotion, index) => ({
      id: `emotional-conv-${index}`,
      startTime: new Date(Date.now() - (index + 1) * 3600000),
      endTime: new Date(Date.now() - (index + 1) * 3600000 + 1200000),
      duration: 1200000,
      messageCount: 15 + index * 5,
      emotions: [emotion],
      topics: ['emotions', 'feelings'],
      qualityScore: 80 + index * 3,
      intimacyLevel: 6 + index,
      conflictLevel: emotion.valence < 0 ? 3 : 0,
      satisfactionRating: emotion.valence > 0 ? 8 + index : 5,
      metadata: {
        voiceClarity: 0.8 + index * 0.05,
        emotionalRange: emotion.intensity,
        conversationFlow: 0.8,
      },
    }));
  }

  function createProgressionConversations(): VoiceConversationRecord[] {
    const stages = ['initial', 'building', 'deepening', 'intimate'];
    
    return stages.map((stage, index) => ({
      id: `progression-${stage}`,
      startTime: new Date(Date.now() - (stages.length - index) * 86400000),
      endTime: new Date(Date.now() - (stages.length - index) * 86400000 + (index + 1) * 600000),
      duration: (index + 1) * 600000,
      messageCount: 10 + index * 10,
      emotions: [
        { primary: 'joy', intensity: 0.6 + index * 0.1, valence: 0.7 + index * 0.075, arousal: 0.6 }
      ],
      topics: [`stage_${stage}`],
      qualityScore: 70 + index * 7,
      intimacyLevel: 3 + index * 2,
      conflictLevel: Math.max(0, 2 - index),
      satisfactionRating: 6 + index * 1.5,
      metadata: {
        voiceClarity: 0.8 + index * 0.05,
        emotionalRange: 0.6 + index * 0.1,
        conversationFlow: 0.7 + index * 0.075,
      },
    }));
  }

  function createHighImpactConversation(): VoiceConversationRecord {
    return {
      id: 'high-impact-conversation',
      startTime: new Date(Date.now() - 3600000),
      endTime: new Date(Date.now() - 600000),
      duration: 3000000, // 50 minutes - long conversation
      messageCount: 75,
      emotions: [
        { primary: 'love', intensity: 0.95, valence: 0.95, arousal: 0.7 },
        { primary: 'joy', intensity: 0.9, valence: 0.9, arousal: 0.8 },
        { primary: 'gratitude', intensity: 0.85, valence: 0.9, arousal: 0.4 },
      ],
      topics: ['milestone', 'deep_connection', 'future_commitment'],
      qualityScore: 98,
      intimacyLevel: 10,
      conflictLevel: 0,
      satisfactionRating: 10,
      metadata: {
        voiceClarity: 0.98,
        emotionalRange: 0.95,
        conversationFlow: 0.95,
        significanceMarkers: ['first_love_declaration', 'future_plans_discussion'],
      },
    };
  }

  function createLargeConversationDataset(): VoiceConversationRecord[] {
    const dataset: VoiceConversationRecord[] = [];
    const emotionTypes = ['joy', 'love', 'excitement', 'gratitude', 'peace'];
    
    for (let i = 0; i < 50; i++) {
      const emotion = emotionTypes[i % emotionTypes.length];
      dataset.push({
        id: `large-dataset-${i}`,
        startTime: new Date(Date.now() - i * 3600000),
        endTime: new Date(Date.now() - i * 3600000 + 900000),
        duration: 900000,
        messageCount: 15 + (i % 20),
        emotions: [
          { primary: emotion as any, intensity: 0.5 + (i % 5) * 0.1, valence: 0.6, arousal: 0.5 }
        ],
        topics: [`topic_${i % 10}`],
        qualityScore: 75 + (i % 20),
        intimacyLevel: 5 + (i % 6),
        conflictLevel: i % 7 === 0 ? 2 : 0,
        satisfactionRating: 7 + (i % 4),
        metadata: {
          voiceClarity: 0.8 + (i % 10) * 0.02,
          emotionalRange: 0.7 + (i % 8) * 0.025,
          conversationFlow: 0.75 + (i % 6) * 0.04,
        },
      });
    }
    
    return dataset;
  }
});