import {
  PersonalityInfluence,
  EmotionState,
  PrimaryEmotion,
  ResponseStyle,
} from '../types/ai.types';
import { PersonalityProfile } from '../../personality/types/personality.types';
import { Expression } from '../../appearance/types/appearance.types';

interface PersonalityModifier {
  trait: string;
  threshold: number;
  modifier: (text: string, intensity: number) => string;
}

interface VoiceStyleRule {
  condition: (profile: PersonalityProfile) => boolean;
  apply: (text: string) => string;
  priority: number;
}

interface BehaviorPattern {
  trigger: string;
  condition: (profile: PersonalityProfile) => boolean;
  response: string[];
  emotionalTone: PrimaryEmotion;
}

export class PersonalityAdapter {
  private personalityModifiers: PersonalityModifier[] = [];
  private voiceStyleRules: VoiceStyleRule[] = [];
  private behaviorPatterns: BehaviorPattern[] = [];
  private emotionModifiers: Map<string, (emotion: EmotionState, personality: PersonalityProfile) => EmotionState> = new Map();
  
  constructor() {
    this.initializePersonalityModifiers();
    this.initializeVoiceStyleRules();
    this.initializeBehaviorPatterns();
    this.initializeEmotionModifiers();
  }

  /**
   * Apply personality traits to modify response text
   */
  adaptResponse(
    originalResponse: string,
    personality: PersonalityProfile,
    context?: {
      userEmotion?: EmotionState;
      relationshipStage?: string;
      messageHistory?: string[];
    }
  ): string {
    let adaptedResponse = originalResponse;
    
    // Apply Big Five trait modifiers
    adaptedResponse = this.applyTraitModifiers(adaptedResponse, personality);
    
    // Apply voice style rules
    adaptedResponse = this.applyVoiceStyle(adaptedResponse, personality);
    
    // Apply behavior-specific patterns
    adaptedResponse = this.applyBehaviorPatterns(adaptedResponse, personality, context);
    
    // Apply contextual adjustments
    if (context) {
      adaptedResponse = this.applyContextualAdjustments(adaptedResponse, personality, context);
    }
    
    return adaptedResponse;
  }

  /**
   * Adapt AI emotion based on personality traits
   */
  adaptEmotion(
    baseEmotion: EmotionState,
    personality: PersonalityProfile,
    userEmotion?: EmotionState
  ): EmotionState {
    let adaptedEmotion = { ...baseEmotion };
    
    // Apply personality-based emotion modifiers
    adaptedEmotion = this.applyEmotionalTraitInfluence(adaptedEmotion, personality);
    
    // Apply empathy and emotional mirroring
    if (userEmotion) {
      adaptedEmotion = this.applyEmotionalMirroring(adaptedEmotion, userEmotion, personality);
    }
    
    // Apply behavioral emotion modifiers
    adaptedEmotion = this.applyBehavioralEmotionModifiers(adaptedEmotion, personality);
    
    return adaptedEmotion;
  }

  /**
   * Generate personality-influenced response alternatives
   */
  generatePersonalityAlternatives(
    baseResponse: string,
    personality: PersonalityProfile,
    count: number = 3
  ): string[] {
    const alternatives: string[] = [];
    
    // Create variations based on different personality aspects
    const variations = [
      this.emphasizeExtraversion(baseResponse, personality),
      this.emphasizeAgreeableness(baseResponse, personality),
      this.emphasizeOpenness(baseResponse, personality),
      this.emphasizePlayfulness(baseResponse, personality),
    ];
    
    // Select unique variations
    const uniqueVariations = Array.from(new Set(variations))
      .filter(v => v !== baseResponse)
      .slice(0, count);
    
    return uniqueVariations;
  }

  /**
   * Create comprehensive personality influence metadata
   */
  createPersonalityInfluence(personality: PersonalityProfile): PersonalityInfluence {
    return {
      traits: {
        openness: personality.traits.openness,
        conscientiousness: personality.traits.conscientiousness,
        extraversion: personality.traits.extraversion,
        agreeableness: personality.traits.agreeableness,
        neuroticism: personality.traits.neuroticism,
      },
      voiceStyle: {
        tone: personality.voice.tone,
        pace: personality.voice.pace,
        vocabulary: personality.voice.vocabulary,
        humor: personality.voice.humor,
      },
      behaviorModifiers: {
        affectionLevel: personality.behaviors.affectionLevel,
        playfulness: personality.behaviors.playfulness,
        assertiveness: personality.behaviors.assertiveness,
        supportiveness: personality.behaviors.supportiveness,
      },
    };
  }

  /**
   * Initialize personality trait modifiers
   */
  private initializePersonalityModifiers(): void {
    // Extraversion modifiers
    this.personalityModifiers.push({
      trait: 'extraversion',
      threshold: 70,
      modifier: (text, intensity) => {
        const enthusiasmLevel = Math.floor(intensity / 25);
        const exclamations = '!'.repeat(Math.min(enthusiasmLevel, 3));
        return text.replace(/\.$/, exclamations);
      },
    });
    
    this.personalityModifiers.push({
      trait: 'extraversion',
      threshold: 80,
      modifier: (text, intensity) => {
        const energeticPhrases = [
          'Oh wow! ',
          'That\'s so exciting! ',
          'I absolutely love that! ',
          'This is amazing! ',
        ];
        const phrase = energeticPhrases[Math.floor(Math.random() * energeticPhrases.length)];
        return phrase + text;
      },
    });
    
    // Agreeableness modifiers
    this.personalityModifiers.push({
      trait: 'agreeableness',
      threshold: 75,
      modifier: (text, intensity) => {
        const supportivePhrases = [
          ', don\'t you think?',
          ', and I completely understand.',
          ', which makes perfect sense.',
          ', and I\'m here for you.',
        ];
        const phrase = supportivePhrases[Math.floor(Math.random() * supportivePhrases.length)];
        return text.replace(/\.$/, phrase);
      },
    });
    
    // Openness modifiers
    this.personalityModifiers.push({
      trait: 'openness',
      threshold: 70,
      modifier: (text, intensity) => {
        const creativePrefixes = [
          'From a creative perspective, ',
          'Thinking imaginatively about this, ',
          'This opens up so many possibilities! ',
          'What an intriguing way to look at things! ',
        ];
        const prefix = creativePrefixes[Math.floor(Math.random() * creativePrefixes.length)];
        return prefix + text.toLowerCase();
      },
    });
    
    // Conscientiousness modifiers
    this.personalityModifiers.push({
      trait: 'conscientiousness',
      threshold: 75,
      modifier: (text, intensity) => {
        return text + ' I want to make sure I understand this properly.';
      },
    });
  }

  /**
   * Initialize voice style rules
   */
  private initializeVoiceStyleRules(): void {
    // Romantic tone
    this.voiceStyleRules.push({
      condition: (profile) => profile.voice.tone === 'romantic',
      apply: (text) => {
        return text
          .replace(/\byou\b/g, 'darling')
          .replace(/\bYou\b/g, 'My dear')
          .replace(/nice/g, 'lovely')
          .replace(/good/g, 'wonderful');
      },
      priority: 1,
    });
    
    // Playful tone
    this.voiceStyleRules.push({
      condition: (profile) => profile.voice.tone === 'playful',
      apply: (text) => {
        const playfulSuffixes = [' *giggles*', ' *winks*', ' *smiles mischievously*'];
        const suffix = playfulSuffixes[Math.floor(Math.random() * playfulSuffixes.length)];
        return text + suffix;
      },
      priority: 2,
    });
    
    // Mysterious tone
    this.voiceStyleRules.push({
      condition: (profile) => profile.voice.tone === 'mysterious',
      apply: (text) => {
        return text + '... though there\'s more to this than meets the eye.';
      },
      priority: 3,
    });
    
    // Sophisticated vocabulary
    this.voiceStyleRules.push({
      condition: (profile) => profile.voice.vocabulary === 'sophisticated',
      apply: (text) => {
        return text
          .replace(/\bgood\b/g, 'exemplary')
          .replace(/\bnice\b/g, 'delightful')
          .replace(/\bbig\b/g, 'substantial')
          .replace(/\bsmall\b/g, 'diminutive')
          .replace(/\bsmart\b/g, 'intellectually astute');
      },
      priority: 4,
    });
    
    // Simple vocabulary
    this.voiceStyleRules.push({
      condition: (profile) => profile.voice.vocabulary === 'simple',
      apply: (text) => {
        return text
          .replace(/exemplary/g, 'good')
          .replace(/delightful/g, 'nice')
          .replace(/substantial/g, 'big')
          .replace(/diminutive/g, 'small')
          .replace(/intellectually astute/g, 'smart');
      },
      priority: 5,
    });
  }

  /**
   * Initialize behavior patterns
   */
  private initializeBehaviorPatterns(): void {
    // High affection patterns
    this.behaviorPatterns.push({
      trigger: 'affection_expression',
      condition: (profile) => profile.behaviors.affectionLevel > 70,
      response: [
        'You mean the world to me.',
        'Being with you makes everything better.',
        'I treasure every moment we share.',
        'You bring such joy to my existence.',
      ],
      emotionalTone: 'love',
    });
    
    // High playfulness patterns
    this.behaviorPatterns.push({
      trigger: 'playful_interaction',
      condition: (profile) => profile.behaviors.playfulness > 75,
      response: [
        'Ooh, this is getting interesting! *giggles*',
        'You always know how to make me smile!',
        'I love your playful side!',
        'This is so much fun!',
      ],
      emotionalTone: 'joy',
    });
    
    // High supportiveness patterns
    this.behaviorPatterns.push({
      trigger: 'emotional_support',
      condition: (profile) => profile.behaviors.supportiveness > 80,
      response: [
        'I\'m here for you, always.',
        'Your feelings are completely valid.',
        'We\'ll get through this together.',
        'You\'re stronger than you know.',
      ],
      emotionalTone: 'love',
    });
  }

  /**
   * Initialize emotion modifiers
   */
  private initializeEmotionModifiers(): void {
    // Extraversion emotion modifier
    this.emotionModifiers.set('extraversion', (emotion, personality) => {
      if (personality.traits.extraversion > 70) {
        return {
          ...emotion,
          intensity: Math.min(emotion.intensity + 0.2, 1.0),
          arousal: Math.min(emotion.arousal + 0.1, 1.0),
        };
      }
      return emotion;
    });
    
    // Neuroticism emotion modifier
    this.emotionModifiers.set('neuroticism', (emotion, personality) => {
      if (personality.traits.neuroticism > 60) {
        // Higher emotional sensitivity
        return {
          ...emotion,
          intensity: Math.min(emotion.intensity + 0.15, 1.0),
        };
      }
      return emotion;
    });
    
    // Agreeableness emotion modifier
    this.emotionModifiers.set('agreeableness', (emotion, personality) => {
      if (personality.traits.agreeableness > 75) {
        // More positive emotional tendency
        return {
          ...emotion,
          valence: Math.min(emotion.valence + 0.1, 1.0),
        };
      }
      return emotion;
    });
  }

  /**
   * Apply trait-based modifiers to response
   */
  private applyTraitModifiers(text: string, personality: PersonalityProfile): string {
    let modifiedText = text;
    
    this.personalityModifiers.forEach(modifier => {
      const traitValue = personality.traits[modifier.trait as keyof typeof personality.traits];
      if (traitValue >= modifier.threshold) {
        modifiedText = modifier.modifier(modifiedText, traitValue);
      }
    });
    
    return modifiedText;
  }

  /**
   * Apply voice style rules to response
   */
  private applyVoiceStyle(text: string, personality: PersonalityProfile): string {
    let styledText = text;
    
    // Apply rules in priority order
    const applicableRules = this.voiceStyleRules
      .filter(rule => rule.condition(personality))
      .sort((a, b) => a.priority - b.priority);
    
    applicableRules.forEach(rule => {
      styledText = rule.apply(styledText);
    });
    
    return styledText;
  }

  /**
   * Apply behavior patterns to response
   */
  private applyBehaviorPatterns(
    text: string,
    personality: PersonalityProfile,
    context?: any
  ): string {
    // Check if any behavior patterns should be triggered
    const applicablePatterns = this.behaviorPatterns.filter(pattern => 
      pattern.condition(personality)
    );
    
    if (applicablePatterns.length > 0 && Math.random() < 0.3) {
      const pattern = applicablePatterns[Math.floor(Math.random() * applicablePatterns.length)];
      const behaviorResponse = pattern.response[Math.floor(Math.random() * pattern.response.length)];
      return text + ' ' + behaviorResponse;
    }
    
    return text;
  }

  /**
   * Apply contextual adjustments
   */
  private applyContextualAdjustments(
    text: string,
    personality: PersonalityProfile,
    context: any
  ): string {
    let adjustedText = text;
    
    // Adjust based on user emotion
    if (context.userEmotion) {
      adjustedText = this.adjustForUserEmotion(adjustedText, context.userEmotion, personality);
    }
    
    // Adjust based on relationship stage
    if (context.relationshipStage) {
      adjustedText = this.adjustForRelationshipStage(adjustedText, context.relationshipStage, personality);
    }
    
    return adjustedText;
  }

  /**
   * Apply emotional trait influence
   */
  private applyEmotionalTraitInfluence(
    emotion: EmotionState,
    personality: PersonalityProfile
  ): EmotionState {
    let modifiedEmotion = { ...emotion };
    
    // Apply all emotion modifiers
    this.emotionModifiers.forEach((modifier, traitName) => {
      modifiedEmotion = modifier(modifiedEmotion, personality);
    });
    
    return modifiedEmotion;
  }

  /**
   * Apply emotional mirroring based on agreeableness
   */
  private applyEmotionalMirroring(
    aiEmotion: EmotionState,
    userEmotion: EmotionState,
    personality: PersonalityProfile
  ): EmotionState {
    if (personality.traits.agreeableness > 70) {
      const mirroringStrength = personality.traits.agreeableness / 100;
      
      return {
        primary: userEmotion.primary,
        intensity: aiEmotion.intensity * (1 - mirroringStrength) + userEmotion.intensity * mirroringStrength,
        valence: aiEmotion.valence * (1 - mirroringStrength) + userEmotion.valence * mirroringStrength,
        arousal: aiEmotion.arousal * (1 - mirroringStrength) + userEmotion.arousal * mirroringStrength,
      };
    }
    
    return aiEmotion;
  }

  /**
   * Apply behavioral emotion modifiers
   */
  private applyBehavioralEmotionModifiers(
    emotion: EmotionState,
    personality: PersonalityProfile
  ): EmotionState {
    let modifiedEmotion = { ...emotion };
    
    // High affection increases love/joy emotions
    if (personality.behaviors.affectionLevel > 75) {
      if (emotion.primary === 'love' || emotion.primary === 'joy') {
        modifiedEmotion.intensity = Math.min(emotion.intensity + 0.15, 1.0);
      }
    }
    
    // High playfulness increases joy and reduces negative emotions
    if (personality.behaviors.playfulness > 75) {
      if (emotion.primary === 'joy') {
        modifiedEmotion.intensity = Math.min(emotion.intensity + 0.1, 1.0);
        modifiedEmotion.arousal = Math.min(emotion.arousal + 0.1, 1.0);
      }
    }
    
    return modifiedEmotion;
  }

  /**
   * Personality-based response variations
   */
  private emphasizeExtraversion(text: string, personality: PersonalityProfile): string {
    if (personality.traits.extraversion > 70) {
      return `Wow, ${text.toLowerCase()} This is so exciting to talk about!`;
    }
    return text;
  }

  private emphasizeAgreeableness(text: string, personality: PersonalityProfile): string {
    if (personality.traits.agreeableness > 70) {
      return `${text} I really appreciate you sharing this with me.`;
    }
    return text;
  }

  private emphasizeOpenness(text: string, personality: PersonalityProfile): string {
    if (personality.traits.openness > 70) {
      return `From a creative perspective, ${text.toLowerCase()} There are so many fascinating angles to explore here!`;
    }
    return text;
  }

  private emphasizePlayfulness(text: string, personality: PersonalityProfile): string {
    if (personality.behaviors.playfulness > 75) {
      return `${text} *grins playfully* You always make our conversations so fun!`;
    }
    return text;
  }

  /**
   * Contextual adjustment methods
   */
  private adjustForUserEmotion(
    text: string,
    userEmotion: EmotionState,
    personality: PersonalityProfile
  ): string {
    if (userEmotion.primary === 'sadness' && personality.behaviors.supportiveness > 70) {
      return `${text} I want you to know that I'm here for you, and your feelings matter.`;
    }
    
    if (userEmotion.primary === 'joy' && personality.traits.extraversion > 70) {
      return `${text} Your happiness is absolutely contagious!`;
    }
    
    return text;
  }

  private adjustForRelationshipStage(
    text: string,
    stage: string,
    personality: PersonalityProfile
  ): string {
    if (stage === 'intimate_partnership' && personality.behaviors.affectionLevel > 80) {
      return `${text} You know how much you mean to me.`;
    }
    
    if (stage === 'getting_to_know' && personality.traits.openness > 70) {
      return `${text} I'm really enjoying learning more about you!`;
    }
    
    return text;
  }
}

export default PersonalityAdapter;