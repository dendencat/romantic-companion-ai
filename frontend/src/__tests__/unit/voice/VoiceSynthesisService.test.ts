/**
 * Unit Tests for VoiceSynthesisService
 * Tests voice synthesis functionality, personality matching, and emotional inflection
 */

import { VoiceSynthesisService } from '../../../features/voice/services/VoiceSynthesisService';
import { 
  VoiceSynthesisConfig, 
  VoiceProfile, 
  VoiceSynthesisOptions, 
  VoiceError 
} from '../../../features/voice/types/voice.types';
import { PersonalityProfile, PersonalityTraits } from '../../../features/personality/types/personality.types';
import { EmotionState } from '../../../features/ai/types/ai.types';

// Mock SpeechSynthesis API
const mockSynthesis = {
  speak: jest.fn(),
  cancel: jest.fn(),
  pause: jest.fn(),
  resume: jest.fn(),
  getVoices: jest.fn(() => [
    {
      name: 'Google US English Female',
      lang: 'en-US',
      default: true,
      localService: false,
      voiceURI: 'Google US English Female'
    },
    {
      name: 'Google US English Male',
      lang: 'en-US',
      default: false,
      localService: false,
      voiceURI: 'Google US English Male'
    },
    {
      name: 'Microsoft Zira - English (United States)',
      lang: 'en-US',
      default: false,
      localService: true,
      voiceURI: 'Microsoft Zira - English (United States)'
    }
  ]),
  speaking: false,
  pending: false,
  paused: false,
};

const mockUtterance = {
  text: '',
  lang: 'en-US',
  voice: null,
  volume: 1,
  rate: 1,
  pitch: 1,
  onstart: null,
  onend: null,
  onerror: null,
  onpause: null,
  onresume: null,
  onmark: null,
  onboundary: null,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
};

// Setup global mocks
beforeAll(() => {
  global.speechSynthesis = mockSynthesis as any;
  global.SpeechSynthesisUtterance = jest.fn(() => mockUtterance) as any;
});

describe('VoiceSynthesisService', () => {
  let service: VoiceSynthesisService;
  let config: VoiceSynthesisConfig;
  let personality: PersonalityProfile;

  beforeEach(() => {
    jest.clearAllMocks();

    config = {
      language: 'en-US',
      rate: 1.0,
      pitch: 1.0,
      volume: 0.8,
      personalityMatching: true,
      emotionalInflection: true,
    };

    personality = {
      id: 'test-personality',
      name: 'Test AI',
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

    service = new VoiceSynthesisService(config, personality);
  });

  afterEach(() => {
    service.dispose();
  });

  describe('Initialization', () => {
    it('should initialize with default configuration', () => {
      const defaultService = new VoiceSynthesisService();
      expect(defaultService).toBeDefined();
      expect(defaultService.getCurrentConfig()).toBeDefined();
      expect(defaultService.getCurrentConfig().language).toBe('en-US');
    });

    it('should initialize with custom configuration', () => {
      const customConfig = service.getCurrentConfig();
      expect(customConfig).toEqual(expect.objectContaining(config));
    });

    it('should check browser support correctly', () => {
      expect(VoiceSynthesisService.isSupported()).toBe(true);
      
      // Test unsupported browser
      const originalSpeechSynthesis = global.speechSynthesis;
      delete (global as any).speechSynthesis;
      expect(VoiceSynthesisService.isSupported()).toBe(false);
      
      // Restore
      global.speechSynthesis = originalSpeechSynthesis;
    });

    it('should load available voices on initialization', async () => {
      await service.loadVoices();
      const voices = service.getAvailableVoices();
      expect(voices.length).toBeGreaterThan(0);
      expect(mockSynthesis.getVoices).toHaveBeenCalled();
    });

    it('should handle missing voices gracefully', async () => {
      mockSynthesis.getVoices.mockReturnValue([]);
      await service.loadVoices();
      const voices = service.getAvailableVoices();
      expect(voices).toEqual([]);
    });
  });

  describe('Voice Selection', () => {
    beforeEach(async () => {
      await service.loadVoices();
    });

    it('should select optimal voice for personality', () => {
      const selectedVoice = service.selectPersonalityMatchedVoice();
      expect(selectedVoice).toBeDefined();
      expect(selectedVoice.lang).toBe('en-US');
    });

    it('should prefer female voices for high agreeableness', () => {
      const femalePersonality: PersonalityProfile = {
        ...personality,
        traits: { ...personality.traits, agreeableness: 90 }
      };
      
      const serviceWithFemalePersonality = new VoiceSynthesisService(config, femalePersonality);
      const selectedVoice = serviceWithFemalePersonality.selectPersonalityMatchedVoice();
      
      expect(selectedVoice.name.toLowerCase()).toContain('female');
    });

    it('should calculate personality compatibility correctly', () => {
      const voiceProfile: VoiceProfile = {
        name: 'Test Voice',
        language: 'en-US',
        gender: 'female',
        age: 'young_adult',
        accent: 'american',
        personalityMatch: {
          extraversion: 80,
          agreeableness: 85,
          conscientiousness: 75,
          neuroticism: 25,
          openness: 90,
        },
        emotionalRange: {
          canExpressJoy: true,
          canExpressSadness: true,
          canExpressAnger: false,
          canExpressFear: true,
          canExpressSurprise: true,
          canExpressLove: true,
        },
        voiceCharacteristics: {
          pitch: { min: 0.8, max: 1.4, default: 1.1 },
          rate: { min: 0.7, max: 1.5, default: 1.0 },
          volume: { min: 0.5, max: 1.0, default: 0.8 },
        },
      };

      const compatibility = service['calculatePersonalityCompatibility'](voiceProfile, personality);
      expect(compatibility).toBeGreaterThan(0.5);
      expect(compatibility).toBeLessThanOrEqual(1.0);
    });

    it('should handle voice selection when no perfect match exists', () => {
      // Mock voices with poor personality match
      const poorMatchVoices = mockSynthesis.getVoices().map(voice => ({
        ...voice,
        personalityCompatibility: 0.2
      }));
      
      mockSynthesis.getVoices.mockReturnValue(poorMatchVoices);
      
      const selectedVoice = service.selectPersonalityMatchedVoice();
      expect(selectedVoice).toBeDefined(); // Should still select something
    });
  });

  describe('Speech Synthesis', () => {
    beforeEach(async () => {
      await service.loadVoices();
    });

    it('should synthesize speech with basic options', async () => {
      const text = 'Hello, how are you today?';
      const options: VoiceSynthesisOptions = {
        emotion: { primary: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.6 },
        priority: 'normal',
        interrupt: false,
      };

      await service.speak(text, options);

      expect(mockSynthesis.speak).toHaveBeenCalled();
      expect(global.SpeechSynthesisUtterance).toHaveBeenCalledWith(text);
    });

    it('should apply emotional inflection to speech parameters', () => {
      const emotion: EmotionState = {
        primary: 'excitement',
        intensity: 0.9,
        valence: 0.8,
        arousal: 0.9,
      };

      const params = service['applyEmotionalInflection'](emotion);
      
      expect(params.rate).toBeGreaterThan(1.0); // Excitement increases rate
      expect(params.pitch).toBeGreaterThan(1.0); // Excitement increases pitch
      expect(params.volume).toBeGreaterThan(0.8); // Excitement increases volume
    });

    it('should handle different emotional states correctly', () => {
      const emotions = [
        { primary: 'joy', intensity: 0.8, valence: 0.9, arousal: 0.7 },
        { primary: 'sadness', intensity: 0.6, valence: -0.7, arousal: 0.3 },
        { primary: 'anger', intensity: 0.8, valence: -0.5, arousal: 0.9 },
        { primary: 'love', intensity: 0.9, valence: 0.9, arousal: 0.5 },
      ];

      emotions.forEach(emotion => {
        const params = service['applyEmotionalInflection'](emotion as EmotionState);
        
        expect(params.rate).toBeGreaterThan(0.5);
        expect(params.rate).toBeLessThan(2.0);
        expect(params.pitch).toBeGreaterThan(0.5);
        expect(params.pitch).toBeLessThan(2.0);
        expect(params.volume).toBeGreaterThan(0.1);
        expect(params.volume).toBeLessThanOrEqual(1.0);
      });
    });

    it('should queue multiple utterances correctly', async () => {
      const texts = ['First message', 'Second message', 'Third message'];
      
      for (const text of texts) {
        await service.speak(text, { priority: 'normal' });
      }

      expect(mockSynthesis.speak).toHaveBeenCalledTimes(3);
    });

    it('should handle priority utterances', async () => {
      // Start speaking normal priority
      await service.speak('Normal message', { priority: 'normal' });
      
      // Add high priority message
      await service.speak('Urgent message', { priority: 'high', interrupt: true });

      expect(mockSynthesis.cancel).toHaveBeenCalled();
      expect(mockSynthesis.speak).toHaveBeenCalledTimes(2);
    });

    it('should pause and resume speech correctly', () => {
      service.pause();
      expect(mockSynthesis.pause).toHaveBeenCalled();

      service.resume();
      expect(mockSynthesis.resume).toHaveBeenCalled();
    });

    it('should stop speech and clear queue', () => {
      service.stop();
      expect(mockSynthesis.cancel).toHaveBeenCalled();
    });
  });

  describe('Personality Adaptation', () => {
    it('should adapt voice parameters based on personality traits', () => {
      const adaptedParams = service['adaptVoiceToPersonality'](personality);
      
      expect(adaptedParams.rate).toBeDefined();
      expect(adaptedParams.pitch).toBeDefined();
      expect(adaptedParams.volume).toBeDefined();
    });

    it('should handle high extraversion personality', () => {
      const extravertPersonality: PersonalityProfile = {
        ...personality,
        traits: { ...personality.traits, extraversion: 95 }
      };

      const params = service['adaptVoiceToPersonality'](extravertPersonality);
      expect(params.rate).toBeGreaterThan(1.0); // Extraverts speak faster
      expect(params.volume).toBeGreaterThan(0.8); // Extraverts speak louder
    });

    it('should handle low extraversion personality', () => {
      const introvertPersonality: PersonalityProfile = {
        ...personality,
        traits: { ...personality.traits, extraversion: 20 }
      };

      const params = service['adaptVoiceToPersonality'](introvertPersonality);
      expect(params.rate).toBeLessThan(1.0); // Introverts speak slower
      expect(params.volume).toBeLessThan(0.8); // Introverts speak softer
    });

    it('should handle high neuroticism personality', () => {
      const anxiousPersonality: PersonalityProfile = {
        ...personality,
        traits: { ...personality.traits, neuroticism: 85 }
      };

      const params = service['adaptVoiceToPersonality'](anxiousPersonality);
      expect(params.rate).toBeGreaterThan(1.0); // Anxiety increases rate
    });
  });

  describe('Error Handling', () => {
    it('should handle synthesis errors gracefully', async () => {
      const errorHandler = jest.fn();
      service.onError(errorHandler);

      mockSynthesis.speak.mockImplementation((utterance) => {
        // Simulate error
        setTimeout(() => {
          if (utterance.onerror) {
            utterance.onerror(new Error('Synthesis failed'));
          }
        }, 0);
      });

      await service.speak('Test message');

      await new Promise(resolve => setTimeout(resolve, 10));
      expect(errorHandler).toHaveBeenCalled();
    });

    it('should handle network errors', async () => {
      const errorHandler = jest.fn();
      service.onError(errorHandler);

      mockSynthesis.speak.mockImplementation((utterance) => {
        if (utterance.onerror) {
          utterance.onerror({ error: 'network', message: 'Network error' });
        }
      });

      await service.speak('Test message');

      expect(errorHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'synthesis_failed',
          recoverable: true,
        })
      );
    });

    it('should handle voice loading failures', async () => {
      mockSynthesis.getVoices.mockImplementation(() => {
        throw new Error('Failed to load voices');
      });

      const errorHandler = jest.fn();
      service.onError(errorHandler);

      await service.loadVoices();

      expect(errorHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'voice_loading_failed',
        })
      );
    });

    it('should retry synthesis on temporary failures', async () => {
      let failureCount = 0;
      mockSynthesis.speak.mockImplementation((utterance) => {
        failureCount++;
        if (failureCount <= 2) {
          if (utterance.onerror) {
            utterance.onerror({ error: 'network', message: 'Temporary failure' });
          }
        } else {
          if (utterance.onend) {
            utterance.onend();
          }
        }
      });

      await service.speak('Test message', { retryAttempts: 3 });

      expect(mockSynthesis.speak).toHaveBeenCalledTimes(3);
    });
  });

  describe('Configuration Updates', () => {
    it('should update configuration dynamically', () => {
      const newConfig = { 
        rate: 1.2, 
        pitch: 1.1, 
        volume: 0.9,
        personalityMatching: false 
      };
      
      service.updateConfig(newConfig);

      const updatedConfig = service.getCurrentConfig();
      expect(updatedConfig.rate).toBe(1.2);
      expect(updatedConfig.pitch).toBe(1.1);
      expect(updatedConfig.volume).toBe(0.9);
      expect(updatedConfig.personalityMatching).toBe(false);
    });

    it('should update personality profile', () => {
      const newPersonality: PersonalityProfile = {
        ...personality,
        traits: { ...personality.traits, extraversion: 50 }
      };

      service.updatePersonality(newPersonality);
      
      // Voice selection should change with new personality
      const selectedVoice = service.selectPersonalityMatchedVoice();
      expect(selectedVoice).toBeDefined();
    });

    it('should validate configuration values', () => {
      const invalidConfig = {
        rate: 5.0, // Too high
        pitch: -1.0, // Too low
        volume: 2.0, // Too high
      };

      service.updateConfig(invalidConfig);
      const config = service.getCurrentConfig();

      expect(config.rate).toBeLessThanOrEqual(2.0);
      expect(config.pitch).toBeGreaterThanOrEqual(0.1);
      expect(config.volume).toBeLessThanOrEqual(1.0);
    });
  });

  describe('Performance Metrics', () => {
    it('should track synthesis latency', async () => {
      mockSynthesis.speak.mockImplementation((utterance) => {
        setTimeout(() => {
          if (utterance.onend) {
            utterance.onend();
          }
        }, 100);
      });

      const startTime = Date.now();
      await service.speak('Test message');

      const metrics = service.getPerformanceMetrics();
      expect(metrics.averageLatency).toBeGreaterThan(0);
    });

    it('should calculate synthesis success rate', async () => {
      // Simulate some successful and some failed syntheses
      let callCount = 0;
      mockSynthesis.speak.mockImplementation((utterance) => {
        callCount++;
        if (callCount % 2 === 0) {
          if (utterance.onerror) {
            utterance.onerror(new Error('Synthesis failed'));
          }
        } else {
          if (utterance.onend) {
            utterance.onend();
          }
        }
      });

      // Perform multiple synthesis attempts
      for (let i = 0; i < 10; i++) {
        await service.speak(`Test message ${i}`);
      }

      const metrics = service.getPerformanceMetrics();
      expect(metrics.successRate).toBeCloseTo(0.5, 1);
    });

    it('should track queue performance', async () => {
      const messages = Array.from({ length: 5 }, (_, i) => `Message ${i}`);
      
      for (const message of messages) {
        await service.speak(message);
      }

      const metrics = service.getPerformanceMetrics();
      expect(metrics.totalUtterances).toBe(5);
      expect(metrics.queuedUtterances).toBeDefined();
    });
  });

  describe('Memory Management', () => {
    it('should cleanup resources on dispose', () => {
      service.dispose();

      expect(mockSynthesis.cancel).toHaveBeenCalled();
    });

    it('should prevent memory leaks from event listeners', async () => {
      const handler = jest.fn();
      service.onSpeechStart(handler);
      service.onSpeechEnd(handler);

      service.dispose();

      // Simulate events after disposal
      mockSynthesis.speak.mockImplementation((utterance) => {
        if (utterance.onstart) {
          utterance.onstart();
        }
        if (utterance.onend) {
          utterance.onend();
        }
      });

      await service.speak('Test message');

      // Handlers should not be called after disposal
      expect(handler).not.toHaveBeenCalled();
    });

    it('should clear speech queue on dispose', () => {
      // Add messages to queue
      service.speak('Message 1');
      service.speak('Message 2');
      service.speak('Message 3');

      service.dispose();

      // Queue should be empty
      const metrics = service.getPerformanceMetrics();
      expect(metrics.queuedUtterances).toBe(0);
    });
  });

  describe('Event Handling', () => {
    it('should trigger speech start events', async () => {
      const startHandler = jest.fn();
      service.onSpeechStart(startHandler);

      mockSynthesis.speak.mockImplementation((utterance) => {
        if (utterance.onstart) {
          utterance.onstart();
        }
      });

      await service.speak('Test message');

      expect(startHandler).toHaveBeenCalled();
    });

    it('should trigger speech end events', async () => {
      const endHandler = jest.fn();
      service.onSpeechEnd(endHandler);

      mockSynthesis.speak.mockImplementation((utterance) => {
        if (utterance.onend) {
          utterance.onend();
        }
      });

      await service.speak('Test message');

      expect(endHandler).toHaveBeenCalled();
    });

    it('should trigger progress events during synthesis', async () => {
      const progressHandler = jest.fn();
      service.onSpeechProgress(progressHandler);

      mockSynthesis.speak.mockImplementation((utterance) => {
        // Simulate boundary events (word boundaries)
        setTimeout(() => {
          if (utterance.onboundary) {
            utterance.onboundary({ name: 'word', elapsedTime: 500 });
          }
        }, 100);
      });

      await service.speak('Test message with multiple words');

      await new Promise(resolve => setTimeout(resolve, 150));
      expect(progressHandler).toHaveBeenCalled();
    });
  });
});

// Helper function to create mock emotion states
function createMockEmotion(primary: string, intensity: number = 0.7): EmotionState {
  return {
    primary: primary as any,
    intensity,
    valence: intensity > 0.5 ? 0.7 : -0.3,
    arousal: intensity * 0.8,
  };
}

// Helper function to create mock voice profiles
function createMockVoiceProfile(overrides: Partial<VoiceProfile> = {}): VoiceProfile {
  return {
    name: 'Test Voice',
    language: 'en-US',
    gender: 'female',
    age: 'young_adult',
    accent: 'american',
    personalityMatch: {
      extraversion: 70,
      agreeableness: 75,
      conscientiousness: 80,
      neuroticism: 30,
      openness: 85,
    },
    emotionalRange: {
      canExpressJoy: true,
      canExpressSadness: true,
      canExpressAnger: false,
      canExpressFear: true,
      canExpressSurprise: true,
      canExpressLove: true,
    },
    voiceCharacteristics: {
      pitch: { min: 0.8, max: 1.4, default: 1.1 },
      rate: { min: 0.7, max: 1.5, default: 1.0 },
      volume: { min: 0.5, max: 1.0, default: 0.8 },
    },
    ...overrides,
  };
}