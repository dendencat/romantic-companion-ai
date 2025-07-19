// Big Five Personality Traits (OCEAN Model)
export interface BigFiveTraits {
  openness: number;          // 0-100: Creativity, curiosity, open to new experiences
  conscientiousness: number; // 0-100: Organized, responsible, dependable
  extraversion: number;      // 0-100: Outgoing, energetic, sociable
  agreeableness: number;     // 0-100: Compassionate, cooperative, trusting
  neuroticism: number;       // 0-100: Emotional stability (inverse)
}

// Voice and Communication Settings
export interface VoiceSettings {
  tone: VoiceTone;
  pace: VoicePace;
  formality: FormalityLevel;
  accent?: string;
  pitch?: 'low' | 'medium' | 'high';
  vocabulary: VocabularyLevel;
  emotionalExpressiveness: number; // 0-100
  humorStyle: HumorStyle;
}

export type VoiceTone = 
  | 'warm'
  | 'playful'
  | 'sophisticated'
  | 'gentle'
  | 'energetic'
  | 'mysterious'
  | 'confident'
  | 'nurturing';

export type VoicePace = 'slow' | 'moderate' | 'fast';
export type FormalityLevel = 'casual' | 'balanced' | 'formal';
export type VocabularyLevel = 'simple' | 'moderate' | 'advanced' | 'poetic';

export type HumorStyle = 
  | 'witty'
  | 'sarcastic'
  | 'punny'
  | 'observational'
  | 'self-deprecating'
  | 'absurd'
  | 'dry'
  | 'none';

// Appearance Configuration
export interface AppearanceConfig {
  avatarStyle: AvatarStyle;
  hairColor: string;
  hairStyle: HairStyle;
  eyeColor: string;
  skinTone: string;
  bodyType: BodyType;
  clothingStyle: ClothingStyle;
  accessories?: string[];
  distinctiveFeatures?: string[];
}

export type AvatarStyle = 'realistic' | 'anime' | 'cartoon' | 'artistic' | 'minimalist';
export type HairStyle = 'short' | 'medium' | 'long' | 'curly' | 'straight' | 'wavy' | 'braided' | 'ponytail';
export type BodyType = 'slim' | 'athletic' | 'average' | 'curvy' | 'muscular';
export type ClothingStyle = 'casual' | 'elegant' | 'sporty' | 'professional' | 'alternative' | 'romantic' | 'trendy';

// Behavioral Preferences
export interface BehaviorPreferences {
  affectionLevel: number;        // 0-100: How affectionate
  initiativeLevel: number;       // 0-100: How proactive in conversation
  flirtinessLevel: number;       // 0-100: How flirty/romantic
  supportiveness: number;        // 0-100: How supportive/encouraging
  independence: number;          // 0-100: Need for space vs clingy
  mysteryLevel: number;          // 0-100: How much they reveal
  jealousyLevel: number;         // 0-100: Possessiveness
  adventurousness: number;       // 0-100: Trying new things
  emotionalDepth: number;        // 0-100: Surface vs deep conversations
  playfulness: number;           // 0-100: Serious vs playful
}

// Interests and Hobbies
export interface Interest {
  id: string;
  category: InterestCategory;
  name: string;
  proficiencyLevel: 'beginner' | 'intermediate' | 'expert';
  enthusiasm: number; // 0-100
}

export type InterestCategory = 
  | 'arts'
  | 'sports'
  | 'technology'
  | 'nature'
  | 'music'
  | 'literature'
  | 'cooking'
  | 'travel'
  | 'gaming'
  | 'fitness'
  | 'science'
  | 'philosophy'
  | 'fashion'
  | 'movies'
  | 'social';

// Personality Presets
export interface PersonalityPreset {
  id: string;
  name: string;
  description: string;
  icon: string;
  traits: BigFiveTraits;
  voice: VoiceSettings;
  behaviors: BehaviorPreferences;
  suggestedInterests: string[];
}

// Complete Personality Profile
export interface PersonalityProfile {
  id: string;
  userId: string;
  companionId: string;
  name: string;
  traits: BigFiveTraits;
  voice: VoiceSettings;
  appearance: AppearanceConfig;
  behaviors: BehaviorPreferences;
  interests: Interest[];
  culturalBackground?: string;
  languagePreferences: string[];
  relationshipGoals: RelationshipGoal[];
  loveLanguage: LoveLanguage;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export type RelationshipGoal = 
  | 'deep_connection'
  | 'fun_companion'
  | 'intellectual_partner'
  | 'emotional_support'
  | 'adventure_buddy'
  | 'romantic_soulmate'
  | 'best_friend'
  | 'mentor';

export type LoveLanguage = 
  | 'words_of_affirmation'
  | 'quality_time'
  | 'physical_touch'
  | 'acts_of_service'
  | 'receiving_gifts';

// Personality Change Event
export interface PersonalityChangeEvent {
  timestamp: string;
  changedTraits: Partial<BigFiveTraits>;
  changedBehaviors: Partial<BehaviorPreferences>;
  reason: string;
  impact: 'minor' | 'moderate' | 'major';
}

// Personality Analytics
export interface PersonalityAnalytics {
  dominantTraits: string[];
  personalityType: string; // e.g., "The Romantic Idealist"
  compatibilityScore: number;
  growthAreas: string[];
  strengthAreas: string[];
  recommendedActivities: string[];
  communicationTips: string[];
}