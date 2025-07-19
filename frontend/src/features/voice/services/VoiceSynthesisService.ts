import {
  VoiceSynthesisConfig,
  VoiceSynthesisRequest,
  VoiceSynthesisResult,
  VoiceProfile,
  VoicePersonalityMatch,
  VoiceError,
  AudioVisualizationData,
  VoiceState,
} from '../types/voice.types';
import { EmotionState, PrimaryEmotion } from '../../ai/types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';

export class VoiceSynthesisService {
  private synthesis: SpeechSynthesis;
  private availableVoices: SpeechSynthesisVoice[] = [];
  private voiceProfiles: VoiceProfile[] = [];
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  
  private config: VoiceSynthesisConfig;
  private currentState: VoiceState = 'idle';
  private isInitialized: boolean = false;
  
  private eventHandlers: {
    onSpeechStart: () => void;
    onSpeechEnd: () => void;
    onSpeechError: (error: VoiceError) => void;
    onStateChange: (state: VoiceState) => void;
    onVisualizationData: (data: AudioVisualizationData) => void;
  } = {
    onSpeechStart: () => {},
    onSpeechEnd: () => {},
    onSpeechError: () => {},
    onStateChange: () => {},
    onVisualizationData: () => {},
  };

  constructor() {
    this.synthesis = window.speechSynthesis;
    
    this.config = {
      voice: this.createDefaultVoiceProfile(),
      rate: 1.0,
      pitch: 1.0,
      volume: 0.8,
      language: 'en-US',
      enablePersonalityModulation: true,
      emotionalInflection: true,
    };

    this.initializeVoiceProfiles();
    this.initializeVoices();
  }

  /**
   * Initialize available voices and create voice profiles
   */
  private async initializeVoices(): Promise<void> {
    // Wait for voices to be loaded
    if (this.synthesis.getVoices().length === 0) {
      await new Promise<void>((resolve) => {
        const checkVoices = () => {
          if (this.synthesis.getVoices().length > 0) {
            resolve();
          } else {
            setTimeout(checkVoices, 100);
          }
        };
        checkVoices();
      });
    }

    this.availableVoices = this.synthesis.getVoices();
    this.createVoiceProfilesFromSystem();
    this.isInitialized = true;
  }

  /**
   * Create voice profiles from system voices
   */
  private createVoiceProfilesFromSystem(): void {
    const profiles: VoiceProfile[] = [];
    
    this.availableVoices.forEach((voice, index) => {
      const profile = this.createVoiceProfileFromSystemVoice(voice, index.toString());
      profiles.push(profile);
    });
    
    this.voiceProfiles = [...this.getPresetVoiceProfiles(), ...profiles];
  }

  /**
   * Create voice profile from system voice
   */
  private createVoiceProfileFromSystemVoice(voice: SpeechSynthesisVoice, id: string): VoiceProfile {
    // Analyze voice characteristics from name and metadata
    const name = voice.name.toLowerCase();
    const gender = this.detectGender(name);
    const age = this.detectAge(name);
    const tone = this.detectTone(name);
    
    return {
      id: `system-${id}`,
      name: voice.name,
      gender,
      age,
      accent: voice.lang,
      tone,
      personalityMatch: this.calculatePersonalityMatch(gender, age, tone),
      emotionalRange: {
        canExpressJoy: true,
        canExpressSadness: !name.includes('robotic'),
        canExpressAnger: gender !== 'female' || name.includes('dramatic'),
        canExpressFear: !name.includes('confident'),
        canExpressLove: gender === 'female' || tone === 'warm',
        canExpressSurprise: true,
      },
    };
  }

  /**
   * Get preset voice profiles with personality characteristics
   */
  private getPresetVoiceProfiles(): VoiceProfile[] {
    return [
      {
        id: 'companion-warm-female',
        name: 'Warm Companion (Female)',
        gender: 'female',
        age: 'adult',
        accent: 'en-US',
        tone: 'warm',
        personalityMatch: {
          extraversion: 85,
          agreeableness: 90,
          openness: 75,
          conscientiousness: 70,
          neuroticism: 20,
        },
        emotionalRange: {
          canExpressJoy: true,
          canExpressSadness: true,
          canExpressAnger: false,
          canExpressFear: true,
          canExpressLove: true,
          canExpressSurprise: true,
        },
      },
      {
        id: 'companion-mysterious-female',
        name: 'Mysterious Companion (Female)',
        gender: 'female',
        age: 'adult',
        accent: 'en-GB',
        tone: 'mysterious',
        personalityMatch: {
          extraversion: 45,
          agreeableness: 65,
          openness: 95,
          conscientiousness: 80,
          neuroticism: 30,
        },
        emotionalRange: {
          canExpressJoy: true,
          canExpressSadness: true,
          canExpressAnger: true,
          canExpressFear: true,
          canExpressLove: true,
          canExpressSurprise: true,
        },
      },
      {
        id: 'companion-cheerful-female',
        name: 'Cheerful Companion (Female)',
        gender: 'female',
        age: 'young',
        accent: 'en-US',
        tone: 'cheerful',
        personalityMatch: {
          extraversion: 95,
          agreeableness: 85,
          openness: 80,
          conscientiousness: 60,
          neuroticism: 15,
        },
        emotionalRange: {
          canExpressJoy: true,
          canExpressSadness: false,
          canExpressAnger: false,
          canExpressFear: false,
          canExpressLove: true,
          canExpressSurprise: true,
        },
      },
    ];
  }

  /**
   * Synthesize speech with personality and emotion
   */
  async synthesizeSpeech(request: VoiceSynthesisRequest): Promise<VoiceSynthesisResult> {
    try {
      this.setState('initializing');
      
      if (!this.isInitialized) {
        await this.initializeVoices();
      }

      // Find best voice for personality
      const bestVoice = this.config.enablePersonalityModulation 
        ? this.findBestVoiceForPersonality(request.personality)
        : this.config.voice;

      // Create utterance with personality and emotion adaptations
      const utterance = this.createUtterance(request, bestVoice);
      
      // Setup audio visualization if needed
      this.setupAudioVisualization();
      
      // Synthesize speech
      const result = await this.speakUtterance(utterance, request);
      
      return {
        ...result,
        emotion: request.emotion || { primary: 'joy', intensity: 0.5, valence: 0.5, arousal: 0.3 },
        personality: request.personality,
      };
    } catch (error) {
      const voiceError: VoiceError = {
        type: 'synthesis_failed',
        message: error.message,
        recoverable: true,
        suggestions: ['Try a different voice', 'Check audio output settings'],
      };
      
      this.eventHandlers.onSpeechError(voiceError);
      
      return {
        duration: 0,
        emotion: request.emotion || { primary: 'joy', intensity: 0.5, valence: 0.5, arousal: 0.3 },
        personality: request.personality,
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Create utterance with personality and emotion adaptations
   */
  private createUtterance(request: VoiceSynthesisRequest, voiceProfile: VoiceProfile): SpeechSynthesisUtterance {
    const utterance = new SpeechSynthesisUtterance();
    
    // Adapt text based on emotion and personality
    utterance.text = this.adaptTextForPersonalityAndEmotion(
      request.text,
      request.personality,
      request.emotion
    );
    
    // Find matching system voice
    const systemVoice = this.findSystemVoiceForProfile(voiceProfile);
    if (systemVoice) {
      utterance.voice = systemVoice;
    }
    
    // Apply personality-based voice characteristics
    const voiceConfig = this.adaptVoiceConfigForPersonality(request.personality, request.emotion);
    utterance.rate = voiceConfig.rate;
    utterance.pitch = voiceConfig.pitch;
    utterance.volume = voiceConfig.volume;
    utterance.lang = voiceConfig.language;
    
    // Set up event handlers
    utterance.onstart = () => {
      this.setState('speaking');
      this.eventHandlers.onSpeechStart();
    };
    
    utterance.onend = () => {
      this.setState('idle');
      this.eventHandlers.onSpeechEnd();
    };
    
    utterance.onerror = (event) => {
      this.handleSynthesisError(event.error);
    };
    
    return utterance;
  }

  /**
   * Adapt text based on personality and emotion
   */
  private adaptTextForPersonalityAndEmotion(
    text: string,
    personality: PersonalityProfile,
    emotion?: EmotionState
  ): string {
    let adaptedText = text;
    
    // Apply emotion-based modifications
    if (emotion && this.config.emotionalInflection) {
      adaptedText = this.applyEmotionalInflection(adaptedText, emotion);
    }
    
    // Apply personality-based speech patterns
    if (this.config.enablePersonalityModulation) {
      adaptedText = this.applyPersonalitySpeechPatterns(adaptedText, personality);
    }
    
    return adaptedText;
  }

  /**
   * Apply emotional inflection to text
   */
  private applyEmotionalInflection(text: string, emotion: EmotionState): string {
    let modifiedText = text;
    
    switch (emotion.primary) {
      case 'joy':
        if (emotion.intensity > 0.7) {
          modifiedText = modifiedText.replace(/\./g, '!');
        }
        break;
      case 'love':
        modifiedText = modifiedText + ' ♥';
        break;
      case 'sadness':
        // Add slight pauses for emotional delivery
        modifiedText = modifiedText.replace(/,/g, '... ');
        break;
      case 'surprise':
        modifiedText = 'Oh! ' + modifiedText;
        break;
      case 'fear':
        // Soften delivery
        modifiedText = modifiedText.replace(/!/g, '.');
        break;
    }
    
    return modifiedText;
  }

  /**
   * Apply personality-based speech patterns
   */
  private applyPersonalitySpeechPatterns(text: string, personality: PersonalityProfile): string {
    let modifiedText = text;
    
    // Extraversion affects enthusiasm
    if (personality.traits.extraversion > 75) {
      modifiedText = modifiedText.replace(/good/g, 'wonderful');
      modifiedText = modifiedText.replace(/yes/g, 'absolutely');
    }
    
    // Agreeableness affects supportive language
    if (personality.traits.agreeableness > 75) {
      modifiedText = modifiedText.replace(/I think/g, 'I feel');
    }
    
    // Openness affects creative expression
    if (personality.traits.openness > 75) {
      if (Math.random() < 0.3) {
        modifiedText = 'You know, ' + modifiedText;
      }
    }
    
    return modifiedText;
  }

  /**
   * Adapt voice configuration for personality
   */
  private adaptVoiceConfigForPersonality(
    personality: PersonalityProfile,
    emotion?: EmotionState
  ): VoiceSynthesisConfig {
    let config = { ...this.config };
    
    // Extraversion affects rate and volume
    if (personality.traits.extraversion > 70) {
      config.rate = Math.min(config.rate * 1.1, 2.0);
      config.volume = Math.min(config.volume * 1.1, 1.0);
    } else if (personality.traits.extraversion < 30) {
      config.rate = Math.max(config.rate * 0.9, 0.1);
      config.volume = Math.max(config.volume * 0.9, 0.1);
    }
    
    // Neuroticism affects pitch variation
    if (personality.traits.neuroticism > 70) {
      config.pitch = config.pitch + (Math.random() - 0.5) * 0.2;
    }
    
    // Apply emotion-based modifications
    if (emotion) {
      switch (emotion.primary) {
        case 'joy':
          config.pitch = Math.min(config.pitch * 1.1, 2.0);
          config.rate = Math.min(config.rate * 1.05, 2.0);
          break;
        case 'sadness':
          config.pitch = Math.max(config.pitch * 0.9, 0.1);
          config.rate = Math.max(config.rate * 0.9, 0.1);
          break;
        case 'anger':
          config.volume = Math.min(config.volume * 1.2, 1.0);
          config.rate = Math.min(config.rate * 1.1, 2.0);
          break;
        case 'love':
          config.pitch = Math.min(config.pitch * 1.05, 2.0);
          config.rate = Math.max(config.rate * 0.95, 0.1);
          break;
        case 'fear':
          config.volume = Math.max(config.volume * 0.8, 0.1);
          config.rate = Math.min(config.rate * 1.15, 2.0);
          break;
      }
    }
    
    return config;
  }

  /**
   * Find best voice for personality
   */
  private findBestVoiceForPersonality(personality: PersonalityProfile): VoiceProfile {
    const matches = this.getPersonalityVoiceMatches(personality);
    return matches.length > 0 ? 
      this.voiceProfiles.find(v => v.id === matches[0].voiceId) || this.config.voice :
      this.config.voice;
  }

  /**
   * Get personality voice matches
   */
  getPersonalityVoiceMatches(personality: PersonalityProfile): VoicePersonalityMatch[] {
    const matches: VoicePersonalityMatch[] = [];
    
    this.voiceProfiles.forEach(voice => {
      const score = this.calculatePersonalityCompatibility(voice, personality);
      
      if (score > 50) {
        matches.push({
          voiceId: voice.id,
          personalityScore: score,
          traitAlignment: {
            extraversion: this.calculateTraitAlignment(voice.personalityMatch.extraversion, personality.traits.extraversion),
            agreeableness: this.calculateTraitAlignment(voice.personalityMatch.agreeableness, personality.traits.agreeableness),
            openness: this.calculateTraitAlignment(voice.personalityMatch.openness, personality.traits.openness),
            conscientiousness: this.calculateTraitAlignment(voice.personalityMatch.conscientiousness, personality.traits.conscientiousness),
            neuroticism: this.calculateTraitAlignment(voice.personalityMatch.neuroticism, personality.traits.neuroticism),
          },
          emotionalCompatibility: this.calculateEmotionalCompatibility(voice, personality),
          recommendationReason: this.generateRecommendationReason(voice, personality, score),
        });
      }
    });
    
    return matches.sort((a, b) => b.personalityScore - a.personalityScore);
  }

  /**
   * Calculate personality compatibility score
   */
  private calculatePersonalityCompatibility(voice: VoiceProfile, personality: PersonalityProfile): number {
    const traits = [
      this.calculateTraitAlignment(voice.personalityMatch.extraversion, personality.traits.extraversion),
      this.calculateTraitAlignment(voice.personalityMatch.agreeableness, personality.traits.agreeableness),
      this.calculateTraitAlignment(voice.personalityMatch.openness, personality.traits.openness),
      this.calculateTraitAlignment(voice.personalityMatch.conscientiousness, personality.traits.conscientiousness),
      100 - this.calculateTraitAlignment(voice.personalityMatch.neuroticism, personality.traits.neuroticism), // Inverse for neuroticism
    ];
    
    return traits.reduce((sum, score) => sum + score, 0) / traits.length;
  }

  /**
   * Calculate trait alignment
   */
  private calculateTraitAlignment(voiceValue: number, personalityValue: number): number {
    const difference = Math.abs(voiceValue - personalityValue);
    return Math.max(0, 100 - difference);
  }

  /**
   * Calculate emotional compatibility
   */
  private calculateEmotionalCompatibility(voice: VoiceProfile, personality: PersonalityProfile): number {
    // Simplified compatibility based on emotional range and personality
    let score = 0;
    
    if (personality.behaviors.affectionLevel > 70 && voice.emotionalRange.canExpressLove) score += 20;
    if (personality.traits.extraversion > 70 && voice.emotionalRange.canExpressJoy) score += 20;
    if (personality.behaviors.supportiveness > 70 && voice.emotionalRange.canExpressSadness) score += 15;
    if (personality.traits.openness > 70 && voice.emotionalRange.canExpressSurprise) score += 15;
    
    return Math.min(score + 30, 100); // Base score of 30
  }

  /**
   * Generate recommendation reason
   */
  private generateRecommendationReason(voice: VoiceProfile, personality: PersonalityProfile, score: number): string {
    if (score > 85) {
      return `Perfect match for your ${personality.traits.extraversion > 70 ? 'outgoing' : 'thoughtful'} personality`;
    } else if (score > 70) {
      return `Great compatibility with your personality traits`;
    } else {
      return `Good alternative voice option`;
    }
  }

  /**
   * Speak utterance and return result
   */
  private async speakUtterance(
    utterance: SpeechSynthesisUtterance,
    request: VoiceSynthesisRequest
  ): Promise<VoiceSynthesisResult> {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      let audioUrl: string | undefined;
      let waveformData: number[] | undefined;
      
      utterance.onend = () => {
        const duration = Date.now() - startTime;
        
        resolve({
          audioUrl,
          duration,
          waveformData,
          emotion: request.emotion || { primary: 'joy', intensity: 0.5, valence: 0.5, arousal: 0.3 },
          personality: request.personality,
          success: true,
        });
      };
      
      utterance.onerror = (event) => {
        reject(new Error(`Speech synthesis failed: ${event.error}`));
      };
      
      this.currentUtterance = utterance;
      this.synthesis.speak(utterance);
    });
  }

  /**
   * Setup audio visualization
   */
  private setupAudioVisualization(): void {
    // This would set up audio analysis for real-time visualization
    // For now, we'll simulate visualization data
    const updateVisualization = () => {
      if (this.currentState === 'speaking') {
        const data: AudioVisualizationData = {
          waveform: Array.from({ length: 128 }, () => Math.random()),
          frequency: Array.from({ length: 64 }, () => Math.random()),
          volume: Math.random(),
          isActive: true,
          timestamp: Date.now(),
        };
        
        this.eventHandlers.onVisualizationData(data);
        setTimeout(updateVisualization, 50);
      }
    };
    
    if (this.currentState === 'speaking') {
      updateVisualization();
    }
  }

  /**
   * Utility methods
   */
  private createDefaultVoiceProfile(): VoiceProfile {
    return {
      id: 'default',
      name: 'Default Voice',
      gender: 'female',
      age: 'adult',
      accent: 'en-US',
      tone: 'warm',
      personalityMatch: {
        extraversion: 60,
        agreeableness: 70,
        openness: 60,
        conscientiousness: 60,
        neuroticism: 40,
      },
      emotionalRange: {
        canExpressJoy: true,
        canExpressSadness: true,
        canExpressAnger: false,
        canExpressFear: true,
        canExpressLove: true,
        canExpressSurprise: true,
      },
    };
  }

  private detectGender(voiceName: string): 'male' | 'female' | 'neutral' {
    const name = voiceName.toLowerCase();
    if (name.includes('female') || name.includes('woman') || name.includes('girl')) return 'female';
    if (name.includes('male') || name.includes('man') || name.includes('boy')) return 'male';
    // Common female voice names
    if (name.includes('samantha') || name.includes('susan') || name.includes('victoria') || 
        name.includes('karen') || name.includes('zira') || name.includes('hazel')) return 'female';
    // Common male voice names
    if (name.includes('david') || name.includes('mark') || name.includes('alex') || 
        name.includes('tom') || name.includes('daniel')) return 'male';
    return 'neutral';
  }

  private detectAge(voiceName: string): 'young' | 'adult' | 'mature' {
    const name = voiceName.toLowerCase();
    if (name.includes('young') || name.includes('teen') || name.includes('child')) return 'young';
    if (name.includes('mature') || name.includes('elder') || name.includes('senior')) return 'mature';
    return 'adult';
  }

  private detectTone(voiceName: string): 'warm' | 'cool' | 'neutral' | 'cheerful' | 'sultry' | 'mysterious' {
    const name = voiceName.toLowerCase();
    if (name.includes('warm') || name.includes('friendly')) return 'warm';
    if (name.includes('cool') || name.includes('professional')) return 'cool';
    if (name.includes('cheerful') || name.includes('bright')) return 'cheerful';
    if (name.includes('sultry') || name.includes('seductive')) return 'sultry';
    if (name.includes('mysterious') || name.includes('dramatic')) return 'mysterious';
    return 'neutral';
  }

  private calculatePersonalityMatch(
    gender: 'male' | 'female' | 'neutral',
    age: 'young' | 'adult' | 'mature',
    tone: string
  ) {
    // Base personality match calculation
    const base = {
      extraversion: 50,
      agreeableness: 50,
      openness: 50,
      conscientiousness: 50,
      neuroticism: 50,
    };
    
    // Adjust based on characteristics
    if (gender === 'female') {
      base.agreeableness += 10;
      base.neuroticism += 5;
    }
    
    if (age === 'young') {
      base.extraversion += 15;
      base.openness += 10;
    } else if (age === 'mature') {
      base.conscientiousness += 15;
      base.neuroticism -= 10;
    }
    
    switch (tone) {
      case 'warm':
        base.agreeableness += 20;
        base.extraversion += 10;
        break;
      case 'cheerful':
        base.extraversion += 25;
        base.neuroticism -= 15;
        break;
      case 'mysterious':
        base.openness += 20;
        base.extraversion -= 10;
        break;
    }
    
    return base;
  }

  private findSystemVoiceForProfile(profile: VoiceProfile): SpeechSynthesisVoice | null {
    // Try to find a system voice that matches the profile
    const preferredGender = profile.gender;
    const preferredLang = profile.accent;
    
    const matchingVoices = this.availableVoices.filter(voice => {
      const nameMatches = this.detectGender(voice.name) === preferredGender;
      const langMatches = voice.lang.startsWith(preferredLang.split('-')[0]);
      return nameMatches || langMatches;
    });
    
    return matchingVoices.length > 0 ? matchingVoices[0] : this.availableVoices[0] || null;
  }

  private setState(state: VoiceState): void {
    this.currentState = state;
    this.eventHandlers.onStateChange(state);
  }

  private handleSynthesisError(error: string): void {
    const voiceError: VoiceError = {
      type: 'synthesis_failed',
      message: `Speech synthesis error: ${error}`,
      recoverable: true,
      suggestions: ['Try a different voice', 'Check audio output settings'],
    };
    
    this.setState('error');
    this.eventHandlers.onSpeechError(voiceError);
  }

  /**
   * Public methods for configuration
   */
  updateConfig(config: Partial<VoiceSynthesisConfig>): void {
    this.config = { ...this.config, ...config };
  }

  setVoiceProfile(profileId: string): boolean {
    const profile = this.voiceProfiles.find(v => v.id === profileId);
    if (profile) {
      this.config.voice = profile;
      return true;
    }
    return false;
  }

  getAvailableVoiceProfiles(): VoiceProfile[] {
    return this.voiceProfiles;
  }

  getCurrentConfig(): VoiceSynthesisConfig {
    return this.config;
  }

  getCurrentState(): VoiceState {
    return this.currentState;
  }

  /**
   * Speech control methods
   */
  pauseSpeech(): void {
    if (this.synthesis.speaking) {
      this.synthesis.pause();
    }
  }

  resumeSpeech(): void {
    if (this.synthesis.paused) {
      this.synthesis.resume();
    }
  }

  stopSpeech(): void {
    this.synthesis.cancel();
    this.currentUtterance = null;
    this.setState('idle');
  }

  isSpeaking(): boolean {
    return this.synthesis.speaking;
  }

  /**
   * Event handlers
   */
  onSpeechStart(handler: () => void): void {
    this.eventHandlers.onSpeechStart = handler;
  }

  onSpeechEnd(handler: () => void): void {
    this.eventHandlers.onSpeechEnd = handler;
  }

  onSpeechError(handler: (error: VoiceError) => void): void {
    this.eventHandlers.onSpeechError = handler;
  }

  onStateChange(handler: (state: VoiceState) => void): void {
    this.eventHandlers.onStateChange = handler;
  }

  onVisualizationData(handler: (data: AudioVisualizationData) => void): void {
    this.eventHandlers.onVisualizationData = handler;
  }

  /**
   * Test voice with sample text
   */
  async testVoice(profileId: string, personality: PersonalityProfile): Promise<void> {
    const originalProfile = this.config.voice;
    
    try {
      this.setVoiceProfile(profileId);
      
      const sampleText = personality.traits.extraversion > 70 
        ? "Hi there! I'm so excited to talk with you! This is how I sound when I'm happy!"
        : "Hello. This is how my voice sounds. I hope you find it pleasant and soothing.";
      
      await this.synthesizeSpeech({
        text: sampleText,
        personality,
        priority: 'normal',
        enableInterruption: true,
        emotion: { primary: 'joy', intensity: 0.7, valence: 0.8, arousal: 0.6 },
      });
    } finally {
      this.config.voice = originalProfile;
    }
  }

  /**
   * Cleanup
   */
  dispose(): void {
    this.stopSpeech();
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
    }
  }
}

export default VoiceSynthesisService;