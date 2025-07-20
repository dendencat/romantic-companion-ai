/**
 * Performance Tests for Analytics Features
 * Tests data processing, visualization rendering, and real-time updates performance
 */

import { performance } from 'perf_hooks';
import { AnalyticsService } from '../../features/analytics/services/AnalyticsService';
import { RelationshipInsightsEngine } from '../../features/analytics/services/RelationshipInsightsEngine';
import { 
  AnalyticsConfig, 
  InsightGenerationConfig,
  VoiceConversationRecord,
  RelationshipMetrics 
} from '../../features/analytics/types/analytics.types';
import { PersonalityProfile } from '../../features/personality/types/personality.types';

describe('Analytics Performance Tests', () => {
  let analyticsService: AnalyticsService;
  let insightsEngine: RelationshipInsightsEngine;
  let mockPersonality: PersonalityProfile;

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
      id: 'perf-test-personality',
      name: 'Performance Test User',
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

    analyticsService = new AnalyticsService(analyticsConfig);
    insightsEngine = new RelationshipInsightsEngine(insightsConfig);
  });

  afterEach(async () => {
    await analyticsService.dispose();
    await insightsEngine.dispose();
  });

  describe('Data Processing Performance', () => {
    it('should process large conversation datasets efficiently', async () => {
      const conversationCount = 1000;
      const conversations = generateLargeConversationDataset(conversationCount);

      const startTime = performance.now();

      // Process all conversations
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      const endTime = performance.now();
      const processingTime = endTime - startTime;

      // Should process 1000 conversations in under 5 seconds
      expect(processingTime).toBeLessThan(5000);
      
      const avgTimePerConversation = processingTime / conversationCount;
      expect(avgTimePerConversation).toBeLessThan(5); // 5ms per conversation
    });

    it('should handle real-time data updates efficiently', async () => {
      const updateCount = 100;
      const updates: number[] = [];

      // Start real-time tracking
      const conversationId = 'realtime-perf-test';
      await analyticsService.startConversationTracking(conversationId);

      const startTime = performance.now();

      // Simulate rapid real-time updates
      for (let i = 0; i < updateCount; i++) {
        const updateStart = performance.now();
        
        await analyticsService.updateConversationMetrics(conversationId, {
          currentEmotion: {
            primary: 'joy',
            intensity: 0.5 + Math.random() * 0.5,
            valence: Math.random(),
            arousal: Math.random(),
          },
          timestamp: new Date(),
        });

        const updateEnd = performance.now();
        updates.push(updateEnd - updateStart);
      }

      const endTime = performance.now();
      const totalTime = endTime - startTime;

      await analyticsService.endConversationTracking(conversationId);

      // Total processing should be efficient
      expect(totalTime).toBeLessThan(2000); // 2 seconds for 100 updates

      // Individual updates should be fast
      const avgUpdateTime = updates.reduce((a, b) => a + b, 0) / updates.length;
      expect(avgUpdateTime).toBeLessThan(20); // 20ms per update

      // 95th percentile should be reasonable
      const sorted = updates.sort((a, b) => a - b);
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      expect(p95).toBeLessThan(50); // 50ms for 95% of updates
    });

    it('should efficiently aggregate metrics across timeframes', async () => {
      // Generate historical data across multiple timeframes
      const conversations = generateHistoricalConversations(30); // 30 days
      
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      const timeframes = ['7_days', '30_days', '90_days'] as const;
      const metrics = ['connectionStrength', 'trustLevel', 'intimacyScore'] as const;

      const startTime = performance.now();

      // Test aggregation across different timeframes
      for (const timeframe of timeframes) {
        for (const metric of metrics) {
          const trendData = await analyticsService.getTrendData(metric, timeframe);
          expect(trendData.dataPoints.length).toBeGreaterThan(0);
        }
      }

      const endTime = performance.now();
      const aggregationTime = endTime - startTime;

      // Aggregation across multiple timeframes should be fast
      expect(aggregationTime).toBeLessThan(1000); // 1 second
    });

    it('should handle concurrent analytics operations', async () => {
      const concurrentOperations = 10;
      const conversations = generateLargeConversationDataset(50);

      const startTime = performance.now();

      // Run multiple analytics operations concurrently
      const promises = Array.from({ length: concurrentOperations }, async (_, index) => {
        const conversationSubset = conversations.slice(index * 5, (index + 1) * 5);
        
        for (const conversation of conversationSubset) {
          await analyticsService.trackVoiceConversation(conversation);
        }

        // Generate insights concurrently
        const metrics = await analyticsService.getRelationshipMetrics();
        return await insightsEngine.generateInsights(metrics, mockPersonality, mockPersonality);
      });

      const results = await Promise.all(promises);

      const endTime = performance.now();
      const totalTime = endTime - startTime;

      // Concurrent operations should complete efficiently
      expect(totalTime).toBeLessThan(3000); // 3 seconds

      // All operations should succeed
      expect(results.length).toBe(concurrentOperations);
      results.forEach(insights => {
        expect(insights).toBeDefined();
        expect(Array.isArray(insights)).toBe(true);
      });
    });
  });

  describe('Insights Generation Performance', () => {
    it('should generate insights efficiently for large datasets', async () => {
      // Generate substantial conversation history
      const conversations = generateLargeConversationDataset(500);
      
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      const metrics = await analyticsService.getRelationshipMetrics();

      const startTime = performance.now();

      // Generate comprehensive insights
      const insights = await insightsEngine.generateInsights(
        metrics,
        mockPersonality,
        mockPersonality
      );

      const endTime = performance.now();
      const generationTime = endTime - startTime;

      // Insight generation should be fast even with large datasets
      expect(generationTime).toBeLessThan(2000); // 2 seconds
      expect(insights.length).toBeGreaterThan(0);
    });

    it('should efficiently perform compatibility analysis', async () => {
      const personalityVariations = generatePersonalityVariations(20);

      const startTime = performance.now();

      // Test compatibility analysis with multiple personalities
      for (const personality of personalityVariations) {
        const compatibility = await insightsEngine.analyzeCompatibility(
          mockPersonality,
          personality,
          { includeConversationHistory: true }
        );
        
        expect(compatibility.overallScore).toBeGreaterThanOrEqual(0);
        expect(compatibility.overallScore).toBeLessThanOrEqual(1);
      }

      const endTime = performance.now();
      const analysisTime = endTime - startTime;

      // Compatibility analysis should be efficient
      expect(analysisTime).toBeLessThan(1000); // 1 second for 20 analyses
      
      const avgTimePerAnalysis = analysisTime / personalityVariations.length;
      expect(avgTimePerAnalysis).toBeLessThan(50); // 50ms per analysis
    });

    it('should optimize recommendation generation performance', async () => {
      const conversations = generateVariedConversations(100);
      
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      const personalityPairs = generatePersonalityPairs(10);

      const startTime = performance.now();

      // Generate recommendations for multiple personality combinations
      for (const [user, partner] of personalityPairs) {
        const recommendations = await insightsEngine.generateRecommendations(
          user,
          partner,
          {
            includeActivitySuggestions: true,
            includeCommunicationTips: true,
            includeConflictResolution: true,
          }
        );
        
        expect(recommendations.length).toBeGreaterThan(0);
      }

      const endTime = performance.now();
      const recommendationTime = endTime - startTime;

      // Recommendation generation should be efficient
      expect(recommendationTime).toBeLessThan(2000); // 2 seconds for 10 pairs
    });
  });

  describe('Memory and Resource Management', () => {
    it('should manage memory efficiently during large-scale processing', async () => {
      const initialMemory = process.memoryUsage();
      const batchSize = 100;
      const batchCount = 10;

      for (let batch = 0; batch < batchCount; batch++) {
        const conversations = generateLargeConversationDataset(batchSize);
        
        for (const conversation of conversations) {
          await analyticsService.trackVoiceConversation(conversation);
        }

        // Force garbage collection if available
        if (global.gc) {
          global.gc();
        }

        // Check memory usage periodically
        const currentMemory = process.memoryUsage();
        const memoryIncrease = currentMemory.heapUsed - initialMemory.heapUsed;
        
        // Memory shouldn't grow excessively
        expect(memoryIncrease).toBeLessThan(100 * 1024 * 1024); // 100MB
      }

      const finalMemory = process.memoryUsage();
      const totalMemoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
      
      // Final memory increase should be reasonable
      expect(totalMemoryIncrease).toBeLessThan(150 * 1024 * 1024); // 150MB
    });

    it('should efficiently clean up resources', async () => {
      const services = Array.from({ length: 20 }, () => {
        const service = new AnalyticsService({
          trackingEnabled: true,
          realTimeProcessing: true,
          dataRetentionDays: 30,
          privacyMode: false,
          aggregationInterval: 'daily',
        });
        
        // Simulate some activity
        service.trackVoiceConversation(generateMockConversation());
        
        return service;
      });

      const startTime = performance.now();

      // Dispose all services
      await Promise.all(services.map(service => service.dispose()));

      const endTime = performance.now();
      const disposalTime = endTime - startTime;

      // Disposal should be fast
      expect(disposalTime).toBeLessThan(1000); // 1 second
    });
  });

  describe('Data Visualization Performance', () => {
    it('should efficiently prepare chart data for large datasets', async () => {
      const conversations = generateTimeSeriesConversations(1000, 365); // 1000 conversations over 365 days
      
      for (const conversation of conversations) {
        await analyticsService.trackVoiceConversation(conversation);
      }

      const metrics = ['connectionStrength', 'trustLevel', 'intimacyScore', 'communicationQuality'];
      const timeframes = ['30_days', '90_days', '365_days'] as const;

      const startTime = performance.now();

      // Generate chart data for multiple metrics and timeframes
      for (const timeframe of timeframes) {
        for (const metric of metrics) {
          const trendData = await analyticsService.getTrendData(metric as any, timeframe);
          
          // Verify data is properly aggregated for visualization
          expect(trendData.dataPoints.length).toBeGreaterThan(0);
          expect(trendData.dataPoints.length).toBeLessThan(500); // Reasonable for charts
        }
      }

      const endTime = performance.now();
      const preparationTime = endTime - startTime;

      // Chart data preparation should be efficient
      expect(preparationTime).toBeLessThan(2000); // 2 seconds
    });

    it('should optimize real-time chart updates', async () => {
      const updateCount = 50;
      const updateTimes: number[] = [];

      const conversationId = 'chart-update-test';
      await analyticsService.startConversationTracking(conversationId);

      for (let i = 0; i < updateCount; i++) {
        const updateStart = performance.now();

        // Update metrics
        await analyticsService.updateConversationMetrics(conversationId, {
          currentEmotion: {
            primary: 'joy',
            intensity: 0.5 + Math.random() * 0.5,
            valence: Math.random(),
            arousal: Math.random(),
          },
          timestamp: new Date(),
        });

        // Get updated trend data (simulating chart update)
        await analyticsService.getTrendData('connectionStrength', '7_days');

        const updateEnd = performance.now();
        updateTimes.push(updateEnd - updateStart);
      }

      await analyticsService.endConversationTracking(conversationId);

      // Real-time updates should be consistently fast
      const avgUpdateTime = updateTimes.reduce((a, b) => a + b, 0) / updateTimes.length;
      expect(avgUpdateTime).toBeLessThan(100); // 100ms per update

      // Check for consistent performance
      const maxUpdateTime = Math.max(...updateTimes);
      expect(maxUpdateTime).toBeLessThan(500); // No update should take more than 500ms
    });
  });
});

// Helper functions for generating test data
function generateLargeConversationDataset(count: number): VoiceConversationRecord[] {
  return Array.from({ length: count }, (_, i) => generateMockConversation(i));
}

function generateMockConversation(index: number = 0): VoiceConversationRecord {
  const emotions = ['joy', 'love', 'excitement', 'gratitude', 'peace'];
  const topics = ['daily_life', 'future_plans', 'memories', 'feelings', 'dreams'];

  return {
    id: `conversation-${index}`,
    startTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random within 30 days
    endTime: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000 + Math.random() * 60 * 60 * 1000), // 1 hour later
    duration: 600000 + Math.random() * 3000000, // 10 minutes to 1 hour
    messageCount: 10 + Math.floor(Math.random() * 40),
    emotions: [
      {
        primary: emotions[Math.floor(Math.random() * emotions.length)] as any,
        intensity: 0.3 + Math.random() * 0.7,
        valence: Math.random() * 2 - 1,
        arousal: Math.random(),
      },
    ],
    topics: [topics[Math.floor(Math.random() * topics.length)]],
    qualityScore: 60 + Math.random() * 40,
    intimacyLevel: 1 + Math.floor(Math.random() * 10),
    conflictLevel: Math.floor(Math.random() * 5),
    satisfactionRating: 5 + Math.random() * 5,
    metadata: {
      voiceClarity: 0.7 + Math.random() * 0.3,
      emotionalRange: Math.random(),
      conversationFlow: 0.6 + Math.random() * 0.4,
    },
  };
}

function generateHistoricalConversations(days: number): VoiceConversationRecord[] {
  const conversations: VoiceConversationRecord[] = [];
  
  for (let day = 0; day < days; day++) {
    const conversationsPerDay = 1 + Math.floor(Math.random() * 3); // 1-3 conversations per day
    
    for (let conv = 0; conv < conversationsPerDay; conv++) {
      const conversation = generateMockConversation();
      conversation.startTime = new Date(Date.now() - day * 24 * 60 * 60 * 1000);
      conversation.endTime = new Date(conversation.startTime.getTime() + conversation.duration);
      conversations.push(conversation);
    }
  }
  
  return conversations;
}

function generatePersonalityVariations(count: number): PersonalityProfile[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `personality-${i}`,
    name: `Test Personality ${i}`,
    traits: {
      extraversion: Math.random() * 100,
      agreeableness: Math.random() * 100,
      conscientiousness: Math.random() * 100,
      neuroticism: Math.random() * 100,
      openness: Math.random() * 100,
    },
    preferences: {
      communicationStyle: ['warm', 'analytical', 'supportive'][Math.floor(Math.random() * 3)] as any,
      topicInterests: ['technology', 'art', 'psychology'],
      humorStyle: ['playful', 'witty', 'gentle'][Math.floor(Math.random() * 3)] as any,
      intimacyLevel: ['light', 'moderate', 'deep'][Math.floor(Math.random() * 3)] as any,
    },
    adaptationRules: {
      learningRate: 0.05 + Math.random() * 0.15,
      adaptationThreshold: 0.02 + Math.random() * 0.08,
      maxPersonalityShift: 5 + Math.random() * 15,
    },
    version: '1.0.0',
    createdAt: new Date(),
    lastUpdated: new Date(),
  }));
}

function generatePersonalityPairs(count: number): Array<[PersonalityProfile, PersonalityProfile]> {
  const personalities = generatePersonalityVariations(count * 2);
  
  return Array.from({ length: count }, (_, i) => [
    personalities[i * 2],
    personalities[i * 2 + 1],
  ]);
}

function generateVariedConversations(count: number): VoiceConversationRecord[] {
  const emotionTypes = ['joy', 'love', 'excitement', 'gratitude', 'peace', 'sadness', 'frustration'];
  const qualityLevels = [0.3, 0.5, 0.7, 0.8, 0.9];
  
  return Array.from({ length: count }, (_, i) => {
    const conversation = generateMockConversation(i);
    
    // Add variety
    conversation.emotions = [
      {
        primary: emotionTypes[i % emotionTypes.length] as any,
        intensity: qualityLevels[i % qualityLevels.length],
        valence: (i % 2 === 0) ? Math.random() : -Math.random(),
        arousal: Math.random(),
      },
    ];
    
    conversation.qualityScore = qualityLevels[i % qualityLevels.length] * 100;
    
    return conversation;
  });
}

function generateTimeSeriesConversations(count: number, daySpan: number): VoiceConversationRecord[] {
  return Array.from({ length: count }, (_, i) => {
    const conversation = generateMockConversation(i);
    const dayOffset = Math.floor((i / count) * daySpan);
    
    conversation.startTime = new Date(Date.now() - dayOffset * 24 * 60 * 60 * 1000);
    conversation.endTime = new Date(conversation.startTime.getTime() + conversation.duration);
    
    return conversation;
  });
}