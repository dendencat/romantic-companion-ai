import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUtils } from '../../services/apiClient';
import { User, UserPreferences } from '../../types/auth';

// User state interface
interface UserState {
  profile: User | null;
  preferences: UserPreferences | null;
  isLoading: boolean;
  error: string | null;
  isUpdating: boolean;
  lastUpdated: number | null;
}

// Initial state
const initialState: UserState = {
  profile: null,
  preferences: null,
  isLoading: false,
  error: null,
  isUpdating: false,
  lastUpdated: null,
};

// Async thunks
export const fetchUserProfile = createAsyncThunk(
  'user/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/users/profile');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch user profile');
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async (profileData: Partial<User>, { rejectWithValue }) => {
    try {
      const response = await apiUtils.put('/api/users/profile', profileData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update user profile');
    }
  }
);

export const updateUserPreferences = createAsyncThunk(
  'user/updatePreferences',
  async (preferences: Partial<UserPreferences>, { rejectWithValue }) => {
    try {
      const response = await apiUtils.put('/api/users/preferences', preferences);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update user preferences');
    }
  }
);

export const uploadAvatar = createAsyncThunk(
  'user/uploadAvatar',
  async (file: File, { rejectWithValue }) => {
    try {
      const response = await apiUtils.upload('/api/users/avatar', file);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to upload avatar');
    }
  }
);

export const deleteAvatar = createAsyncThunk(
  'user/deleteAvatar',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.delete('/api/users/avatar');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete avatar');
    }
  }
);

export const deactivateAccount = createAsyncThunk(
  'user/deactivateAccount',
  async (password: string, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/users/deactivate', { password });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to deactivate account');
    }
  }
);

// User slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearUserState: (state) => {
      return initialState;
    },
    updateProfileLocal: (state, action: PayloadAction<Partial<User>>) => {
      if (state.profile) {
        state.profile = { ...state.profile, ...action.payload };
        state.lastUpdated = Date.now();
      }
    },
    updatePreferencesLocal: (state, action: PayloadAction<Partial<UserPreferences>>) => {
      if (state.preferences) {
        state.preferences = { ...state.preferences, ...action.payload };
        state.lastUpdated = Date.now();
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch User Profile
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload.user;
        state.preferences = action.payload.preferences;
        state.lastUpdated = Date.now();
        state.error = null;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update User Profile
    builder
      .addCase(updateUserProfile.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.profile = action.payload.user;
        state.lastUpdated = Date.now();
        state.error = null;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      });

    // Update User Preferences
    builder
      .addCase(updateUserPreferences.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateUserPreferences.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.preferences = action.payload.preferences;
        state.lastUpdated = Date.now();
        state.error = null;
      })
      .addCase(updateUserPreferences.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      });

    // Upload Avatar
    builder
      .addCase(uploadAvatar.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(uploadAvatar.fulfilled, (state, action) => {
        state.isUpdating = false;
        if (state.profile) {
          state.profile.avatar = action.payload.avatarUrl;
          state.lastUpdated = Date.now();
        }
        state.error = null;
      })
      .addCase(uploadAvatar.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      });

    // Delete Avatar
    builder
      .addCase(deleteAvatar.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(deleteAvatar.fulfilled, (state) => {
        state.isUpdating = false;
        if (state.profile) {
          state.profile.avatar = undefined;
          state.lastUpdated = Date.now();
        }
        state.error = null;
      })
      .addCase(deleteAvatar.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      });

    // Deactivate Account
    builder
      .addCase(deactivateAccount.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(deactivateAccount.fulfilled, (state) => {
        state.isUpdating = false;
        if (state.profile) {
          state.profile.isActive = false;
        }
        state.error = null;
      })
      .addCase(deactivateAccount.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const {
  clearError,
  clearUserState,
  updateProfileLocal,
  updatePreferencesLocal,
} = userSlice.actions;

// Selectors
export const selectUser = (state: { user: UserState }) => state.user;
export const selectUserProfile = (state: { user: UserState }) => state.user.profile;
export const selectUserPreferences = (state: { user: UserState }) => state.user.preferences;
export const selectUserLoading = (state: { user: UserState }) => state.user.isLoading;
export const selectUserUpdating = (state: { user: UserState }) => state.user.isUpdating;
export const selectUserError = (state: { user: UserState }) => state.user.error;
export const selectUserLastUpdated = (state: { user: UserState }) => state.user.lastUpdated;

// Export reducer
export default userSlice.reducer;