import {
  VoiceRecognitionResult,
  VoiceRecognitionConfig,
  VoiceActivityDetection,
  VoiceActivityConfig,
  AudioAnalysis,
  VoiceError,
  VoiceState,
  RealTimeVoiceData,
} from '../types/voice.types';
import { EmotionState, PrimaryEmotion } from '../../ai/types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';
import EmotionAnalyzer from '../../ai/services/EmotionAnalyzer';

export class SpeechRecognitionService {
  private recognition: SpeechRecognition | null = null;
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private microphone: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  
  private config: VoiceRecognitionConfig;
  private activityConfig: VoiceActivityConfig;
  private emotionAnalyzer: EmotionAnalyzer;
  
  private isActive: boolean = false;
  private currentState: VoiceState = 'idle';
  private activityDetection: VoiceActivityDetection;
  private realtimeData: RealTimeVoiceData;
  
  private eventHandlers: {
    onResult: (result: VoiceRecognitionResult) => void;
    onStateChange: (state: VoiceState) => void;
    onError: (error: VoiceError) => void;
    onActivityChange: (activity: VoiceActivityDetection) => void;
    onRealtimeData: (data: RealTimeVoiceData) => void;
  } = {
    onResult: () => {},
    onStateChange: () => {},
    onError: () => {},
    onActivityChange: () => {},
    onRealtimeData: () => {},
  };

  constructor(config?: Partial<VoiceRecognitionConfig>) {
    this.config = {
      language: 'en-US',
      continuous: true,
      interimResults: true,
      maxAlternatives: 3,
      enableEmotionDetection: true,
      noiseReduction: true,
      adaptToPersonality: true,
      ...config,
    };

    this.activityConfig = {
      threshold: 0.01,
      debounceTime: 300,
      maxSilenceDuration: 2000,
      adaptiveThreshold: true,
    };

    this.activityDetection = {
      isActive: false,
      confidence: 0,
      volume: 0,
      continuousSilenceDuration: 0,
    };

    this.realtimeData = {
      inputVolume: 0,
      outputVolume: 0,
      isUserSpeaking: false,
      isAISpeaking: false,
      backgroundNoise: 0,
      quality: 'good',
      latency: 0,
    };

    this.emotionAnalyzer = new EmotionAnalyzer();
    this.initializeSpeechRecognition();
  }

  /**
   * Initialize Speech Recognition API
   */
  private initializeSpeechRecognition(): void {
    if (!this.isSpeechRecognitionSupported()) {
      this.handleError({
        type: 'unsupported_browser',
        message: 'Speech recognition is not supported in this browser',
        recoverable: false,
        suggestions: ['Try using Chrome, Edge, or Safari', 'Enable microphone permissions'],
      });
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();

    // Configure recognition
    this.recognition.continuous = this.config.continuous;
    this.recognition.interimResults = this.config.interimResults;
    this.recognition.lang = this.config.language;
    this.recognition.maxAlternatives = this.config.maxAlternatives;

    // Set up event handlers
    this.recognition.onstart = this.handleRecognitionStart.bind(this);
    this.recognition.onresult = this.handleRecognitionResult.bind(this);
    this.recognition.onerror = this.handleRecognitionError.bind(this);
    this.recognition.onend = this.handleRecognitionEnd.bind(this);
  }

  /**
   * Start speech recognition with audio analysis
   */
  async startRecognition(): Promise<void> {
    try {
      this.setState('initializing');
      
      // Request microphone permission and setup audio processing
      await this.setupAudioProcessing();
      
      // Start speech recognition
      if (this.recognition) {
        this.recognition.start();
        this.isActive = true;
        this.setState('listening');
      }
    } catch (error) {
      this.handleError({
        type: 'microphone_not_found',
        message: 'Failed to access microphone',
        recoverable: true,
        suggestions: ['Check microphone permissions', 'Ensure microphone is connected'],
      });
    }
  }

  /**
   * Stop speech recognition
   */
  stopRecognition(): void {
    if (this.recognition && this.isActive) {
      this.recognition.stop();
      this.isActive = false;
    }
    this.cleanupAudioProcessing();
    this.setState('idle');
  }

  /**
   * Setup audio processing for real-time analysis
   */
  private async setupAudioProcessing(): Promise<void> {
    try {
      // Get user media
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: this.config.noiseReduction,
          autoGainControl: true,
          sampleRate: 44100,
        },
      });

      // Create audio context
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Create analyser for real-time audio analysis
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;
      this.analyser.smoothingTimeConstant = 0.8;

      // Connect microphone to analyser
      this.microphone = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.microphone.connect(this.analyser);

      // Create processor for real-time data
      this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);
      this.processor.onaudioprocess = this.processAudioData.bind(this);
      this.analyser.connect(this.processor);
      this.processor.connect(this.audioContext.destination);

      // Start real-time monitoring
      this.startRealtimeMonitoring();
    } catch (error) {
      throw new Error('Failed to setup audio processing: ' + error.message);
    }
  }

  /**
   * Process real-time audio data
   */
  private processAudioData(event: AudioProcessingEvent): void {
    if (!this.analyser) return;

    const inputBuffer = event.inputBuffer;
    const inputData = inputBuffer.getChannelData(0);
    
    // Calculate volume (RMS)
    let sum = 0;
    for (let i = 0; i < inputData.length; i++) {
      sum += inputData[i] * inputData[i];
    }
    const volume = Math.sqrt(sum / inputData.length);

    // Update activity detection
    this.updateActivityDetection(volume);
    
    // Update real-time data
    this.updateRealtimeData(volume);
  }

  /**
   * Update voice activity detection
   */
  private updateActivityDetection(volume: number): void {
    const threshold = this.activityConfig.adaptiveThreshold 
      ? this.calculateAdaptiveThreshold()
      : this.activityConfig.threshold;

    const wasActive = this.activityDetection.isActive;
    const isActive = volume > threshold;
    const now = Date.now();

    if (isActive !== wasActive) {
      // State change with debouncing
      if (!this.activityDetection.startTime || 
          (now - this.activityDetection.startTime) > this.activityConfig.debounceTime) {
        
        this.activityDetection = {
          isActive,
          confidence: this.calculateActivityConfidence(volume, threshold),
          startTime: isActive ? now : undefined,
          endTime: !isActive ? now : undefined,
          volume,
          continuousSilenceDuration: !isActive ? (now - (this.activityDetection.endTime || now)) : 0,
        };

        this.eventHandlers.onActivityChange(this.activityDetection);
      }
    } else {
      // Update volume and silence duration
      this.activityDetection.volume = volume;
      if (!isActive) {
        this.activityDetection.continuousSilenceDuration = 
          now - (this.activityDetection.endTime || now);
      }
    }
  }

  /**
   * Update real-time voice data
   */
  private updateRealtimeData(volume: number): void {
    this.realtimeData = {
      ...this.realtimeData,
      inputVolume: volume,
      isUserSpeaking: this.activityDetection.isActive,
      backgroundNoise: this.calculateBackgroundNoise(),
      quality: this.assessAudioQuality(volume),
      latency: this.calculateLatency(),
    };

    this.eventHandlers.onRealtimeData(this.realtimeData);
  }

  /**
   * Handle recognition start
   */
  private handleRecognitionStart(): void {
    this.setState('listening');
  }

  /**
   * Handle recognition result
   */
  private handleRecognitionResult(event: SpeechRecognitionEvent): void {
    const startTime = Date.now();
    this.setState('processing');

    try {
      const results = Array.from(event.results);
      const lastResult = results[results.length - 1];
      
      if (lastResult) {
        const transcript = lastResult[0].transcript;
        const confidence = lastResult[0].confidence || 0.9;
        const isFinal = lastResult.isFinal;
        
        // Extract alternatives
        const alternatives = Array.from(lastResult)
          .slice(1, this.config.maxAlternatives)
          .map(alt => ({
            transcript: alt.transcript,
            confidence: alt.confidence || 0.5,
          }));

        // Detect emotion if enabled
        let emotion: EmotionState | undefined;
        if (this.config.enableEmotionDetection && isFinal) {
          const emotionDetection = this.emotionAnalyzer.analyzeEmotion(
            transcript,
            {
              conversationTone: 'neutral',
              relationshipStage: 'getting_to_know',
            }
          );
          emotion = emotionDetection.userEmotion;
        }

        const result: VoiceRecognitionResult = {
          transcript,
          confidence,
          isFinal,
          alternatives,
          emotion,
          duration: Date.now() - startTime,
          timestamp: new Date().toISOString(),
        };

        this.eventHandlers.onResult(result);
        
        if (isFinal) {
          this.setState('listening');
        }
      }
    } catch (error) {
      this.handleError({
        type: 'recognition_failed',
        message: 'Failed to process speech recognition result',
        recoverable: true,
        suggestions: ['Try speaking more clearly', 'Reduce background noise'],
      });
    }
  }

  /**
   * Handle recognition error
   */
  private handleRecognitionError(event: SpeechRecognitionErrorEvent): void {
    let errorType: 'microphone_not_found' | 'permission_denied' | 'network_error' | 'recognition_failed';
    let suggestions: string[] = [];
    
    switch (event.error) {
      case 'no-speech':
        errorType = 'recognition_failed';
        suggestions = ['Try speaking louder', 'Check microphone connection'];
        break;
      case 'audio-capture':
        errorType = 'microphone_not_found';
        suggestions = ['Check microphone permissions', 'Ensure microphone is connected'];
        break;
      case 'not-allowed':
        errorType = 'permission_denied';
        suggestions = ['Allow microphone access in browser settings', 'Reload the page and grant permission'];
        break;
      case 'network':
        errorType = 'network_error';
        suggestions = ['Check internet connection', 'Try again in a moment'];
        break;
      default:
        errorType = 'recognition_failed';
        suggestions = ['Try restarting speech recognition'];
    }

    this.handleError({
      type: errorType,
      message: `Speech recognition error: ${event.error}`,
      recoverable: true,
      suggestions,
    });
  }

  /**
   * Handle recognition end
   */
  private handleRecognitionEnd(): void {
    if (this.isActive && this.config.continuous) {
      // Restart recognition if it should be continuous
      setTimeout(() => {
        if (this.isActive && this.recognition) {
          try {
            this.recognition.start();
          } catch (error) {
            // Ignore restart errors
          }
        }
      }, 100);
    } else {
      this.setState('idle');
    }
  }

  /**
   * Utility methods
   */
  private isSpeechRecognitionSupported(): boolean {
    return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  }

  private setState(state: VoiceState): void {
    this.currentState = state;
    this.eventHandlers.onStateChange(state);
  }

  private handleError(error: VoiceError): void {
    this.setState('error');
    this.eventHandlers.onError(error);
  }

  private calculateAdaptiveThreshold(): number {
    // Calculate adaptive threshold based on background noise
    const backgroundNoise = this.realtimeData.backgroundNoise;
    return Math.max(this.activityConfig.threshold, backgroundNoise * 1.5);
  }

  private calculateActivityConfidence(volume: number, threshold: number): number {
    const ratio = volume / threshold;
    return Math.min(ratio, 1.0);
  }

  private calculateBackgroundNoise(): number {
    // Simplified background noise calculation
    // In real implementation, this would use rolling average
    return Math.random() * 0.01; // Mock value
  }

  private assessAudioQuality(volume: number): 'excellent' | 'good' | 'fair' | 'poor' {
    if (volume > 0.1) return 'excellent';
    if (volume > 0.05) return 'good';
    if (volume > 0.02) return 'fair';
    return 'poor';
  }

  private calculateLatency(): number {
    // Simplified latency calculation
    return Math.random() * 50 + 10; // 10-60ms mock
  }

  private startRealtimeMonitoring(): void {
    const monitor = () => {
      if (this.isActive && this.analyser) {
        // Monitor frequency data for additional insights
        const frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.getByteFrequencyData(frequencyData);
        
        // Could analyze frequency patterns for emotion detection
        // This is where advanced audio analysis would go
        
        requestAnimationFrame(monitor);
      }
    };
    monitor();
  }

  private cleanupAudioProcessing(): void {
    if (this.processor) {
      this.processor.disconnect();
      this.processor = null;
    }
    
    if (this.microphone) {
      this.microphone.disconnect();
      this.microphone = null;
    }
    
    if (this.analyser) {
      this.analyser.disconnect();
      this.analyser = null;
    }
    
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
      this.audioContext = null;
    }
    
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }
  }

  /**
   * Public methods for event handling
   */
  onResult(handler: (result: VoiceRecognitionResult) => void): void {
    this.eventHandlers.onResult = handler;
  }

  onStateChange(handler: (state: VoiceState) => void): void {
    this.eventHandlers.onStateChange = handler;
  }

  onError(handler: (error: VoiceError) => void): void {
    this.eventHandlers.onError = handler;
  }

  onActivityChange(handler: (activity: VoiceActivityDetection) => void): void {
    this.eventHandlers.onActivityChange = handler;
  }

  onRealtimeData(handler: (data: RealTimeVoiceData) => void): void {
    this.eventHandlers.onRealtimeData = handler;
  }

  /**
   * Configuration methods
   */
  updateConfig(config: Partial<VoiceRecognitionConfig>): void {
    this.config = { ...this.config, ...config };
    
    if (this.recognition) {
      this.recognition.continuous = this.config.continuous;
      this.recognition.interimResults = this.config.interimResults;
      this.recognition.lang = this.config.language;
      this.recognition.maxAlternatives = this.config.maxAlternatives;
    }
  }

  updateActivityConfig(config: Partial<VoiceActivityConfig>): void {
    this.activityConfig = { ...this.activityConfig, ...config };
  }

  /**
   * Status methods
   */
  getCurrentState(): VoiceState {
    return this.currentState;
  }

  isRecognitionActive(): boolean {
    return this.isActive;
  }

  getRealtimeData(): RealTimeVoiceData {
    return this.realtimeData;
  }

  getActivityDetection(): VoiceActivityDetection {
    return this.activityDetection;
  }

  /**
   * Cleanup
   */
  dispose(): void {
    this.stopRecognition();
    this.cleanupAudioProcessing();
  }

  /**
   * Advanced features
   */
  analyzeAudioQuality(): AudioAnalysis {
    if (!this.analyser) {
      throw new Error('Audio analysis not available - recognition not started');
    }

    const frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(frequencyData);
    
    const timeData = new Uint8Array(this.analyser.fftSize);
    this.analyser.getByteTimeDomainData(timeData);

    // Calculate audio metrics
    const volume = this.realtimeData.inputVolume;
    const frequency = Array.from(frequencyData).map(val => val / 255);
    
    // Simplified audio analysis
    const pitch = this.calculatePitch(frequency);
    const tempo = this.calculateTempo(timeData);
    
    return {
      volume,
      frequency,
      pitch,
      tempo,
      emotionalIndicators: {
        stress: Math.min(volume * 2, 1),
        excitement: Math.min(pitch / 1000, 1),
        calmness: Math.max(1 - volume, 0),
        affection: Math.random() * 0.5, // Mock value
      },
      qualityMetrics: {
        clarity: this.realtimeData.quality === 'excellent' ? 1 : 
                this.realtimeData.quality === 'good' ? 0.8 :
                this.realtimeData.quality === 'fair' ? 0.6 : 0.4,
        signalToNoise: Math.max(0, 1 - this.realtimeData.backgroundNoise * 10),
        consistency: 0.8, // Mock value
      },
    };
  }

  private calculatePitch(frequencyData: number[]): number {
    // Simplified pitch calculation
    let maxIndex = 0;
    let maxValue = 0;
    
    for (let i = 0; i < frequencyData.length; i++) {
      if (frequencyData[i] > maxValue) {
        maxValue = frequencyData[i];
        maxIndex = i;
      }
    }
    
    return (maxIndex / frequencyData.length) * (this.audioContext?.sampleRate || 44100) / 2;
  }

  private calculateTempo(timeData: Uint8Array): number {
    // Simplified tempo calculation
    let crossings = 0;
    const threshold = 128;
    
    for (let i = 1; i < timeData.length; i++) {
      if ((timeData[i] > threshold) !== (timeData[i - 1] > threshold)) {
        crossings++;
      }
    }
    
    return crossings / timeData.length * 1000;
  }
}

// Extend global types for Speech Recognition API
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
    AudioContext: typeof AudioContext;
    webkitAudioContext: typeof AudioContext;
  }
}

export default SpeechRecognitionService;