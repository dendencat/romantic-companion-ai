/**
 * Unit Tests for SpeechRecognitionService
 * Tests voice recognition functionality, emotion detection, and error handling
 */

import { SpeechRecognitionService } from '../../../features/voice/services/SpeechRecognitionService';
import { VoiceRecognitionConfig, VoiceRecognitionResult, VoiceError } from '../../../features/voice/types/voice.types';
import { EmotionState } from '../../../features/ai/types/ai.types';

// Mock Web Speech API
const mockRecognition = {
  start: jest.fn(),
  stop: jest.fn(),
  abort: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  continuous: false,
  interimResults: false,
  lang: 'en-US',
  maxAlternatives: 1,
  onstart: null,
  onend: null,
  onresult: null,
  onerror: null,
  onnomatch: null,
  onspeechstart: null,
  onspeechend: null,
  onsoundstart: null,
  onsoundend: null,
  onaudiostart: null,
  onaudioend: null,
};

const mockMediaDevices = {
  getUserMedia: jest.fn(),
};

const mockAudioContext = {
  createAnalyser: jest.fn(() => ({
    getByteFrequencyData: jest.fn(),
    getByteTimeDomainData: jest.fn(),
    connect: jest.fn(),
    disconnect: jest.fn(),
    fftSize: 2048,
    frequencyBinCount: 1024,
    minDecibels: -100,
    maxDecibels: -30,
    smoothingTimeConstant: 0.8,
  })),
  createMediaStreamSource: jest.fn(() => ({
    connect: jest.fn(),
    disconnect: jest.fn(),
  })),
  createGain: jest.fn(() => ({
    gain: { value: 1 },
    connect: jest.fn(),
    disconnect: jest.fn(),
  })),
  destination: {},
  state: 'running',
  close: jest.fn(),
};

// Setup global mocks
beforeAll(() => {
  global.SpeechRecognition = jest.fn(() => mockRecognition);
  global.webkitSpeechRecognition = jest.fn(() => mockRecognition);
  global.navigator = {
    ...global.navigator,
    mediaDevices: mockMediaDevices,
  };
  global.AudioContext = jest.fn(() => mockAudioContext);
  global.webkitAudioContext = jest.fn(() => mockAudioContext);
});

describe('SpeechRecognitionService', () => {
  let service: SpeechRecognitionService;
  let config: VoiceRecognitionConfig;

  beforeEach(() => {
    jest.clearAllMocks();
    
    config = {
      language: 'en-US',
      continuous: true,
      interimResults: true,
      enableEmotionDetection: true,
      adaptToPersonality: true,
    };

    service = new SpeechRecognitionService(config);
  });

  afterEach(() => {
    service.dispose();
  });

  describe('Initialization', () => {
    it('should initialize with default configuration', () => {
      const defaultService = new SpeechRecognitionService();
      expect(defaultService).toBeDefined();
      expect(defaultService.getCurrentConfig()).toBeDefined();
      expect(defaultService.getCurrentConfig().language).toBe('en-US');
    });

    it('should initialize with custom configuration', () => {
      expect(service.getCurrentConfig()).toEqual(expect.objectContaining(config));
    });

    it('should check browser support correctly', () => {
      expect(SpeechRecognitionService.isSupported()).toBe(true);
      
      // Test unsupported browser
      delete global.SpeechRecognition;
      delete global.webkitSpeechRecognition;
      expect(SpeechRecognitionService.isSupported()).toBe(false);
      
      // Restore
      global.SpeechRecognition = jest.fn(() => mockRecognition);
    });

    it('should setup audio processing on initialization', async () => {
      mockMediaDevices.getUserMedia.mockResolvedValue({
        getTracks: () => [{ stop: jest.fn() }],
      });

      await service.startRecognition();
      
      expect(mockMediaDevices.getUserMedia).toHaveBeenCalledWith({ audio: true });
      expect(mockAudioContext.createAnalyser).toHaveBeenCalled();
    });
  });

  describe('Speech Recognition', () => {
    beforeEach(() => {
      mockMediaDevices.getUserMedia.mockResolvedValue({
        getTracks: () => [{ stop: jest.fn() }],
      });
    });

    it('should start recognition successfully', async () => {
      await service.startRecognition();
      
      expect(mockRecognition.start).toHaveBeenCalled();
      expect(service.isActive()).toBe(true);
      expect(service.getCurrentState()).toBe('listening');
    });

    it('should stop recognition properly', async () => {
      await service.startRecognition();
      service.stopRecognition();
      
      expect(mockRecognition.stop).toHaveBeenCalled();
      expect(service.isActive()).toBe(false);
    });

    it('should handle recognition results correctly', async () => {
      const resultHandler = jest.fn();
      service.onResult(resultHandler);

      await service.startRecognition();

      // Simulate recognition result
      const mockEvent = {
        results: [{
          [0]: {
            transcript: 'Hello, how are you?',
            confidence: 0.95,
          },
          isFinal: true,
          length: 1,
        }],
        resultIndex: 0,
      };

      mockRecognition.onresult?.(mockEvent);

      expect(resultHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          transcript: 'Hello, how are you?',
          confidence: 0.95,
          isFinal: true,
        })
      );
    });

    it('should process interim results when enabled', async () => {
      const resultHandler = jest.fn();
      service.onResult(resultHandler);

      await service.startRecognition();

      // Simulate interim result
      const mockEvent = {
        results: [{
          [0]: {
            transcript: 'Hello',
            confidence: 0.7,
          },
          isFinal: false,
          length: 1,
        }],
        resultIndex: 0,
      };

      mockRecognition.onresult?.(mockEvent);

      expect(resultHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          transcript: 'Hello',
          confidence: 0.7,
          isFinal: false,
        })
      );
    });

    it('should handle multiple alternatives when available', async () => {
      const resultHandler = jest.fn();
      service.onResult(resultHandler);

      await service.startRecognition();

      // Simulate result with alternatives
      const mockEvent = {
        results: [{
          [0]: { transcript: 'Hello there', confidence: 0.95 },
          [1]: { transcript: 'Hello dear', confidence: 0.85 },
          isFinal: true,
          length: 2,
        }],
        resultIndex: 0,
      };

      mockRecognition.onresult?.(mockEvent);

      const result = resultHandler.mock.calls[0][0] as VoiceRecognitionResult;
      expect(result.alternatives).toHaveLength(1);
      expect(result.alternatives![0]).toEqual({
        transcript: 'Hello dear',
        confidence: 0.85,
      });
    });
  });

  describe('Emotion Detection', () => {
    it('should detect emotions when enabled', async () => {
      const resultHandler = jest.fn();
      service.onResult(resultHandler);

      await service.startRecognition();

      // Simulate emotional speech
      const mockEvent = {
        results: [{
          [0]: {
            transcript: 'I am so happy to talk with you!',
            confidence: 0.9,
          },
          isFinal: true,
          length: 1,
        }],
        resultIndex: 0,
      };

      mockRecognition.onresult?.(mockEvent);

      const result = resultHandler.mock.calls[0][0] as VoiceRecognitionResult;
      expect(result.emotion).toBeDefined();
      expect(result.emotion?.primary).toEqual(expect.any(String));
      expect(result.emotion?.intensity).toBeGreaterThanOrEqual(0);
      expect(result.emotion?.intensity).toBeLessThanOrEqual(1);
    });

    it('should analyze emotional content from text', () => {
      const emotionalTexts = [
        { text: 'I love you so much!', expectedEmotion: 'love' },
        { text: 'This is absolutely hilarious!', expectedEmotion: 'joy' },
        { text: 'I feel so sad about this.', expectedEmotion: 'sadness' },
        { text: 'That really surprised me!', expectedEmotion: 'surprise' },
      ];

      emotionalTexts.forEach(({ text, expectedEmotion }) => {
        const emotion = service['analyzeEmotionFromText'](text);
        expect(emotion.primary).toBe(expectedEmotion);
      });
    });

    it('should combine audio and text emotion analysis', async () => {
      const mockAudioAnalysis = {
        dominantFrequency: 250, // Happy frequency range
        energyLevel: 0.8,
        spectralCentroid: 2000,
        spectralRolloff: 4000,
      };

      const emotion = service['combineEmotionAnalysis'](
        { primary: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.6 },
        mockAudioAnalysis
      );

      expect(emotion.primary).toBe('joy');
      expect(emotion.intensity).toBeGreaterThan(0.7); // Should be enhanced by audio
    });
  });

  describe('Voice Activity Detection', () => {
    it('should detect voice activity correctly', () => {
      const audioData = new Uint8Array(1024);
      // Simulate voice activity
      audioData.fill(150); // Above threshold

      const isActive = service['detectVoiceActivity'](audioData);
      expect(isActive).toBe(true);
    });

    it('should detect silence correctly', () => {
      const audioData = new Uint8Array(1024);
      audioData.fill(20); // Below threshold

      const isActive = service['detectVoiceActivity'](audioData);
      expect(isActive).toBe(false);
    });

    it('should use adaptive thresholds', () => {
      // Test that threshold adapts to background noise
      const noisyData = new Uint8Array(1024);
      noisyData.fill(80); // Background noise

      // Process background noise to adapt threshold
      for (let i = 0; i < 10; i++) {
        service['detectVoiceActivity'](noisyData);
      }

      // Now test with speech over noise
      const speechData = new Uint8Array(1024);
      speechData.fill(120); // Speech over noise

      const isActive = service['detectVoiceActivity'](speechData);
      expect(isActive).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle microphone permission denied', async () => {
      const errorHandler = jest.fn();
      service.onError(errorHandler);

      mockMediaDevices.getUserMedia.mockRejectedValue(
        new Error('Permission denied')
      );

      await expect(service.startRecognition()).rejects.toThrow();
      expect(errorHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'permission_denied',
          recoverable: true,
        })
      );
    });

    it('should handle speech recognition errors', async () => {
      const errorHandler = jest.fn();
      service.onError(errorHandler);

      await service.startRecognition();

      // Simulate recognition error
      const mockError = {
        error: 'network',
        message: 'Network error occurred',
      };

      mockRecognition.onerror?.(mockError);

      expect(errorHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'recognition_failed',
          recoverable: true,
        })
      );
    });

    it('should handle no speech detected', async () => {
      const errorHandler = jest.fn();
      service.onError(errorHandler);

      await service.startRecognition();

      // Simulate no speech
      const mockError = {
        error: 'no-speech',
        message: 'No speech detected',
      };

      mockRecognition.onerror?.(mockError);

      expect(errorHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'no_speech_detected',
          recoverable: true,
        })
      );
    });

    it('should recover from temporary failures', async () => {
      const stateHandler = jest.fn();
      service.onStateChange(stateHandler);

      // Simulate error and recovery
      await service.startRecognition();
      
      const mockError = { error: 'aborted' };
      mockRecognition.onerror?.(mockError);

      // Should automatically retry
      expect(stateHandler).toHaveBeenCalledWith('error');
      expect(stateHandler).toHaveBeenCalledWith('initializing');
    });
  });

  describe('Real-time Data', () => {
    it('should provide real-time voice data', async () => {
      const realtimeHandler = jest.fn();
      service.onRealtimeData(realtimeHandler);

      await service.startRecognition();

      // Wait for real-time data updates
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(realtimeHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          inputVolume: expect.any(Number),
          frequency: expect.any(Array),
          quality: expect.any(String),
          isVoiceActive: expect.any(Boolean),
        })
      );
    });

    it('should calculate audio quality metrics', () => {
      const frequencyData = new Uint8Array(1024);
      frequencyData.fill(100); // Moderate levels

      const quality = service['calculateAudioQuality'](frequencyData);
      expect(['excellent', 'good', 'fair', 'poor']).toContain(quality);
    });

    it('should provide accurate volume measurements', () => {
      const audioData = new Uint8Array(1024);
      audioData.fill(150);

      const volume = service['calculateInputVolume'](audioData);
      expect(volume).toBeGreaterThan(0);
      expect(volume).toBeLessThanOrEqual(1);
    });
  });

  describe('Configuration Updates', () => {
    it('should update configuration dynamically', () => {
      const newConfig = { language: 'es-ES', continuous: false };
      service.updateConfig(newConfig);

      const updatedConfig = service.getCurrentConfig();
      expect(updatedConfig.language).toBe('es-ES');
      expect(updatedConfig.continuous).toBe(false);
    });

    it('should apply configuration to recognition instance', async () => {
      service.updateConfig({ language: 'fr-FR', maxAlternatives: 3 });
      
      await service.startRecognition();

      expect(mockRecognition.lang).toBe('fr-FR');
      expect(mockRecognition.maxAlternatives).toBe(3);
    });
  });

  describe('Performance Metrics', () => {
    it('should track recognition latency', async () => {
      await service.startRecognition();

      const startTime = Date.now();
      
      // Simulate result
      const mockEvent = {
        results: [{ [0]: { transcript: 'test', confidence: 0.9 }, isFinal: true, length: 1 }],
        resultIndex: 0,
      };

      mockRecognition.onresult?.(mockEvent);

      const metrics = service.getPerformanceMetrics();
      expect(metrics.averageLatency).toBeGreaterThan(0);
    });

    it('should calculate accuracy statistics', async () => {
      const resultHandler = jest.fn();
      service.onResult(resultHandler);

      await service.startRecognition();

      // Simulate multiple results with different confidence levels
      const confidences = [0.95, 0.87, 0.92, 0.78, 0.89];
      
      confidences.forEach((confidence, index) => {
        const mockEvent = {
          results: [{ [0]: { transcript: `test ${index}`, confidence }, isFinal: true, length: 1 }],
          resultIndex: 0,
        };
        mockRecognition.onresult?.(mockEvent);
      });

      const metrics = service.getPerformanceMetrics();
      expect(metrics.averageConfidence).toBeCloseTo(0.882, 2);
      expect(metrics.highConfidenceRate).toBeGreaterThan(0.5);
    });
  });

  describe('Memory Management', () => {
    it('should cleanup resources on dispose', () => {
      service.dispose();

      expect(mockRecognition.stop).toHaveBeenCalled();
      expect(mockAudioContext.close).toHaveBeenCalled();
    });

    it('should prevent memory leaks from event listeners', async () => {
      const handler = jest.fn();
      service.onResult(handler);

      await service.startRecognition();
      service.dispose();

      // Simulate event after disposal
      const mockEvent = {
        results: [{ [0]: { transcript: 'test', confidence: 0.9 }, isFinal: true, length: 1 }],
        resultIndex: 0,
      };

      mockRecognition.onresult?.(mockEvent);

      // Handler should not be called after disposal
      expect(handler).not.toHaveBeenCalled();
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

// Helper function to create mock voice recognition results
function createMockResult(
  transcript: string,
  confidence: number = 0.9,
  isFinal: boolean = true
): VoiceRecognitionResult {
  return {
    transcript,
    confidence,
    isFinal,
    duration: 1000,
    timestamp: new Date().toISOString(),
    emotion: createMockEmotion('joy'),
    alternatives: [],
  };
}