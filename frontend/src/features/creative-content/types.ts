export interface Poem {
  id: string;
  companionId: string;
  userId: string;
  title: string;
  content: string;
  style: PoemStyle;
  theme: string;
  mood: string;
  dedicatedTo?: string;
  occasion?: string;
  metadata: {
    lineCount: number;
    wordCount: number;
    rhymeScheme?: string;
    meter?: string;
  };
  createdAt: string;
  isFavorite: boolean;
  rating?: number;
}

export type PoemStyle = 
  | 'sonnet'
  | 'haiku'
  | 'free_verse'
  | 'rhyming_couplets'
  | 'limerick'
  | 'acrostic'
  | 'ballad'
  | 'ode'
  | 'villanelle'
  | 'custom';

export interface PoemGenerationRequest {
  companionId: string;
  style: PoemStyle;
  theme: string;
  mood: string;
  includeElements?: string[];
  personalDetails?: {
    partnerName?: string;
    specialMemory?: string;
    favoriteThings?: string[];
  };
  length?: 'short' | 'medium' | 'long';
}

export interface LoveLetter {
  id: string;
  companionId: string;
  userId: string;
  subject: string;
  content: string;
  template: LetterTemplate;
  occasion: string;
  tone: LetterTone;
  elements: LetterElement[];
  signature: string;
  postscript?: string;
  createdAt: string;
  isSent: boolean;
  response?: {
    content: string;
    receivedAt: string;
    emotion: string;
  };
}

export type LetterTemplate = 
  | 'classic_romantic'
  | 'playful_flirty'
  | 'deep_emotional'
  | 'anniversary'
  | 'apology'
  | 'confession'
  | 'distance'
  | 'good_morning'
  | 'good_night'
  | 'custom';

export type LetterTone = 
  | 'passionate'
  | 'tender'
  | 'playful'
  | 'sincere'
  | 'poetic'
  | 'humorous'
  | 'nostalgic'
  | 'hopeful';

export type LetterElement = 
  | 'shared_memory'
  | 'future_plans'
  | 'compliments'
  | 'promises'
  | 'quotes'
  | 'inside_jokes'
  | 'gratitude'
  | 'dreams';

export interface LetterGenerationRequest {
  companionId: string;
  template: LetterTemplate;
  occasion: string;
  tone: LetterTone;
  elements: LetterElement[];
  personalContext?: {
    recentEvents?: string[];
    specificMessage?: string;
    relationshipDuration?: number;
  };
}

export interface Compliment {
  id: string;
  companionId: string;
  content: string;
  category: ComplimentCategory;
  intensity: 'subtle' | 'moderate' | 'intense';
  context: string;
  reaction?: string;
  createdAt: string;
  effectiveness: number; // 0-100
}

export type ComplimentCategory = 
  | 'appearance'
  | 'personality'
  | 'intelligence'
  | 'talents'
  | 'character'
  | 'achievements'
  | 'style'
  | 'humor'
  | 'kindness'
  | 'general';

export interface ComplimentRequest {
  companionId: string;
  category?: ComplimentCategory;
  intensity?: 'subtle' | 'moderate' | 'intense';
  context?: string;
  basedOn?: string; // Recent interaction or observation
}

export interface PetName {
  id: string;
  companionId: string;
  name: string;
  language: string;
  meaning: string;
  category: PetNameCategory;
  intimacyLevel: number; // 1-10
  culturalOrigin?: string;
  usage: {
    frequency: number;
    firstUsed: string;
    contexts: string[];
  };
  reaction: 'loved' | 'liked' | 'neutral' | 'disliked';
}

export type PetNameCategory = 
  | 'sweet'
  | 'playful'
  | 'romantic'
  | 'unique'
  | 'classic'
  | 'nature'
  | 'celestial'
  | 'food'
  | 'animal'
  | 'custom';

export interface CreativeContentStats {
  totalPoems: number;
  totalLetters: number;
  totalCompliments: number;
  favoritePoetStyle: PoemStyle;
  mostEffectiveTone: LetterTone;
  averageComplimentEffectiveness: number;
  petNamesInUse: number;
  contentByMood: Record<string, number>;
  contentByOccasion: Record<string, number>;
}