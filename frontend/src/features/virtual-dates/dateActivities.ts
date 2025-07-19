import { DateActivity, DateActivityType } from './types';
import {
  Movie,
  Stars,
  LocalDining,
  Park,
  BeachAccess,
  Restaurant,
  SportsEsports,
  MusicNote,
  Grass,
  Palette,
  AudioTrack,
  Favorite,
} from '@mui/icons-material';

export const dateActivities: Record<DateActivityType, DateActivity> = {
  movie_night: {
    type: 'movie_night',
    title: 'Movie Night',
    description: 'Cuddle up and watch a romantic movie together',
    icon: 'Movie',
    suggestedDuration: 120,
    moodTags: ['cozy', 'intimate', 'relaxing'],
    settings: {
      ambiance: 'intimate',
      music: {
        genre: 'soft instrumental',
      },
      visualTheme: {
        background: 'cozy_living_room',
        effects: ['candlelight', 'dim_lighting'],
      },
      conversation: {
        topics: ['favorite scenes', 'movie meanings', 'shared dreams'],
        depth: 'meaningful',
      },
    },
  },
  stargazing: {
    type: 'stargazing',
    title: 'Stargazing',
    description: 'Lie under the stars and share your dreams',
    icon: 'Stars',
    suggestedDuration: 90,
    moodTags: ['romantic', 'dreamy', 'peaceful'],
    settings: {
      ambiance: 'romantic',
      music: {
        genre: 'ambient space',
      },
      visualTheme: {
        background: 'night_sky',
        effects: ['shooting_stars', 'moonlight'],
      },
      conversation: {
        topics: ['constellations', 'wishes', 'future together', 'deep thoughts'],
        depth: 'deep',
      },
    },
  },
  candlelit_dinner: {
    type: 'candlelit_dinner',
    title: 'Candlelit Dinner',
    description: 'Enjoy an intimate dinner by candlelight',
    icon: 'LocalDining',
    suggestedDuration: 90,
    moodTags: ['romantic', 'elegant', 'intimate'],
    settings: {
      ambiance: 'romantic',
      music: {
        genre: 'jazz',
      },
      visualTheme: {
        background: 'elegant_restaurant',
        effects: ['candlelight', 'soft_glow'],
      },
      conversation: {
        topics: ['favorite memories', 'gratitude', 'love languages'],
        depth: 'meaningful',
      },
    },
  },
  walk_in_park: {
    type: 'walk_in_park',
    title: 'Walk in the Park',
    description: 'Take a leisurely stroll through a beautiful park',
    icon: 'Park',
    suggestedDuration: 60,
    moodTags: ['peaceful', 'refreshing', 'casual'],
    settings: {
      ambiance: 'playful',
      music: {
        genre: 'nature sounds',
      },
      visualTheme: {
        background: 'sunny_park',
        effects: ['birds', 'gentle_breeze'],
      },
      conversation: {
        topics: ['childhood memories', 'favorite seasons', 'simple joys'],
        depth: 'light',
      },
    },
  },
  beach_sunset: {
    type: 'beach_sunset',
    title: 'Beach Sunset',
    description: 'Watch the sunset together on a beautiful beach',
    icon: 'BeachAccess',
    suggestedDuration: 75,
    moodTags: ['romantic', 'serene', 'breathtaking'],
    settings: {
      ambiance: 'romantic',
      music: {
        genre: 'acoustic guitar',
      },
      visualTheme: {
        background: 'beach_sunset',
        effects: ['waves', 'golden_hour'],
      },
      conversation: {
        topics: ['dreams', 'perfect moments', 'what love means'],
        depth: 'deep',
      },
    },
  },
  cooking_together: {
    type: 'cooking_together',
    title: 'Cooking Together',
    description: 'Prepare a delicious meal side by side',
    icon: 'Restaurant',
    suggestedDuration: 120,
    moodTags: ['fun', 'collaborative', 'warm'],
    settings: {
      ambiance: 'playful',
      music: {
        genre: 'upbeat jazz',
      },
      visualTheme: {
        background: 'modern_kitchen',
        effects: ['steam', 'warm_lighting'],
      },
      conversation: {
        topics: ['favorite foods', 'family recipes', 'cooking disasters'],
        depth: 'light',
      },
    },
  },
  game_night: {
    type: 'game_night',
    title: 'Game Night',
    description: 'Play games and enjoy friendly competition',
    icon: 'SportsEsports',
    suggestedDuration: 90,
    moodTags: ['playful', 'exciting', 'competitive'],
    settings: {
      ambiance: 'playful',
      music: {
        genre: 'upbeat pop',
      },
      visualTheme: {
        background: 'cozy_game_room',
        effects: ['colorful_lights', 'excitement'],
      },
      conversation: {
        topics: ['strategies', 'playful banter', 'victory dances'],
        depth: 'light',
      },
    },
  },
  dancing: {
    type: 'dancing',
    title: 'Dancing',
    description: 'Sway together to your favorite music',
    icon: 'MusicNote',
    suggestedDuration: 60,
    moodTags: ['romantic', 'passionate', 'connected'],
    settings: {
      ambiance: 'intimate',
      music: {
        genre: 'slow dance',
      },
      visualTheme: {
        background: 'dance_floor',
        effects: ['soft_spotlight', 'sparkles'],
      },
      conversation: {
        topics: ['favorite songs', 'first dance', 'rhythm of love'],
        depth: 'meaningful',
      },
    },
  },
  picnic: {
    type: 'picnic',
    title: 'Picnic',
    description: 'Enjoy a romantic picnic in a scenic location',
    icon: 'Grass',
    suggestedDuration: 90,
    moodTags: ['relaxing', 'sweet', 'natural'],
    settings: {
      ambiance: 'romantic',
      music: {
        genre: 'acoustic folk',
      },
      visualTheme: {
        background: 'meadow_flowers',
        effects: ['butterflies', 'sunlight'],
      },
      conversation: {
        topics: ['nature', 'simple pleasures', 'future picnics'],
        depth: 'meaningful',
      },
    },
  },
  art_gallery: {
    type: 'art_gallery',
    title: 'Art Gallery',
    description: 'Explore art and share your interpretations',
    icon: 'Palette',
    suggestedDuration: 90,
    moodTags: ['cultured', 'thoughtful', 'inspiring'],
    settings: {
      ambiance: 'romantic',
      music: {
        genre: 'classical',
      },
      visualTheme: {
        background: 'modern_gallery',
        effects: ['soft_lighting', 'echoes'],
      },
      conversation: {
        topics: ['art interpretation', 'creativity', 'emotional responses'],
        depth: 'deep',
      },
    },
  },
  concert: {
    type: 'concert',
    title: 'Concert',
    description: 'Experience live music together',
    icon: 'AudioTrack',
    suggestedDuration: 120,
    moodTags: ['exciting', 'energetic', 'memorable'],
    settings: {
      ambiance: 'adventurous',
      music: {
        genre: 'live performance',
      },
      visualTheme: {
        background: 'concert_venue',
        effects: ['stage_lights', 'crowd_energy'],
      },
      conversation: {
        topics: ['music tastes', 'concert memories', 'favorite artists'],
        depth: 'light',
      },
    },
  },
  custom: {
    type: 'custom',
    title: 'Custom Date',
    description: 'Create your own unique date experience',
    icon: 'Favorite',
    suggestedDuration: 90,
    moodTags: ['unique', 'personalized', 'special'],
    settings: {
      ambiance: 'romantic',
      music: {
        genre: 'personalized',
      },
      visualTheme: {
        background: 'custom',
        effects: [],
      },
      conversation: {
        topics: [],
        depth: 'meaningful',
      },
    },
  },
};

export const getActivityIcon = (type: DateActivityType) => {
  const iconMap = {
    movie_night: Movie,
    stargazing: Stars,
    candlelit_dinner: LocalDining,
    walk_in_park: Park,
    beach_sunset: BeachAccess,
    cooking_together: Restaurant,
    game_night: SportsEsports,
    dancing: MusicNote,
    picnic: Grass,
    art_gallery: Palette,
    concert: AudioTrack,
    custom: Favorite,
  };
  return iconMap[type] || Favorite;
};

export const getDatePhasePrompts = (phase: string) => {
  const prompts = {
    greeting: [
      "You look amazing tonight!",
      "I've been looking forward to this all day",
      "Ready for our special time together?",
    ],
    settling_in: [
      "What would you like to do first?",
      "Make yourself comfortable",
      "This feels perfect already",
    ],
    main_activity: [
      "This is wonderful",
      "I love sharing this with you",
      "What do you think so far?",
    ],
    deep_conversation: [
      "Tell me what's in your heart",
      "I want to know everything about you",
      "This moment feels so special",
    ],
    special_moment: [
      "Come closer",
      "I have something to tell you",
      "This is perfect",
    ],
    winding_down: [
      "I don't want this to end",
      "Thank you for tonight",
      "When can we do this again?",
    ],
    goodbye: [
      "Sweet dreams",
      "I'll be thinking of you",
      "Until next time, my love",
    ],
  };
  return prompts[phase] || [];
};