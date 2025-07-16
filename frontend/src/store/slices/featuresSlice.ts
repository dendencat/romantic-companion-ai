import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUtils } from '../../services/apiClient';

// Feature types
export interface RomanticFeature {
  id: string;
  name: string;
  description: string;
  category: 'communication' | 'creativity' | 'intimacy' | 'planning' | 'memories';
  isAvailable: boolean;
  isEnabled: boolean;
  requiresPremium: boolean;
  usageCount: number;
  lastUsed?: number;
  settings: any;
}

export interface VirtualDate {
  id: string;
  title: string;
  description: string;
  type: 'restaurant' | 'beach' | 'museum' | 'park' | 'custom';
  duration: number;
  activities: Array<{
    name: string;
    description: string;
    duration: number;
    completed: boolean;
  }>;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  scheduledFor?: number;
  completedAt?: number;
  rating?: number;
  memories: string[];
}

export interface PoemGeneration {
  id: string;
  title: string;
  content: string;
  style: 'romantic' | 'playful' | 'deep' | 'haiku' | 'sonnet' | 'free-verse';
  theme: string;
  mood: 'loving' | 'passionate' | 'tender' | 'playful' | 'longing';
  createdAt: number;
  isFavorite: boolean;
  shared: boolean;
  feedback?: {
    rating: number;
    comment: string;
  };
}

export interface LoveLetter {
  id: string;
  title: string;
  content: string;
  tone: 'romantic' | 'passionate' | 'sweet' | 'intimate' | 'grateful';
  occasion: 'anniversary' | 'birthday' | 'apology' | 'milestone' | 'just-because';
  createdAt: number;
  isFavorite: boolean;
  shared: boolean;
  letterStyle: 'formal' | 'casual' | 'poetic' | 'heartfelt';
}

export interface Anniversary {
  id: string;
  title: string;
  date: string;
  type: 'first-meeting' | 'first-date' | 'anniversary' | 'milestone' | 'custom';
  description: string;
  significance: number; // 1-10
  memories: string[];
  plannedActivities: string[];
  isRecurring: boolean;
  reminderSettings: {
    enabled: boolean;
    daysBeforeReminder: number;
    reminderTime: string;
  };
}

export interface SharedActivity {
  id: string;
  name: string;
  category: 'conversation' | 'game' | 'creative' | 'learning' | 'entertainment';
  description: string;
  estimatedDuration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  participants: string[];
  status: 'suggested' | 'planned' | 'active' | 'completed';
  completedAt?: number;
  rating?: number;
  notes?: string;
}

export interface GiftIdea {
  id: string;
  title: string;
  description: string;
  category: 'romantic' | 'practical' | 'experience' | 'creative' | 'luxury';
  priceRange: 'budget' | 'moderate' | 'expensive' | 'luxury';
  occasion: string;
  personalization: string;
  availability: 'available' | 'seasonal' | 'custom';
  rating: number;
  isFavorite: boolean;
}

// Features state interface
interface FeaturesState {
  availableFeatures: RomanticFeature[];
  virtualDates: VirtualDate[];
  poems: PoemGeneration[];
  loveLetters: LoveLetter[];
  anniversaries: Anniversary[];
  sharedActivities: SharedActivity[];
  giftIdeas: GiftIdea[];
  isLoading: boolean;
  error: string | null;
  activeFeature: string | null;
  generationInProgress: boolean;
  lastGenerated: number | null;
  preferences: {
    defaultPoemStyle: string;
    defaultLetterTone: string;
    autoSaveGenerations: boolean;
    showSuggestions: boolean;
    reminderFrequency: 'daily' | 'weekly' | 'monthly';
  };
}

// Initial state
const initialState: FeaturesState = {
  availableFeatures: [],
  virtualDates: [],
  poems: [],
  loveLetters: [],
  anniversaries: [],
  sharedActivities: [],
  giftIdeas: [],
  isLoading: false,
  error: null,
  activeFeature: null,
  generationInProgress: false,
  lastGenerated: null,
  preferences: {
    defaultPoemStyle: 'romantic',
    defaultLetterTone: 'romantic',
    autoSaveGenerations: true,
    showSuggestions: true,
    reminderFrequency: 'weekly',
  },
};

// Async thunks
export const fetchAvailableFeatures = createAsyncThunk(
  'features/fetchAvailableFeatures',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/features');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch available features');
    }
  }
);

export const generatePoem = createAsyncThunk(
  'features/generatePoem',
  async (params: { style: string; theme: string; mood: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/features/poem-generator', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to generate poem');
    }
  }
);

export const generateLoveLetter = createAsyncThunk(
  'features/generateLoveLetter',
  async (params: { tone: string; occasion: string; style: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/features/love-letter-generator', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to generate love letter');
    }
  }
);

export const createVirtualDate = createAsyncThunk(
  'features/createVirtualDate',
  async (params: { type: string; duration: number; preferences: any }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/features/virtual-dates', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create virtual date');
    }
  }
);

export const fetchGiftIdeas = createAsyncThunk(
  'features/fetchGiftIdeas',
  async (params: { occasion: string; priceRange: string; category: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/features/gift-ideas', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch gift ideas');
    }
  }
);

export const createAnniversary = createAsyncThunk(
  'features/createAnniversary',
  async (anniversaryData: Partial<Anniversary>, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/features/anniversaries', anniversaryData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create anniversary');
    }
  }
);

export const suggestActivity = createAsyncThunk(
  'features/suggestActivity',
  async (params: { category: string; mood: string; duration: number }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/features/activity-suggestions', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to suggest activity');
    }
  }
);

// Features slice
const featuresSlice = createSlice({
  name: 'features',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearFeaturesState: (state) => {
      return initialState;
    },
    setActiveFeature: (state, action: PayloadAction<string | null>) => {
      state.activeFeature = action.payload;
    },
    toggleFeature: (state, action: PayloadAction<string>) => {
      const feature = state.availableFeatures.find(f => f.id === action.payload);
      if (feature) {
        feature.isEnabled = !feature.isEnabled;
      }
    },
    addToFavorites: (state, action: PayloadAction<{ type: 'poem' | 'letter' | 'gift'; id: string }>) => {
      const { type, id } = action.payload;
      switch (type) {
        case 'poem':
          const poem = state.poems.find(p => p.id === id);
          if (poem) poem.isFavorite = true;
          break;
        case 'letter':
          const letter = state.loveLetters.find(l => l.id === id);
          if (letter) letter.isFavorite = true;
          break;
        case 'gift':
          const gift = state.giftIdeas.find(g => g.id === id);
          if (gift) gift.isFavorite = true;
          break;
      }
    },
    removeFromFavorites: (state, action: PayloadAction<{ type: 'poem' | 'letter' | 'gift'; id: string }>) => {
      const { type, id } = action.payload;
      switch (type) {
        case 'poem':
          const poem = state.poems.find(p => p.id === id);
          if (poem) poem.isFavorite = false;
          break;
        case 'letter':
          const letter = state.loveLetters.find(l => l.id === id);
          if (letter) letter.isFavorite = false;
          break;
        case 'gift':
          const gift = state.giftIdeas.find(g => g.id === id);
          if (gift) gift.isFavorite = false;
          break;
      }
    },
    updateVirtualDate: (state, action: PayloadAction<{ id: string; updates: Partial<VirtualDate> }>) => {
      const { id, updates } = action.payload;
      const dateIndex = state.virtualDates.findIndex(d => d.id === id);
      if (dateIndex !== -1) {
        state.virtualDates[dateIndex] = { ...state.virtualDates[dateIndex], ...updates };
      }
    },
    completeActivity: (state, action: PayloadAction<{ virtualDateId: string; activityIndex: number }>) => {
      const { virtualDateId, activityIndex } = action.payload;
      const virtualDate = state.virtualDates.find(d => d.id === virtualDateId);
      if (virtualDate && virtualDate.activities[activityIndex]) {
        virtualDate.activities[activityIndex].completed = true;
      }
    },
    updateAnniversary: (state, action: PayloadAction<{ id: string; updates: Partial<Anniversary> }>) => {
      const { id, updates } = action.payload;
      const anniversaryIndex = state.anniversaries.findIndex(a => a.id === id);
      if (anniversaryIndex !== -1) {
        state.anniversaries[anniversaryIndex] = { ...state.anniversaries[anniversaryIndex], ...updates };
      }
    },
    updatePreferences: (state, action: PayloadAction<Partial<FeaturesState['preferences']>>) => {
      state.preferences = { ...state.preferences, ...action.payload };
    },
    deletePoem: (state, action: PayloadAction<string>) => {
      state.poems = state.poems.filter(p => p.id !== action.payload);
    },
    deleteLoveLetter: (state, action: PayloadAction<string>) => {
      state.loveLetters = state.loveLetters.filter(l => l.id !== action.payload);
    },
    deleteAnniversary: (state, action: PayloadAction<string>) => {
      state.anniversaries = state.anniversaries.filter(a => a.id !== action.payload);
    },
    updateFeatureUsage: (state, action: PayloadAction<string>) => {
      const feature = state.availableFeatures.find(f => f.id === action.payload);
      if (feature) {
        feature.usageCount += 1;
        feature.lastUsed = Date.now();
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Available Features
    builder
      .addCase(fetchAvailableFeatures.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAvailableFeatures.fulfilled, (state, action) => {
        state.isLoading = false;
        state.availableFeatures = action.payload.features;
        state.error = null;
      })
      .addCase(fetchAvailableFeatures.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Generate Poem
    builder
      .addCase(generatePoem.pending, (state) => {
        state.generationInProgress = true;
        state.error = null;
      })
      .addCase(generatePoem.fulfilled, (state, action) => {
        state.generationInProgress = false;
        state.poems.unshift(action.payload.poem);
        state.lastGenerated = Date.now();
        state.error = null;
      })
      .addCase(generatePoem.rejected, (state, action) => {
        state.generationInProgress = false;
        state.error = action.payload as string;
      });

    // Generate Love Letter
    builder
      .addCase(generateLoveLetter.pending, (state) => {
        state.generationInProgress = true;
        state.error = null;
      })
      .addCase(generateLoveLetter.fulfilled, (state, action) => {
        state.generationInProgress = false;
        state.loveLetters.unshift(action.payload.letter);
        state.lastGenerated = Date.now();
        state.error = null;
      })
      .addCase(generateLoveLetter.rejected, (state, action) => {
        state.generationInProgress = false;
        state.error = action.payload as string;
      });

    // Create Virtual Date
    builder
      .addCase(createVirtualDate.fulfilled, (state, action) => {
        state.virtualDates.unshift(action.payload.virtualDate);
      });

    // Fetch Gift Ideas
    builder
      .addCase(fetchGiftIdeas.fulfilled, (state, action) => {
        state.giftIdeas = action.payload.giftIdeas;
      });

    // Create Anniversary
    builder
      .addCase(createAnniversary.fulfilled, (state, action) => {
        state.anniversaries.unshift(action.payload.anniversary);
      });

    // Suggest Activity
    builder
      .addCase(suggestActivity.fulfilled, (state, action) => {
        state.sharedActivities.unshift(action.payload.activity);
      });
  },
});

// Export actions
export const {
  clearError,
  clearFeaturesState,
  setActiveFeature,
  toggleFeature,
  addToFavorites,
  removeFromFavorites,
  updateVirtualDate,
  completeActivity,
  updateAnniversary,
  updatePreferences,
  deletePoem,
  deleteLoveLetter,
  deleteAnniversary,
  updateFeatureUsage,
} = featuresSlice.actions;

// Selectors
export const selectFeatures = (state: { features: FeaturesState }) => state.features;
export const selectAvailableFeatures = (state: { features: FeaturesState }) => state.features.availableFeatures;
export const selectVirtualDates = (state: { features: FeaturesState }) => state.features.virtualDates;
export const selectPoems = (state: { features: FeaturesState }) => state.features.poems;
export const selectLoveLetters = (state: { features: FeaturesState }) => state.features.loveLetters;
export const selectAnniversaries = (state: { features: FeaturesState }) => state.features.anniversaries;
export const selectSharedActivities = (state: { features: FeaturesState }) => state.features.sharedActivities;
export const selectGiftIdeas = (state: { features: FeaturesState }) => state.features.giftIdeas;
export const selectFeaturesLoading = (state: { features: FeaturesState }) => state.features.isLoading;
export const selectFeaturesError = (state: { features: FeaturesState }) => state.features.error;
export const selectActiveFeature = (state: { features: FeaturesState }) => state.features.activeFeature;
export const selectGenerationInProgress = (state: { features: FeaturesState }) => state.features.generationInProgress;
export const selectFeaturesPreferences = (state: { features: FeaturesState }) => state.features.preferences;

// Export reducer
export default featuresSlice.reducer;