/**
 * Performance Tests for Voice Features
 * Tests voice recognition, synthesis, and audio processing performance
 */

import { performance } from 'perf_hooks';
import { SpeechRecognitionService } from '../../features/voice/services/SpeechRecognitionService';
import { VoiceSynthesisService } from '../../features/voice/services/VoiceSynthesisService';
import { VoiceRecognitionConfig, VoiceSynthesisConfig } from '../../features/voice/types/voice.types';
import { PersonalityProfile } from '../../features/personality/types/personality.types';

// Mock Web APIs for performance testing
global.AudioContext = jest.fn(() => ({
  createAnalyser: jest.fn(() => ({
    frequencyBinCount: 1024,
    getByteFrequencyData: jest.fn(),
    connect: jest.fn(),
    disconnect: jest.fn(),
  })),
  createMediaStreamSource: jest.fn(() => ({
    connect: jest.fn(),
    disconnect: jest.fn(),
  })),
  close: jest.fn(),
  state: 'running',
})) as any;

global.navigator.mediaDevices = {
  getUserMedia: jest.fn(() => Promise.resolve({
    getTracks: () => [{ stop: jest.fn() }],
  })),
} as any;

const mockSpeechRecognition = {
  start: jest.fn(),
  stop: jest.fn(),
  abort: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  continuous: false,
  interimResults: false,
  lang: 'en-US',
};

global.SpeechRecognition = jest.fn(() => mockSpeechRecognition) as any;
global.webkitSpeechRecognition = jest.fn(() => mockSpeechRecognition) as any;

global.speechSynthesis = {
  speak: jest.fn(),
  cancel: jest.fn(),
  getVoices: jest.fn(() => []),
  speaking: false,
  pending: false,
  paused: false,
} as any;

global.SpeechSynthesisUtterance = jest.fn() as any;

describe('Voice Performance Tests', () => {
  let recognitionService: SpeechRecognitionService;
  let synthesisService: VoiceSynthesisService;
  let mockPersonality: PersonalityProfile;

  beforeEach(() => {
    const recognitionConfig: VoiceRecognitionConfig = {
      language: 'en-US',
      continuous: true,
      interimResults: true,
      maxAlternatives: 3,
      confidenceThreshold: 0.7,
      noiseReduction: true,
      echoCancellation: true,
      autoGainControl: true,
    };

    const synthesisConfig: VoiceSynthesisConfig = {
      language: 'en-US',
      rate: 1.0,
      pitch: 1.0,
      volume: 0.8,
      personalityMatching: true,
      emotionalInflection: true,
    };

    mockPersonality = {
      id: 'perf-test-personality',
      name: 'Performance Test AI',
      traits: {
        extraversion: 75,
        agreeableness: 80,
        conscientiousness: 70,
        neuroticism: 30,
        openness: 85,
      },
      preferences: {
        communicationStyle: 'warm',
        topicInterests: ['technology'],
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

    recognitionService = new SpeechRecognitionService(recognitionConfig);
    synthesisService = new VoiceSynthesisService(synthesisConfig, mockPersonality);
  });

  afterEach(() => {
    recognitionService.dispose();
    synthesisService.dispose();
  });

  describe('Voice Recognition Performance', () => {
    it('should initialize speech recognition within performance threshold', async () => {
      const startTime = performance.now();
      
      await recognitionService.startRecognition();
      
      const endTime = performance.now();
      const initializationTime = endTime - startTime;
      
      expect(initializationTime).toBeLessThan(500); // 500ms max initialization
      expect(recognitionService.getCurrentState()).toBe('listening');
    });

    it('should handle high-frequency recognition events efficiently', async () => {
      const eventCount = 100;
      const results: number[] = [];
      
      recognitionService.onResult((result) => {
        results.push(Date.now());
      });

      const startTime = performance.now();
      
      // Simulate rapid-fire recognition events
      for (let i = 0; i < eventCount; i++) {
        const mockResult = {
          transcript: `Test message ${i}`,
          confidence: 0.9,
          isFinal: i % 10 === 0,
          duration: 1000,
          timestamp: new Date().toISOString(),
        };
        
        // Trigger result handler
        (recognitionService as any).handleResult(mockResult);
      }

      const endTime = performance.now();
      const processingTime = endTime - startTime;
      
      expect(processingTime).toBeLessThan(1000); // 1 second for 100 events
      expect(results.length).toBe(eventCount);
      
      // Check for consistent processing times
      const avgTimePerEvent = processingTime / eventCount;
      expect(avgTimePerEvent).toBeLessThan(10); // 10ms per event
    });

    it('should maintain performance under memory pressure', async () => {
      const largeDataSet = Array.from({ length: 1000 }, (_, i) => ({
        transcript: `Large dataset message ${i} with substantial content to test memory usage and processing efficiency`,
        confidence: 0.8 + Math.random() * 0.2,
        isFinal: true,
        duration: 2000 + Math.random() * 1000,
        timestamp: new Date().toISOString(),
      }));

      const startMemory = process.memoryUsage();
      const startTime = performance.now();

      // Process large dataset
      for (const data of largeDataSet) {
        (recognitionService as any).handleResult(data);
      }

      const endTime = performance.now();
      const endMemory = process.memoryUsage();

      const processingTime = endTime - startTime;
      const memoryIncrease = endMemory.heapUsed - startMemory.heapUsed;

      expect(processingTime).toBeLessThan(5000); // 5 seconds for 1000 items
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // 50MB max increase
    });

    it('should optimize audio processing performance', async () => {
      const mockAudioData = new Uint8Array(1024).fill(128);
      const processingRounds = 100;

      const startTime = performance.now();

      for (let i = 0; i < processingRounds; i++) {
        // Simulate real-time audio processing
        (recognitionService as any).processAudioData({
          inputVolume: 0.5,
          frequency: mockAudioData,
          quality: 'good',
          isVoiceActive: true,
        });
      }

      const endTime = performance.now();
      const processingTime = endTime - startTime;

      // Should process 100 audio frames in less than 1 second
      expect(processingTime).toBeLessThan(1000);
      
      // Each frame should process in under 10ms for real-time performance
      const avgTimePerFrame = processingTime / processingRounds;
      expect(avgTimePerFrame).toBeLessThan(10);
    });
  });

  describe('Voice Synthesis Performance', () => {
    it('should synthesize speech with minimal latency', async () => {
      const testTexts = [
        'Hello there!',
        'How are you doing today?',
        'This is a longer sentence to test synthesis performance with more content.',
        'A very long sentence that contains multiple clauses and should test the synthesis engine\'s ability to handle complex text efficiently without performance degradation.',
      ];

      for (const text of testTexts) {
        const startTime = performance.now();
        
        await synthesisService.speak(text, { priority: 'normal' });
        
        const endTime = performance.now();
        const synthesisLatency = endTime - startTime;
        
        // Synthesis should start within 200ms
        expect(synthesisLatency).toBeLessThan(200);
      }
    });

    it('should handle concurrent synthesis requests efficiently', async () => {
      const concurrentRequests = 10;
      const promises: Promise<void>[] = [];

      const startTime = performance.now();

      for (let i = 0; i < concurrentRequests; i++) {
        const promise = synthesisService.speak(`Concurrent message ${i}`, {
          priority: 'normal',
        });
        promises.push(promise);
      }

      await Promise.all(promises);

      const endTime = performance.now();
      const totalTime = endTime - startTime;

      // All requests should complete within 2 seconds
      expect(totalTime).toBeLessThan(2000);
    });

    it('should optimize personality matching performance', async () => {
      const personalityVariations = Array.from({ length: 50 }, (_, i) => ({
        ...mockPersonality,
        id: `personality-${i}`,
        traits: {
          extraversion: Math.random() * 100,
          agreeableness: Math.random() * 100,
          conscientiousness: Math.random() * 100,
          neuroticism: Math.random() * 100,
          openness: Math.random() * 100,
        },
      }));

      const startTime = performance.now();

      for (const personality of personalityVariations) {
        synthesisService.updatePersonality(personality);
        const selectedVoice = synthesisService.selectPersonalityMatchedVoice();
        expect(selectedVoice).toBeDefined();
      }

      const endTime = performance.now();
      const processingTime = endTime - startTime;

      // 50 personality matches should complete in under 500ms
      expect(processingTime).toBeLessThan(500);
      
      const avgTimePerMatch = processingTime / personalityVariations.length;
      expect(avgTimePerMatch).toBeLessThan(10); // 10ms per personality match
    });

    it('should maintain performance with emotional inflection processing', async () => {
      const emotions = [
        { primary: 'joy', intensity: 0.9, valence: 0.8, arousal: 0.7 },
        { primary: 'sadness', intensity: 0.6, valence: -0.7, arousal: 0.3 },
        { primary: 'love', intensity: 0.95, valence: 0.9, arousal: 0.6 },
        { primary: 'excitement', intensity: 0.8, valence: 0.7, arousal: 0.9 },
        { primary: 'gratitude', intensity: 0.7, valence: 0.8, arousal: 0.4 },
      ];

      const text = 'This is a test message for emotional inflection processing.';
      const iterations = 20;

      const startTime = performance.now();

      for (let i = 0; i < iterations; i++) {
        const emotion = emotions[i % emotions.length];
        await synthesisService.speak(text, {
          emotion: emotion as any,
          priority: 'normal',
        });
      }

      const endTime = performance.now();
      const processingTime = endTime - startTime;

      // Emotional processing should add minimal overhead
      expect(processingTime).toBeLessThan(2000); // 2 seconds for 20 iterations
      
      const avgTimePerEmotion = processingTime / iterations;
      expect(avgTimePerEmotion).toBeLessThan(100); // 100ms per emotional synthesis
    });
  });

  describe('Memory and Resource Management', () => {
    it('should prevent memory leaks during extended use', async () => {
      const initialMemory = process.memoryUsage();
      const cycleCount = 100;

      for (let cycle = 0; cycle < cycleCount; cycle++) {
        // Start recognition
        await recognitionService.startRecognition();
        
        // Process some results
        for (let i = 0; i < 10; i++) {
          (recognitionService as any).handleResult({
            transcript: `Cycle ${cycle} message ${i}`,
            confidence: 0.9,
            isFinal: true,
            duration: 1000,
            timestamp: new Date().toISOString(),
          });
        }

        // Stop recognition
        recognitionService.stopRecognition();

        // Synthesize response
        await synthesisService.speak(`Response for cycle ${cycle}`, { priority: 'normal' });

        // Force garbage collection if available
        if (global.gc) {
          global.gc();
        }
      }

      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;

      // Memory increase should be minimal after 100 cycles
      expect(memoryIncrease).toBeLessThan(20 * 1024 * 1024); // 20MB max increase
    });

    it('should handle rapid start/stop cycles efficiently', async () => {
      const cycleCount = 50;
      const startTime = performance.now();

      for (let i = 0; i < cycleCount; i++) {
        await recognitionService.startRecognition();
        await new Promise(resolve => setTimeout(resolve, 10)); // Brief activity
        recognitionService.stopRecognition();
      }

      const endTime = performance.now();
      const totalTime = endTime - startTime;

      // 50 start/stop cycles should complete quickly
      expect(totalTime).toBeLessThan(3000); // 3 seconds
      
      const avgTimePerCycle = totalTime / cycleCount;
      expect(avgTimePerCycle).toBeLessThan(60); // 60ms per cycle
    });

    it('should optimize resource cleanup on disposal', async () => {
      const services = Array.from({ length: 20 }, () => {
        const service = new SpeechRecognitionService();
        service.startRecognition();
        return service;
      });

      const startTime = performance.now();

      // Dispose all services
      services.forEach(service => service.dispose());

      const endTime = performance.now();
      const disposalTime = endTime - startTime;

      // Disposal should be fast
      expect(disposalTime).toBeLessThan(500); // 500ms for 20 services

      const avgDisposalTime = disposalTime / services.length;
      expect(avgDisposalTime).toBeLessThan(25); // 25ms per service
    });
  });

  describe('Scalability and Load Testing', () => {
    it('should handle multiple simultaneous recognition sessions', async () => {
      const sessionCount = 5;
      const services = Array.from({ length: sessionCount }, () => 
        new SpeechRecognitionService()
      );

      const startTime = performance.now();

      // Start all sessions simultaneously
      const startPromises = services.map(service => service.startRecognition());
      await Promise.all(startPromises);

      // Simulate activity on all sessions
      for (let round = 0; round < 10; round++) {
        services.forEach((service, index) => {
          (service as any).handleResult({
            transcript: `Session ${index} round ${round}`,
            confidence: 0.8,
            isFinal: true,
            duration: 1000,
            timestamp: new Date().toISOString(),
          });
        });
      }

      // Stop all sessions
      services.forEach(service => service.stopRecognition());

      const endTime = performance.now();
      const totalTime = endTime - startTime;

      // Multiple sessions should not significantly impact performance
      expect(totalTime).toBeLessThan(5000); // 5 seconds

      // Cleanup
      services.forEach(service => service.dispose());
    });

    it('should maintain performance with large conversation history', async () => {
      const historySize = 1000;
      const conversationHistory = Array.from({ length: historySize }, (_, i) => ({
        id: `message-${i}`,
        transcript: `Historical message ${i} with varying length and content to simulate real conversation data`,
        timestamp: new Date(Date.now() - i * 60000).toISOString(),
        confidence: 0.8 + Math.random() * 0.2,
        emotion: {
          primary: ['joy', 'love', 'excitement'][i % 3],
          intensity: Math.random(),
          valence: Math.random() - 0.5,
          arousal: Math.random(),
        },
      }));

      const startTime = performance.now();

      // Process conversation history
      for (const message of conversationHistory) {
        (recognitionService as any).addToHistory(message);
      }

      // Perform operations with large history
      for (let i = 0; i < 20; i++) {
        const result = (recognitionService as any).analyzeConversationPattern();
        expect(result).toBeDefined();
      }

      const endTime = performance.now();
      const processingTime = endTime - startTime;

      // Should handle large history efficiently
      expect(processingTime).toBeLessThan(2000); // 2 seconds
    });
  });
});

// Performance benchmark utilities
export class PerformanceBenchmark {
  private static measurements: Map<string, number[]> = new Map();

  static measure<T>(name: string, fn: () => T): T {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    
    if (!this.measurements.has(name)) {
      this.measurements.set(name, []);
    }
    this.measurements.get(name)!.push(end - start);
    
    return result;
  }

  static async measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    
    if (!this.measurements.has(name)) {
      this.measurements.set(name, []);
    }
    this.measurements.get(name)!.push(end - start);
    
    return result;
  }

  static getStats(name: string) {
    const measurements = this.measurements.get(name) || [];
    if (measurements.length === 0) return null;

    const sorted = [...measurements].sort((a, b) => a - b);
    return {
      count: measurements.length,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      avg: measurements.reduce((a, b) => a + b, 0) / measurements.length,
      median: sorted[Math.floor(sorted.length / 2)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
    };
  }

  static clearMeasurements() {
    this.measurements.clear();
  }

  static getAllStats() {
    const stats: Record<string, any> = {};
    for (const [name] of this.measurements) {
      stats[name] = this.getStats(name);
    }
    return stats;
  }
}