export interface VirtualDate {
  id: string;
  companionId: string;
  userId: string;
  scheduledAt: string;
  activity: DateActivity;
  status: DateStatus;
  duration: number; // in minutes
  memory?: DateMemory;
  createdAt: string;
  updatedAt: string;
}

export type DateStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export interface DateActivity {
  type: DateActivityType;
  title: string;
  description: string;
  icon: string;
  settings: DateActivitySettings;
  suggestedDuration: number;
  moodTags: string[];
}

export type DateActivityType = 
  | 'movie_night'
  | 'stargazing'
  | 'candlelit_dinner'
  | 'walk_in_park'
  | 'beach_sunset'
  | 'cooking_together'
  | 'game_night'
  | 'dancing'
  | 'picnic'
  | 'art_gallery'
  | 'concert'
  | 'custom';

export interface DateActivitySettings {
  ambiance?: 'romantic' | 'playful' | 'intimate' | 'adventurous';
  music?: {
    genre: string;
    playlist?: string[];
  };
  visualTheme?: {
    background: string;
    effects: string[];
  };
  conversation?: {
    topics: string[];
    depth: 'light' | 'meaningful' | 'deep';
  };
}

export interface DateMemory {
  id: string;
  dateId: string;
  highlights: string[];
  emotionalTone: string;
  conversationSummary: string;
  specialMoments: SpecialMoment[];
  photos: string[]; // Generated or selected images
  soundtrack?: string;
  rating: number;
  companionThoughts: string;
}

export interface SpecialMoment {
  timestamp: string;
  description: string;
  emotion: string;
  significance: number; // 1-10
}

export interface DateScheduleRequest {
  companionId: string;
  scheduledAt: string;
  activityType: DateActivityType;
  settings?: Partial<DateActivitySettings>;
  notes?: string;
}

export interface DateExperience {
  currentPhase: DatePhase;
  elapsedTime: number;
  companionMood: string;
  conversationContext: string;
  backgroundMedia: {
    image?: string;
    video?: string;
    audio?: string;
  };
  interactionPrompts: string[];
  specialEvents: SpecialEvent[];
}

export type DatePhase = 
  | 'greeting'
  | 'settling_in'
  | 'main_activity'
  | 'deep_conversation'
  | 'special_moment'
  | 'winding_down'
  | 'goodbye';

export interface SpecialEvent {
  type: 'surprise' | 'confession' | 'gift' | 'dance' | 'kiss' | 'custom';
  trigger: string;
  response: string;
  impact: number;
}

export interface DateAnalytics {
  totalDates: number;
  favoriteActivities: Array<{
    type: DateActivityType;
    count: number;
    averageRating: number;
  }>;
  emotionalProgression: Array<{
    date: string;
    intimacyLevel: number;
    connectionScore: number;
  }>;
  memorableMonents: SpecialMoment[];
}