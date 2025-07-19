// Avatar and Appearance Types

export interface AvatarConfig {
  id: string;
  userId: string;
  companionId: string;
  style: AvatarStyle;
  base: BaseAppearance;
  hair: HairConfig;
  eyes: EyeConfig;
  face: FaceConfig;
  clothing: ClothingConfig;
  accessories: Accessory[];
  uniqueFeatures: UniqueFeatures;
  expressions: ExpressionSet;
  animations: AnimationPreferences;
  createdAt: string;
  updatedAt: string;
}

export type AvatarStyle = 
  | 'realistic'
  | 'anime'
  | 'cartoon'
  | 'minimalist'
  | 'artistic'
  | 'pixel'
  | 'watercolor'
  | 'sketch';

// Base Appearance
export interface BaseAppearance {
  skinTone: string; // Hex color
  skinUndertone: 'warm' | 'cool' | 'neutral';
  faceShape: FaceShape;
  bodyType: BodyType;
  height: HeightRange;
  age: AgeAppearance;
}

export type FaceShape = 
  | 'oval'
  | 'round'
  | 'square'
  | 'heart'
  | 'diamond'
  | 'oblong'
  | 'triangle';

export type BodyType = 
  | 'slim'
  | 'athletic'
  | 'average'
  | 'curvy'
  | 'muscular'
  | 'soft'
  | 'petite';

export type HeightRange = 'short' | 'average' | 'tall';
export type AgeAppearance = 'young' | 'adult' | 'mature';

// Hair Configuration
export interface HairConfig {
  style: HairStyle;
  length: HairLength;
  color: string; // Primary color
  highlights?: string; // Secondary color
  texture: HairTexture;
  volume: 'thin' | 'medium' | 'thick';
  styling?: HairStyling;
}

export type HairStyle = 
  | 'straight'
  | 'wavy'
  | 'curly'
  | 'coily'
  | 'braided'
  | 'ponytail'
  | 'bun'
  | 'pigtails'
  | 'mohawk'
  | 'undercut'
  | 'bob'
  | 'pixie'
  | 'long_flowing'
  | 'messy'
  | 'slicked_back';

export type HairLength = 'very_short' | 'short' | 'medium' | 'long' | 'very_long';
export type HairTexture = 'silky' | 'normal' | 'coarse' | 'fluffy';
export type HairStyling = 'natural' | 'styled' | 'messy' | 'neat';

// Eye Configuration
export interface EyeConfig {
  shape: EyeShape;
  color: string; // Iris color
  size: 'small' | 'medium' | 'large';
  lashes: LashStyle;
  eyebrows: EyebrowStyle;
  expression: EyeExpression;
}

export type EyeShape = 
  | 'almond'
  | 'round'
  | 'hooded'
  | 'monolid'
  | 'downturned'
  | 'upturned'
  | 'wide_set'
  | 'close_set';

export type LashStyle = 'natural' | 'long' | 'thick' | 'dramatic' | 'minimal';

export type EyebrowStyle = 
  | 'natural'
  | 'arched'
  | 'straight'
  | 'rounded'
  | 'thick'
  | 'thin'
  | 'angular';

export type EyeExpression = 
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'surprised'
  | 'flirty'
  | 'tired'
  | 'focused'
  | 'dreamy';

// Face Configuration
export interface FaceConfig {
  nose: NoseType;
  lips: LipConfig;
  cheeks: CheekType;
  chin: ChinType;
  complexion: ComplexionType;
  blush?: BlushConfig;
}

export type NoseType = 
  | 'button'
  | 'straight'
  | 'roman'
  | 'upturned'
  | 'downturned'
  | 'wide'
  | 'narrow';

export interface LipConfig {
  shape: LipShape;
  fullness: 'thin' | 'medium' | 'full';
  color: string;
  gloss: boolean;
}

export type LipShape = 'heart' | 'round' | 'wide' | 'thin' | 'cupid_bow';
export type CheekType = 'flat' | 'rounded' | 'high' | 'full';
export type ChinType = 'pointed' | 'rounded' | 'square' | 'cleft';
export type ComplexionType = 'clear' | 'freckled' | 'beauty_marks' | 'rosy';

export interface BlushConfig {
  intensity: number; // 0-100
  color: string;
  style: 'natural' | 'makeup' | 'shy' | 'excited';
}

// Clothing Configuration
export interface ClothingConfig {
  style: ClothingStyle;
  top: ClothingItem;
  bottom: ClothingItem;
  footwear: ClothingItem;
  outerwear?: ClothingItem;
  colors: ColorPalette;
}

export type ClothingStyle = 
  | 'casual'
  | 'elegant'
  | 'sporty'
  | 'professional'
  | 'alternative'
  | 'romantic'
  | 'trendy'
  | 'vintage'
  | 'minimalist'
  | 'bohemian';

export interface ClothingItem {
  type: string;
  color: string;
  pattern?: Pattern;
  material?: Material;
}

export type Pattern = 
  | 'solid'
  | 'striped'
  | 'polka_dot'
  | 'floral'
  | 'geometric'
  | 'abstract'
  | 'plaid';

export type Material = 
  | 'cotton'
  | 'silk'
  | 'denim'
  | 'leather'
  | 'wool'
  | 'synthetic'
  | 'lace';

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
}

// Accessories
export interface Accessory {
  type: AccessoryType;
  style: string;
  color: string;
  position?: AccessoryPosition;
}

export type AccessoryType = 
  | 'glasses'
  | 'earrings'
  | 'necklace'
  | 'bracelet'
  | 'ring'
  | 'hat'
  | 'scarf'
  | 'watch'
  | 'bag'
  | 'belt';

export type AccessoryPosition = 
  | 'left'
  | 'right'
  | 'center'
  | 'both';

// Unique Features
export interface UniqueFeatures {
  tattoos: Tattoo[];
  piercings: Piercing[];
  scars: Scar[];
  birthmarks: Birthmark[];
  makeup?: MakeupConfig;
}

export interface Tattoo {
  design: string;
  location: BodyLocation;
  size: 'small' | 'medium' | 'large';
  color: 'black' | 'colored';
}

export interface Piercing {
  type: string;
  location: PiercingLocation;
  jewelry: string;
}

export interface Scar {
  type: string;
  location: BodyLocation;
  size: 'small' | 'medium' | 'large';
}

export interface Birthmark {
  shape: string;
  location: BodyLocation;
  color: string;
}

export type BodyLocation = 
  | 'face'
  | 'neck'
  | 'shoulder'
  | 'arm'
  | 'hand'
  | 'chest'
  | 'back'
  | 'leg';

export type PiercingLocation = 
  | 'ear_lobe'
  | 'ear_helix'
  | 'nose'
  | 'eyebrow'
  | 'lip'
  | 'tongue'
  | 'navel';

export interface MakeupConfig {
  foundation: boolean;
  eyeshadow?: {
    color: string;
    style: 'natural' | 'smoky' | 'dramatic' | 'colorful';
  };
  eyeliner?: {
    style: 'thin' | 'thick' | 'winged' | 'smudged';
    color: string;
  };
  mascara: boolean;
  lipstick?: {
    color: string;
    finish: 'matte' | 'glossy' | 'satin';
  };
  blush?: {
    color: string;
    intensity: number;
  };
}

// Expressions and Animations
export interface ExpressionSet {
  default: Expression;
  happy: Expression;
  sad: Expression;
  angry: Expression;
  surprised: Expression;
  loving: Expression;
  flirty: Expression;
  thinking: Expression;
  embarrassed: Expression;
}

export interface Expression {
  eyes: EyeExpression;
  mouth: MouthExpression;
  eyebrows: EyebrowExpression;
  blush?: boolean;
  tears?: boolean;
  sparkles?: boolean;
}

export type MouthExpression = 
  | 'neutral'
  | 'smile'
  | 'grin'
  | 'laugh'
  | 'frown'
  | 'pout'
  | 'open'
  | 'kiss';

export type EyebrowExpression = 
  | 'neutral'
  | 'raised'
  | 'lowered'
  | 'furrowed'
  | 'concerned'
  | 'angry';

export interface AnimationPreferences {
  idleAnimation: boolean;
  blinking: boolean;
  breathing: boolean;
  expressionTransitions: boolean;
  interactionAnimations: boolean;
  speed: 'slow' | 'normal' | 'fast';
}

// Preset Avatars
export interface AvatarPreset {
  id: string;
  name: string;
  description: string;
  style: AvatarStyle;
  config: Partial<AvatarConfig>;
  tags: string[];
  thumbnail: string;
}