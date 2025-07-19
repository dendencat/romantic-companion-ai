import { AvatarConfig, AvatarStyle } from '../types/appearance.types';

// Generate a default avatar configuration
export const generateDefaultAvatar = (): AvatarConfig => {
  return {
    id: `avatar-${Date.now()}`,
    userId: '',
    companionId: '',
    style: 'realistic',
    base: {
      skinTone: '#F5DEB3',
      skinUndertone: 'warm',
      faceShape: 'oval',
      bodyType: 'average',
      height: 'average',
      age: 'adult',
    },
    hair: {
      style: 'straight',
      length: 'medium',
      color: '#8B4513',
      texture: 'normal',
      volume: 'medium',
    },
    eyes: {
      shape: 'almond',
      color: '#8B4513',
      size: 'medium',
      lashes: 'natural',
      eyebrows: 'natural',
      expression: 'neutral',
    },
    face: {
      nose: 'straight',
      lips: {
        shape: 'heart',
        fullness: 'medium',
        color: '#DC143C',
        gloss: false,
      },
      cheeks: 'rounded',
      chin: 'rounded',
      complexion: 'clear',
    },
    clothing: {
      style: 'casual',
      top: {
        type: 'shirt',
        color: '#87CEEB',
        pattern: 'solid',
      },
      bottom: {
        type: 'pants',
        color: '#4169E1',
        pattern: 'solid',
      },
      footwear: {
        type: 'shoes',
        color: '#000000',
      },
      colors: {
        primary: '#87CEEB',
        secondary: '#4169E1',
        accent: '#DC143C',
      },
    },
    accessories: [],
    uniqueFeatures: {
      tattoos: [],
      piercings: [],
      scars: [],
      birthmarks: [],
    },
    expressions: {
      default: {
        eyes: 'neutral',
        mouth: 'neutral',
        eyebrows: 'neutral',
      },
      happy: {
        eyes: 'happy',
        mouth: 'smile',
        eyebrows: 'raised',
      },
      sad: {
        eyes: 'sad',
        mouth: 'frown',
        eyebrows: 'concerned',
      },
      angry: {
        eyes: 'angry',
        mouth: 'frown',
        eyebrows: 'furrowed',
      },
      surprised: {
        eyes: 'surprised',
        mouth: 'open',
        eyebrows: 'raised',
      },
      loving: {
        eyes: 'dreamy',
        mouth: 'smile',
        eyebrows: 'neutral',
        blush: true,
      },
      flirty: {
        eyes: 'flirty',
        mouth: 'smile',
        eyebrows: 'raised',
      },
      thinking: {
        eyes: 'focused',
        mouth: 'neutral',
        eyebrows: 'concerned',
      },
      embarrassed: {
        eyes: 'sad',
        mouth: 'pout',
        eyebrows: 'concerned',
        blush: true,
      },
    },
    animations: {
      idleAnimation: true,
      blinking: true,
      breathing: true,
      expressionTransitions: true,
      interactionAnimations: true,
      speed: 'normal',
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
};

// Random value generators
const randomFromArray = <T>(array: T[]): T => {
  return array[Math.floor(Math.random() * array.length)];
};

const randomColor = (): string => {
  const colors = [
    '#000000', '#8B4513', '#D2691E', '#FFD700', '#FF0000',
    '#800080', '#0000FF', '#008000', '#FF1493', '#C0C0C0',
  ];
  return randomFromArray(colors);
};

const randomSkinTone = (): string => {
  const tones = [
    '#FDBCB4', '#F5DEB3', '#E5B887', '#D2691E',
    '#A0522D', '#8B4513', '#654321', '#3D2314',
  ];
  return randomFromArray(tones);
};

// Randomize avatar based on style
export const randomizeAvatar = (style: AvatarStyle): AvatarConfig => {
  const base = generateDefaultAvatar();
  
  return {
    ...base,
    style,
    base: {
      ...base.base,
      skinTone: randomSkinTone(),
      skinUndertone: randomFromArray(['warm', 'cool', 'neutral']),
      faceShape: randomFromArray(['oval', 'round', 'square', 'heart', 'diamond', 'oblong', 'triangle']),
      bodyType: randomFromArray(['slim', 'athletic', 'average', 'curvy', 'muscular', 'soft', 'petite']),
      height: randomFromArray(['short', 'average', 'tall']),
    },
    hair: {
      ...base.hair,
      style: randomFromArray(['straight', 'wavy', 'curly', 'braided', 'ponytail', 'bun', 'bob', 'pixie', 'long_flowing', 'messy']),
      length: randomFromArray(['very_short', 'short', 'medium', 'long', 'very_long']),
      color: randomColor(),
      texture: randomFromArray(['silky', 'normal', 'coarse', 'fluffy']),
      volume: randomFromArray(['thin', 'medium', 'thick']),
    },
    eyes: {
      ...base.eyes,
      shape: randomFromArray(['almond', 'round', 'hooded', 'monolid', 'downturned', 'upturned', 'wide_set', 'close_set']),
      color: randomFromArray(['#8B4513', '#0000FF', '#008000', '#D2691E', '#808080', '#000000']),
      size: randomFromArray(['small', 'medium', 'large']),
      lashes: randomFromArray(['natural', 'long', 'thick', 'dramatic', 'minimal']),
      eyebrows: randomFromArray(['natural', 'arched', 'straight', 'rounded', 'thick', 'thin', 'angular']),
    },
    face: {
      ...base.face,
      nose: randomFromArray(['button', 'straight', 'roman', 'upturned', 'downturned', 'wide', 'narrow']),
      lips: {
        shape: randomFromArray(['heart', 'round', 'wide', 'thin', 'cupid_bow']),
        fullness: randomFromArray(['thin', 'medium', 'full']),
        color: randomFromArray(['#DC143C', '#FF69B4', '#FF1493', '#C71585', '#DB7093']),
        gloss: Math.random() > 0.5,
      },
      cheeks: randomFromArray(['flat', 'rounded', 'high', 'full']),
      chin: randomFromArray(['pointed', 'rounded', 'square', 'cleft']),
      complexion: randomFromArray(['clear', 'freckled', 'beauty_marks', 'rosy']),
    },
    clothing: {
      ...base.clothing,
      style: randomFromArray(['casual', 'elegant', 'sporty', 'professional', 'alternative', 'romantic', 'trendy', 'vintage']),
      top: {
        type: 'shirt',
        color: randomColor(),
        pattern: randomFromArray(['solid', 'striped', 'polka_dot', 'floral', 'geometric']),
      },
      bottom: {
        type: 'pants',
        color: randomColor(),
        pattern: 'solid',
      },
      colors: {
        primary: randomColor(),
        secondary: randomColor(),
        accent: randomColor(),
      },
    },
  };
};

// Generate avatar from personality traits
export const generateFromPersonality = (traits: any): Partial<AvatarConfig> => {
  const config: Partial<AvatarConfig> = {};
  
  // High openness = more creative/unique styles
  if (traits.openness > 70) {
    config.style = randomFromArray(['anime', 'artistic', 'watercolor']);
    config.hair = {
      ...generateDefaultAvatar().hair,
      color: randomFromArray(['#FF1493', '#800080', '#0000FF', '#00FF00']),
    };
  }
  
  // High extraversion = brighter colors, more accessories
  if (traits.extraversion > 70) {
    config.clothing = {
      ...generateDefaultAvatar().clothing,
      style: randomFromArray(['trendy', 'sporty', 'casual']),
      colors: {
        primary: '#FF69B4',
        secondary: '#87CEEB',
        accent: '#FFD700',
      },
    };
    config.accessories = [
      { type: 'earrings', style: 'hoop', color: '#FFD700' },
    ];
  }
  
  // High agreeableness = softer features
  if (traits.agreeableness > 70) {
    config.face = {
      ...generateDefaultAvatar().face,
      cheeks: 'rounded',
      lips: {
        shape: 'heart',
        fullness: 'full',
        color: '#FFB6C1',
        gloss: true,
      },
    };
  }
  
  return config;
};