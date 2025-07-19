import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  PersonalityProfile,
  BigFiveTraits,
  VoiceSettings,
  BehaviorPreferences,
  Interest,
  PersonalityPreset,
} from '../../features/personality/types/personality.types';
import api from '../../services/api';

interface PersonalityState {
  profiles: PersonalityProfile[];
  activeProfile: PersonalityProfile | null;
  presets: PersonalityPreset[];
  loading: boolean;
  error: string | null;
  unsavedChanges: boolean;
}

const initialState: PersonalityState = {
  profiles: [],
  activeProfile: null,
  presets: [],
  loading: false,
  error: null,
  unsavedChanges: false,
};

// Async thunks
export const fetchPersonalityProfiles = createAsyncThunk(
  'personality/fetchProfiles',
  async (companionId: string) => {
    const response = await api.get(`/companions/${companionId}/personality-profiles`);
    return response.data;
  }
);

export const fetchPersonalityPresets = createAsyncThunk(
  'personality/fetchPresets',
  async () => {
    const response = await api.get('/personality/presets');
    return response.data;
  }
);

export const savePersonalityProfile = createAsyncThunk(
  'personality/saveProfile',
  async (profile: PersonalityProfile) => {
    const response = await api.put(`/personality-profiles/${profile.id}`, profile);
    return response.data;
  }
);

export const createPersonalityProfile = createAsyncThunk(
  'personality/createProfile',
  async (profile: Omit<PersonalityProfile, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post('/personality-profiles', profile);
    return response.data;
  }
);

export const deletePersonalityProfile = createAsyncThunk(
  'personality/deleteProfile',
  async (profileId: string) => {
    await api.delete(`/personality-profiles/${profileId}`);
    return profileId;
  }
);

export const setActiveProfile = createAsyncThunk(
  'personality/setActive',
  async ({ companionId, profileId }: { companionId: string; profileId: string }) => {
    const response = await api.post(`/companions/${companionId}/active-personality`, { profileId });
    return response.data;
  }
);

const personalitySlice = createSlice({
  name: 'personality',
  initialState,
  reducers: {
    updateTraits: (state, action: PayloadAction<BigFiveTraits>) => {
      if (state.activeProfile) {
        state.activeProfile.traits = action.payload;
        state.unsavedChanges = true;
      }
    },
    updateVoice: (state, action: PayloadAction<VoiceSettings>) => {
      if (state.activeProfile) {
        state.activeProfile.voice = action.payload;
        state.unsavedChanges = true;
      }
    },
    updateBehaviors: (state, action: PayloadAction<BehaviorPreferences>) => {
      if (state.activeProfile) {
        state.activeProfile.behaviors = action.payload;
        state.unsavedChanges = true;
      }
    },
    updateInterests: (state, action: PayloadAction<Interest[]>) => {
      if (state.activeProfile) {
        state.activeProfile.interests = action.payload;
        state.unsavedChanges = true;
      }
    },
    applyPreset: (state, action: PayloadAction<PersonalityPreset>) => {
      if (state.activeProfile) {
        state.activeProfile.traits = action.payload.traits;
        state.activeProfile.voice = action.payload.voice;
        state.activeProfile.behaviors = action.payload.behaviors;
        state.unsavedChanges = true;
      }
    },
    resetChanges: (state) => {
      state.unsavedChanges = false;
      // TODO: Reset to last saved state
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch profiles
      .addCase(fetchPersonalityProfiles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPersonalityProfiles.fulfilled, (state, action) => {
        state.loading = false;
        state.profiles = action.payload;
        state.activeProfile = action.payload.find((p: PersonalityProfile) => p.isActive) || null;
      })
      .addCase(fetchPersonalityProfiles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch personality profiles';
      })
      // Fetch presets
      .addCase(fetchPersonalityPresets.fulfilled, (state, action) => {
        state.presets = action.payload;
      })
      // Save profile
      .addCase(savePersonalityProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(savePersonalityProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.unsavedChanges = false;
        state.activeProfile = action.payload;
        // Update in profiles list
        const index = state.profiles.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.profiles[index] = action.payload;
        }
      })
      .addCase(savePersonalityProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to save personality profile';
      })
      // Create profile
      .addCase(createPersonalityProfile.fulfilled, (state, action) => {
        state.profiles.push(action.payload);
        state.activeProfile = action.payload;
        state.unsavedChanges = false;
      })
      // Delete profile
      .addCase(deletePersonalityProfile.fulfilled, (state, action) => {
        state.profiles = state.profiles.filter(p => p.id !== action.payload);
        if (state.activeProfile?.id === action.payload) {
          state.activeProfile = state.profiles[0] || null;
        }
      })
      // Set active profile
      .addCase(setActiveProfile.fulfilled, (state, action) => {
        // Update isActive flags
        state.profiles.forEach(p => {
          p.isActive = p.id === action.payload.id;
        });
        state.activeProfile = action.payload;
      });
  },
});

export const {
  updateTraits,
  updateVoice,
  updateBehaviors,
  updateInterests,
  applyPreset,
  resetChanges,
  clearError,
} = personalitySlice.actions;

export default personalitySlice.reducer;