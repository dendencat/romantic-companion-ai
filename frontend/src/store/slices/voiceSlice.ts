import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUtils } from '../../services/apiClient';

// Voice types
export interface VoiceProfile {
  id: string;
  name: string;
  description: string;
  language: string;
  gender: 'male' | 'female' | 'neutral';
  ageRange: 'young' | 'adult' | 'mature';
  tone: 'warm' | 'romantic' | 'playful' | 'professional' | 'intimate';
  accent: string;
  isDefault: boolean;
  isPremium: boolean;
  sampleUrl: string;
  rating: number;
  usageCount: number;
}

export interface VoiceMessage {
  id: string;
  conversationId: string;
  content: string;
  audioUrl: string;
  duration: number;
  timestamp: number;
  voiceProfile: VoiceProfile;
  status: 'generating' | 'ready' | 'playing' | 'paused' | 'failed';
  isTranscribed: boolean;
  transcription?: string;
  emotions: string[];
  sentiment: 'positive' | 'negative' | 'neutral';
}

export interface VoiceRecording {
  id: string;
  audioUrl: string;
  duration: number;
  timestamp: number;
  status: 'recording' | 'processing' | 'transcribing' | 'completed' | 'failed';
  transcription?: string;
  confidence: number;
  language: string;
  emotions: string[];
  conversationId?: string;
}

export interface VoiceSettings {
  speechRate: number; // 0.5 - 2.0
  pitch: number; // 0.5 - 2.0
  volume: number; // 0.0 - 1.0
  autoPlay: boolean;
  autoRecord: boolean;
  noiseReduction: boolean;
  voiceActivityDetection: boolean;
  defaultVoiceProfile: string;
  preferredLanguage: string;
  backgroundNoise: 'none' | 'ambient' | 'nature' | 'cafe';
  emotionalExpression: boolean;
  breathingSounds: boolean;
  pauseDetection: boolean;
}

export interface VoiceAnalytics {
  totalVoiceMessages: number;
  averageMessageDuration: number;
  mostUsedVoiceProfile: string;
  speechPatterns: {
    wordsPerMinute: number;
    averagePauseLength: number;
    emotionalRange: number;
    sentimentDistribution: {
      positive: number;
      negative: number;
      neutral: number;
    };
  };
  voiceQuality: {
    clarity: number;
    naturalness: number;
    expressiveness: number;
    consistency: number;
  };
  usageStatistics: {
    dailyUsage: Array<{
      date: string;
      duration: number;
      messageCount: number;
    }>;
    peakUsageTimes: string[];
    averageSessionLength: number;
  };
}

// Voice state interface
interface VoiceState {
  voiceProfiles: VoiceProfile[];
  voiceMessages: VoiceMessage[];
  recordings: VoiceRecording[];
  currentRecording: VoiceRecording | null;
  currentlyPlaying: string | null;
  isRecording: boolean;
  isProcessing: boolean;
  isGenerating: boolean;
  isLoading: boolean;
  error: string | null;
  settings: VoiceSettings;
  analytics: VoiceAnalytics | null;
  permissions: {
    microphone: 'granted' | 'denied' | 'prompt';
    speakers: 'granted' | 'denied' | 'prompt';
  };
  deviceInfo: {
    inputDevices: MediaDeviceInfo[];
    outputDevices: MediaDeviceInfo[];
    selectedInput: string;
    selectedOutput: string;
  };
  realTimeTranscription: {
    isEnabled: boolean;
    isActive: boolean;
    currentText: string;
    confidence: number;
    language: string;
  };
  voiceCommands: {
    isEnabled: boolean;
    isListening: boolean;
    lastCommand: string;
    confidence: number;
  };
}

// Initial state
const initialState: VoiceState = {
  voiceProfiles: [],
  voiceMessages: [],
  recordings: [],
  currentRecording: null,
  currentlyPlaying: null,
  isRecording: false,
  isProcessing: false,
  isGenerating: false,
  isLoading: false,
  error: null,
  settings: {
    speechRate: 1.0,
    pitch: 1.0,
    volume: 0.8,
    autoPlay: true,
    autoRecord: false,
    noiseReduction: true,
    voiceActivityDetection: true,
    defaultVoiceProfile: '',
    preferredLanguage: 'en-US',
    backgroundNoise: 'none',
    emotionalExpression: true,
    breathingSounds: false,
    pauseDetection: true,
  },
  analytics: null,
  permissions: {
    microphone: 'prompt',
    speakers: 'prompt',
  },
  deviceInfo: {
    inputDevices: [],
    outputDevices: [],
    selectedInput: '',
    selectedOutput: '',
  },
  realTimeTranscription: {
    isEnabled: false,
    isActive: false,
    currentText: '',
    confidence: 0,
    language: 'en-US',
  },
  voiceCommands: {
    isEnabled: false,
    isListening: false,
    lastCommand: '',
    confidence: 0,
  },
};

// Async thunks
export const fetchVoiceProfiles = createAsyncThunk(
  'voice/fetchVoiceProfiles',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/voice/profiles');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch voice profiles');
    }
  }
);

export const generateVoiceMessage = createAsyncThunk(
  'voice/generateVoiceMessage',
  async (params: { text: string; voiceProfileId: string; conversationId: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/voice/generate', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to generate voice message');
    }
  }
);

export const transcribeAudio = createAsyncThunk(
  'voice/transcribeAudio',
  async (params: { audioBlob: Blob; language: string }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('audio', params.audioBlob);
      formData.append('language', params.language);

      const response = await apiUtils.post('/api/voice/transcribe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to transcribe audio');
    }
  }
);

export const analyzeVoice = createAsyncThunk(
  'voice/analyzeVoice',
  async (params: { audioUrl: string; analysisType: 'emotion' | 'sentiment' | 'quality' }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/voice/analyze', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to analyze voice');
    }
  }
);

export const fetchVoiceAnalytics = createAsyncThunk(
  'voice/fetchAnalytics',
  async (timeRange: string, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/voice/analytics', { timeRange });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch voice analytics');
    }
  }
);

export const createCustomVoiceProfile = createAsyncThunk(
  'voice/createCustomProfile',
  async (params: { name: string; voiceSamples: Blob[]; settings: any }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('name', params.name);
      formData.append('settings', JSON.stringify(params.settings));
      params.voiceSamples.forEach((sample, index) => {
        formData.append(`samples[${index}]`, sample);
      });

      const response = await apiUtils.post('/api/voice/profiles/custom', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create custom voice profile');
    }
  }
);

export const updateVoiceSettings = createAsyncThunk(
  'voice/updateSettings',
  async (settings: Partial<VoiceSettings>, { rejectWithValue }) => {
    try {
      const response = await apiUtils.put('/api/voice/settings', settings);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update voice settings');
    }
  }
);

// Voice slice
const voiceSlice = createSlice({
  name: 'voice',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearVoiceState: (state) => {
      return initialState;
    },
    setRecording: (state, action: PayloadAction<boolean>) => {
      state.isRecording = action.payload;
    },
    setCurrentRecording: (state, action: PayloadAction<VoiceRecording | null>) => {
      state.currentRecording = action.payload;
    },
    setCurrentlyPlaying: (state, action: PayloadAction<string | null>) => {
      state.currentlyPlaying = action.payload;
    },
    updateRecordingStatus: (state, action: PayloadAction<{ id: string; status: VoiceRecording['status'] }>) => {
      const recording = state.recordings.find(r => r.id === action.payload.id);
      if (recording) {
        recording.status = action.payload.status;
      }
    },
    updateVoiceMessageStatus: (state, action: PayloadAction<{ id: string; status: VoiceMessage['status'] }>) => {
      const message = state.voiceMessages.find(m => m.id === action.payload.id);
      if (message) {
        message.status = action.payload.status;
      }
    },
    addVoiceMessage: (state, action: PayloadAction<VoiceMessage>) => {
      state.voiceMessages.unshift(action.payload);
    },
    addRecording: (state, action: PayloadAction<VoiceRecording>) => {
      state.recordings.unshift(action.payload);
    },
    updateSettings: (state, action: PayloadAction<Partial<VoiceSettings>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    setPermissions: (state, action: PayloadAction<Partial<VoiceState['permissions']>>) => {
      state.permissions = { ...state.permissions, ...action.payload };
    },
    setDeviceInfo: (state, action: PayloadAction<Partial<VoiceState['deviceInfo']>>) => {
      state.deviceInfo = { ...state.deviceInfo, ...action.payload };
    },
    setRealTimeTranscription: (state, action: PayloadAction<Partial<VoiceState['realTimeTranscription']>>) => {
      state.realTimeTranscription = { ...state.realTimeTranscription, ...action.payload };
    },
    setVoiceCommands: (state, action: PayloadAction<Partial<VoiceState['voiceCommands']>>) => {
      state.voiceCommands = { ...state.voiceCommands, ...action.payload };
    },
    updateVoiceProfileUsage: (state, action: PayloadAction<string>) => {
      const profile = state.voiceProfiles.find(p => p.id === action.payload);
      if (profile) {
        profile.usageCount += 1;
      }
    },
    setDefaultVoiceProfile: (state, action: PayloadAction<string>) => {
      state.voiceProfiles.forEach(profile => {
        profile.isDefault = profile.id === action.payload;
      });
      state.settings.defaultVoiceProfile = action.payload;
    },
    deleteVoiceMessage: (state, action: PayloadAction<string>) => {
      state.voiceMessages = state.voiceMessages.filter(m => m.id !== action.payload);
    },
    deleteRecording: (state, action: PayloadAction<string>) => {
      state.recordings = state.recordings.filter(r => r.id !== action.payload);
    },
    updateTranscription: (state, action: PayloadAction<{ id: string; transcription: string; confidence: number }>) => {
      const recording = state.recordings.find(r => r.id === action.payload.id);
      if (recording) {
        recording.transcription = action.payload.transcription;
        recording.confidence = action.payload.confidence;
        recording.status = 'completed';
      }
    },
    setProcessing: (state, action: PayloadAction<boolean>) => {
      state.isProcessing = action.payload;
    },
    setGenerating: (state, action: PayloadAction<boolean>) => {
      state.isGenerating = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch Voice Profiles
    builder
      .addCase(fetchVoiceProfiles.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchVoiceProfiles.fulfilled, (state, action) => {
        state.isLoading = false;
        state.voiceProfiles = action.payload.profiles;
        state.error = null;
      })
      .addCase(fetchVoiceProfiles.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Generate Voice Message
    builder
      .addCase(generateVoiceMessage.pending, (state) => {
        state.isGenerating = true;
        state.error = null;
      })
      .addCase(generateVoiceMessage.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.voiceMessages.unshift(action.payload.voiceMessage);
        state.error = null;
      })
      .addCase(generateVoiceMessage.rejected, (state, action) => {
        state.isGenerating = false;
        state.error = action.payload as string;
      });

    // Transcribe Audio
    builder
      .addCase(transcribeAudio.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(transcribeAudio.fulfilled, (state, action) => {
        state.isProcessing = false;
        if (state.currentRecording) {
          state.currentRecording.transcription = action.payload.transcription;
          state.currentRecording.confidence = action.payload.confidence;
          state.currentRecording.status = 'completed';
        }
        state.error = null;
      })
      .addCase(transcribeAudio.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload as string;
      });

    // Analyze Voice
    builder
      .addCase(analyzeVoice.fulfilled, (state, action) => {
        const { audioUrl, analysis } = action.payload;
        const voiceMessage = state.voiceMessages.find(m => m.audioUrl === audioUrl);
        if (voiceMessage) {
          voiceMessage.emotions = analysis.emotions;
          voiceMessage.sentiment = analysis.sentiment;
        }
      });

    // Fetch Voice Analytics
    builder
      .addCase(fetchVoiceAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload.analytics;
      });

    // Create Custom Voice Profile
    builder
      .addCase(createCustomVoiceProfile.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(createCustomVoiceProfile.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.voiceProfiles.push(action.payload.profile);
        state.error = null;
      })
      .addCase(createCustomVoiceProfile.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload as string;
      });

    // Update Voice Settings
    builder
      .addCase(updateVoiceSettings.fulfilled, (state, action) => {
        state.settings = { ...state.settings, ...action.payload.settings };
      });
  },
});

// Export actions
export const {
  clearError,
  clearVoiceState,
  setRecording,
  setCurrentRecording,
  setCurrentlyPlaying,
  updateRecordingStatus,
  updateVoiceMessageStatus,
  addVoiceMessage,
  addRecording,
  updateSettings,
  setPermissions,
  setDeviceInfo,
  setRealTimeTranscription,
  setVoiceCommands,
  updateVoiceProfileUsage,
  setDefaultVoiceProfile,
  deleteVoiceMessage,
  deleteRecording,
  updateTranscription,
  setProcessing,
  setGenerating,
} = voiceSlice.actions;

// Selectors
export const selectVoice = (state: { voice: VoiceState }) => state.voice;
export const selectVoiceProfiles = (state: { voice: VoiceState }) => state.voice.voiceProfiles;
export const selectVoiceMessages = (state: { voice: VoiceState }) => state.voice.voiceMessages;
export const selectRecordings = (state: { voice: VoiceState }) => state.voice.recordings;
export const selectCurrentRecording = (state: { voice: VoiceState }) => state.voice.currentRecording;
export const selectCurrentlyPlaying = (state: { voice: VoiceState }) => state.voice.currentlyPlaying;
export const selectIsRecording = (state: { voice: VoiceState }) => state.voice.isRecording;
export const selectIsProcessing = (state: { voice: VoiceState }) => state.voice.isProcessing;
export const selectIsGenerating = (state: { voice: VoiceState }) => state.voice.isGenerating;
export const selectVoiceSettings = (state: { voice: VoiceState }) => state.voice.settings;
export const selectVoiceAnalytics = (state: { voice: VoiceState }) => state.voice.analytics;
export const selectVoicePermissions = (state: { voice: VoiceState }) => state.voice.permissions;
export const selectDeviceInfo = (state: { voice: VoiceState }) => state.voice.deviceInfo;
export const selectRealTimeTranscription = (state: { voice: VoiceState }) => state.voice.realTimeTranscription;
export const selectVoiceCommands = (state: { voice: VoiceState }) => state.voice.voiceCommands;
export const selectVoiceLoading = (state: { voice: VoiceState }) => state.voice.isLoading;
export const selectVoiceError = (state: { voice: VoiceState }) => state.voice.error;

// Export reducer
export default voiceSlice.reducer;