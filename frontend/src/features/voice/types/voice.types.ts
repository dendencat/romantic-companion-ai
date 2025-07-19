// Voice System Types

import { PersonalityProfile } from '../../personality/types/personality.types';
import { EmotionState, PrimaryEmotion } from '../../ai/types/ai.types';

// Voice Recognition Types
export interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
  alternatives?: VoiceAlternative[];
  emotion?: EmotionState;
  duration: number;
  timestamp: string;
}

export interface VoiceAlternative {
  transcript: string;
  confidence: number;
}

export interface VoiceRecognitionConfig {
  language: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  enableEmotionDetection: boolean;
  noiseReduction: boolean;
  adaptToPersonality: boolean;
}

// Voice Synthesis Types
export interface VoiceSynthesisConfig {
  voice: VoiceProfile;
  rate: number; // 0.1 to 10
  pitch: number; // 0 to 2
  volume: number; // 0 to 1
  language: string;
  enablePersonalityModulation: boolean;
  emotionalInflection: boolean;
}

export interface VoiceProfile {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'neutral';
  age: 'young' | 'adult' | 'mature';
  accent: string;
  tone: 'warm' | 'cool' | 'neutral' | 'cheerful' | 'sultry' | 'mysterious';
  personalityMatch: {
    extraversion: number; // How well this voice matches high extraversion
    agreeableness: number;
    openness: number;
    conscientiousness: number;
    neuroticism: number;
  };
  emotionalRange: {
    canExpressJoy: boolean;
    canExpressSadness: boolean;
    canExpressAnger: boolean;
    canExpressFear: boolean;
    canExpressLove: boolean;
    canExpressSurprise: boolean;
  };
}

export interface VoiceSynthesisRequest {
  text: string;
  emotion?: EmotionState;
  personality: PersonalityProfile;
  priority: 'low' | 'normal' | 'high';
  enableInterruption: boolean;
}

export interface VoiceSynthesisResult {
  audioUrl?: string;
  duration: number;
  waveformData?: number[];
  emotion: EmotionState;
  personality: PersonalityProfile;
  success: boolean;
  error?: string;
}

// Audio Processing Types
export interface AudioProcessingConfig {
  sampleRate: number;
  channelCount: number;
  enableNoiseReduction: boolean;
  enableEcho: boolean;
  enableCompression: boolean;
  gainLevel: number;
}

export interface AudioAnalysis {
  volume: number;
  frequency: number[];
  pitch: number;
  tempo: number;
  emotionalIndicators: {
    stress: number;
    excitement: number;
    calmness: number;
    affection: number;
  };
  qualityMetrics: {
    clarity: number;
    signalToNoise: number;
    consistency: number;
  };
}

export interface AudioVisualizationData {
  waveform: number[];
  frequency: number[];
  volume: number;
  isActive: boolean;
  emotion?: EmotionState;
  timestamp: number;
}

// Voice Conversation Types
export interface VoiceConversation {
  id: string;
  startTime: string;
  endTime?: string;
  messages: VoiceMessage[];
  totalDuration: number;
  averageResponseTime: number;
  emotionalFlow: EmotionState[];
  voiceMetrics: VoiceMetrics;
}

export interface VoiceMessage {
  id: string;
  speaker: 'user' | 'ai';
  transcript: string;
  audioUrl?: string;
  duration: number;
  timestamp: string;
  emotion?: EmotionState;
  confidence: number;
  waveformData?: number[];
  personality?: PersonalityProfile;
}

export interface VoiceMetrics {
  totalSpeakingTime: {
    user: number;
    ai: number;
  };
  averageVolume: {
    user: number;
    ai: number;
  };
  emotionalVariance: number;
  conversationRhythm: number;
  interruptionCount: number;
  silenceDuration: number;
}

// Voice Activity Detection
export interface VoiceActivityDetection {
  isActive: boolean;
  confidence: number;
  startTime?: number;
  endTime?: number;
  volume: number;
  continuousSilenceDuration: number;
}

export interface VoiceActivityConfig {
  threshold: number; // Volume threshold for voice detection
  debounceTime: number; // Minimum time before switching state
  maxSilenceDuration: number; // Max silence before considering speech ended
  adaptiveThreshold: boolean; // Adapt threshold to environment
}

// Voice UI Types
export interface VoiceInterfaceProps {
  conversationId: string;
  personality: PersonalityProfile;
  onVoiceMessage: (message: VoiceMessage) => void;
  onVoiceStart: () => void;
  onVoiceEnd: () => void;
  enableVisualizations?: boolean;
  enableEmotionDetection?: boolean;
  allowInterruption?: boolean;
}

export interface VoiceControlsProps {
  isRecording: boolean;
  isPlaying: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onStartPlayback: () => void;
  onStopPlayback: () => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  disabled?: boolean;
}

export interface AudioVisualizerProps {
  audioData: AudioVisualizationData;
  type: 'waveform' | 'frequency' | 'circular' | 'bars';
  color?: string;
  responsive?: boolean;
  showEmotion?: boolean;
  animate?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export interface VoiceSettingsProps {
  config: VoiceConfiguration;
  availableVoices: VoiceProfile[];
  onConfigChange: (config: VoiceConfiguration) => void;
  onVoiceTest: (voice: VoiceProfile) => void;
}

// Voice Configuration
export interface VoiceConfiguration {
  recognition: VoiceRecognitionConfig;
  synthesis: VoiceSynthesisConfig;
  processing: AudioProcessingConfig;
  activityDetection: VoiceActivityConfig;
  selectedVoice: string; // VoiceProfile ID
  enabledFeatures: {
    backgroundListening: boolean;
    emotionDetection: boolean;
    personalityAdaptation: boolean;
    noiseReduction: boolean;
    audioVisualization: boolean;
    conversationRecording: boolean;
  };
}

// Voice Personality Matching
export interface VoicePersonalityMatch {
  voiceId: string;
  personalityScore: number; // 0-100 how well voice matches personality
  traitAlignment: {
    extraversion: number;
    agreeableness: number;
    openness: number;
    conscientiousness: number;
    neuroticism: number;
  };
  emotionalCompatibility: number;
  recommendationReason: string;
}

export interface VoicePersonalityService {
  findBestVoiceMatch(personality: PersonalityProfile): VoicePersonalityMatch[];
  adaptVoiceToPersonality(voice: VoiceProfile, personality: PersonalityProfile): VoiceSynthesisConfig;
  generatePersonalityVoiceVariations(baseVoice: VoiceProfile, personality: PersonalityProfile): VoiceProfile[];
}

// Real-time Voice Processing
export interface RealTimeVoiceData {
  inputVolume: number;
  outputVolume: number;
  currentEmotion?: EmotionState;
  isUserSpeaking: boolean;
  isAISpeaking: boolean;
  backgroundNoise: number;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  latency: number;
}

export interface VoiceStreamConfig {
  enableRealTimeProcessing: boolean;
  bufferSize: number;
  updateInterval: number; // milliseconds
  emotionUpdateThreshold: number;
  qualityMonitoring: boolean;
}

// Voice Events
export interface VoiceEventHandlers {
  onRecognitionStart: () => void;
  onRecognitionEnd: () => void;
  onRecognitionResult: (result: VoiceRecognitionResult) => void;
  onRecognitionError: (error: Error) => void;
  onSynthesisStart: () => void;
  onSynthesisEnd: () => void;
  onSynthesisError: (error: Error) => void;
  onVolumeChange: (volume: number) => void;
  onEmotionDetected: (emotion: EmotionState) => void;
  onQualityChange: (quality: string) => void;
}

// Voice Analytics
export interface VoiceAnalytics {
  conversationCount: number;
  totalVoiceTime: number;
  averageConversationLength: number;
  mostUsedEmotion: PrimaryEmotion;
  voiceQualityTrend: 'improving' | 'stable' | 'declining';
  personalityConsistency: number;
  userSatisfactionScore: number;
  technicalMetrics: {
    averageLatency: number;
    recognitionAccuracy: number;
    synthesisQuality: number;
    errorRate: number;
  };
}

// Voice Accessibility
export interface VoiceAccessibilityConfig {
  enableSubtitles: boolean;
  highlightSpeaker: boolean;
  enableVoiceCommands: boolean;
  slowSpeechMode: boolean;
  highContrastVisuals: boolean;
  enableHapticFeedback: boolean;
}

// Voice Error Types
export type VoiceErrorType = 
  | 'microphone_not_found'
  | 'permission_denied'
  | 'network_error'
  | 'synthesis_failed'
  | 'recognition_failed'
  | 'unsupported_browser'
  | 'audio_context_error'
  | 'voice_not_available';

export interface VoiceError {
  type: VoiceErrorType;
  message: string;
  code?: string;
  recoverable: boolean;
  suggestions: string[];
}

// Voice Feature Flags
export interface VoiceFeatureFlags {
  enableAdvancedSynthesis: boolean;
  enableRealTimeEmotion: boolean;
  enableVoiceCloning: boolean;
  enableMultiLanguage: boolean;
  enableBiometricAnalysis: boolean;
  enableSpatialAudio: boolean;
}

export type VoiceState = 
  | 'idle'
  | 'listening'
  | 'processing'
  | 'speaking'
  | 'error'
  | 'initializing';

export interface VoiceUIState {
  currentState: VoiceState;
  isEnabled: boolean;
  hasPermission: boolean;
  isSupported: boolean;
  currentVolume: number;
  currentEmotion?: EmotionState;
  activeVoice?: VoiceProfile;
  lastError?: VoiceError;
  processingTime: number;
}