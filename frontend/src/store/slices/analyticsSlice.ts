import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUtils } from '../../services/apiClient';

// Analytics types
export interface AnalyticsMetric {
  id: string;
  name: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  unit: string;
  timestamp: number;
}

export interface RelationshipInsight {
  id: string;
  category: 'communication' | 'emotion' | 'activity' | 'growth';
  title: string;
  description: string;
  score: number;
  trend: 'improving' | 'stable' | 'declining';
  recommendations: string[];
  timestamp: number;
}

export interface ConversationAnalytics {
  totalMessages: number;
  averageResponseTime: number;
  emotionalTone: {
    positive: number;
    negative: number;
    neutral: number;
  };
  topTopics: Array<{
    topic: string;
    count: number;
    sentiment: number;
  }>;
  engagementLevel: number;
  lastAnalyzed: number;
}

export interface ActivityMetrics {
  dailyInteractions: Array<{
    date: string;
    count: number;
    duration: number;
  }>;
  weeklyStats: {
    totalTime: number;
    averageDaily: number;
    peakHour: number;
    consistency: number;
  };
  monthlyProgress: {
    currentMonth: number;
    previousMonth: number;
    growth: number;
  };
}

export interface EmotionalProfile {
  dominantEmotions: Array<{
    emotion: string;
    percentage: number;
    trend: 'up' | 'down' | 'stable';
  }>;
  moodPatterns: Array<{
    timeOfDay: string;
    averageMood: number;
    consistency: number;
  }>;
  emotionalIntelligence: {
    empathy: number;
    expressiveness: number;
    regulation: number;
    understanding: number;
  };
  relationshipSatisfaction: number;
}

export interface GoalProgress {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  progress: number;
  deadline: string;
  category: 'communication' | 'intimacy' | 'understanding' | 'growth';
  milestones: Array<{
    title: string;
    completed: boolean;
    date?: string;
  }>;
}

// Analytics state interface
interface AnalyticsState {
  metrics: AnalyticsMetric[];
  insights: RelationshipInsight[];
  conversationAnalytics: ConversationAnalytics | null;
  activityMetrics: ActivityMetrics | null;
  emotionalProfile: EmotionalProfile | null;
  goalProgress: GoalProgress[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
  selectedTimeRange: '7d' | '30d' | '90d' | '1y';
  selectedMetrics: string[];
  dashboardConfig: {
    widgets: Array<{
      id: string;
      type: string;
      position: { x: number; y: number; w: number; h: number };
      visible: boolean;
    }>;
    theme: 'light' | 'dark';
    autoRefresh: boolean;
    refreshInterval: number;
  };
}

// Initial state
const initialState: AnalyticsState = {
  metrics: [],
  insights: [],
  conversationAnalytics: null,
  activityMetrics: null,
  emotionalProfile: null,
  goalProgress: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
  selectedTimeRange: '30d',
  selectedMetrics: [],
  dashboardConfig: {
    widgets: [],
    theme: 'light',
    autoRefresh: true,
    refreshInterval: 300000, // 5 minutes
  },
};

// Async thunks
export const fetchAnalytics = createAsyncThunk(
  'analytics/fetchAnalytics',
  async (timeRange: string, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/analytics', { timeRange });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch analytics');
    }
  }
);

export const fetchConversationAnalytics = createAsyncThunk(
  'analytics/fetchConversationAnalytics',
  async (conversationId: string, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get(`/api/analytics/conversations/${conversationId}`);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch conversation analytics');
    }
  }
);

export const fetchEmotionalProfile = createAsyncThunk(
  'analytics/fetchEmotionalProfile',
  async (timeRange: string, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/analytics/emotional-profile', { timeRange });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch emotional profile');
    }
  }
);

export const fetchGoalProgress = createAsyncThunk(
  'analytics/fetchGoalProgress',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/analytics/goals');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch goal progress');
    }
  }
);

export const createGoal = createAsyncThunk(
  'analytics/createGoal',
  async (goalData: Partial<GoalProgress>, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/analytics/goals', goalData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create goal');
    }
  }
);

export const updateGoal = createAsyncThunk(
  'analytics/updateGoal',
  async (params: { goalId: string; updates: Partial<GoalProgress> }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.put(`/api/analytics/goals/${params.goalId}`, params.updates);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update goal');
    }
  }
);

export const generateInsights = createAsyncThunk(
  'analytics/generateInsights',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/analytics/insights/generate');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to generate insights');
    }
  }
);

export const exportData = createAsyncThunk(
  'analytics/exportData',
  async (params: { format: 'csv' | 'json' | 'pdf'; timeRange: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/analytics/export', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to export data');
    }
  }
);

// Analytics slice
const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearAnalyticsState: (state) => {
      return initialState;
    },
    setTimeRange: (state, action: PayloadAction<'7d' | '30d' | '90d' | '1y'>) => {
      state.selectedTimeRange = action.payload;
    },
    setSelectedMetrics: (state, action: PayloadAction<string[]>) => {
      state.selectedMetrics = action.payload;
    },
    addMetric: (state, action: PayloadAction<AnalyticsMetric>) => {
      const existingIndex = state.metrics.findIndex(m => m.id === action.payload.id);
      if (existingIndex !== -1) {
        state.metrics[existingIndex] = action.payload;
      } else {
        state.metrics.push(action.payload);
      }
    },
    removeMetric: (state, action: PayloadAction<string>) => {
      state.metrics = state.metrics.filter(m => m.id !== action.payload);
    },
    updateDashboardConfig: (state, action: PayloadAction<Partial<AnalyticsState['dashboardConfig']>>) => {
      state.dashboardConfig = { ...state.dashboardConfig, ...action.payload };
    },
    addWidget: (state, action: PayloadAction<AnalyticsState['dashboardConfig']['widgets'][0]>) => {
      state.dashboardConfig.widgets.push(action.payload);
    },
    removeWidget: (state, action: PayloadAction<string>) => {
      state.dashboardConfig.widgets = state.dashboardConfig.widgets.filter(w => w.id !== action.payload);
    },
    updateWidget: (state, action: PayloadAction<{ id: string; updates: Partial<AnalyticsState['dashboardConfig']['widgets'][0]> }>) => {
      const widgetIndex = state.dashboardConfig.widgets.findIndex(w => w.id === action.payload.id);
      if (widgetIndex !== -1) {
        state.dashboardConfig.widgets[widgetIndex] = {
          ...state.dashboardConfig.widgets[widgetIndex],
          ...action.payload.updates,
        };
      }
    },
    markInsightAsRead: (state, action: PayloadAction<string>) => {
      const insight = state.insights.find(i => i.id === action.payload);
      if (insight) {
        // Mark insight as read logic here
      }
    },
    dismissInsight: (state, action: PayloadAction<string>) => {
      state.insights = state.insights.filter(i => i.id !== action.payload);
    },
    updateGoalProgress: (state, action: PayloadAction<{ goalId: string; progress: number }>) => {
      const goal = state.goalProgress.find(g => g.id === action.payload.goalId);
      if (goal) {
        goal.current = action.payload.progress;
        goal.progress = (action.payload.progress / goal.target) * 100;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Analytics
    builder
      .addCase(fetchAnalytics.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.metrics = action.payload.metrics;
        state.insights = action.payload.insights;
        state.activityMetrics = action.payload.activityMetrics;
        state.lastUpdated = Date.now();
        state.error = null;
      })
      .addCase(fetchAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch Conversation Analytics
    builder
      .addCase(fetchConversationAnalytics.fulfilled, (state, action) => {
        state.conversationAnalytics = action.payload.analytics;
      });

    // Fetch Emotional Profile
    builder
      .addCase(fetchEmotionalProfile.fulfilled, (state, action) => {
        state.emotionalProfile = action.payload.profile;
      });

    // Fetch Goal Progress
    builder
      .addCase(fetchGoalProgress.fulfilled, (state, action) => {
        state.goalProgress = action.payload.goals;
      });

    // Create Goal
    builder
      .addCase(createGoal.fulfilled, (state, action) => {
        state.goalProgress.push(action.payload.goal);
      });

    // Update Goal
    builder
      .addCase(updateGoal.fulfilled, (state, action) => {
        const goalIndex = state.goalProgress.findIndex(g => g.id === action.payload.goal.id);
        if (goalIndex !== -1) {
          state.goalProgress[goalIndex] = action.payload.goal;
        }
      });

    // Generate Insights
    builder
      .addCase(generateInsights.fulfilled, (state, action) => {
        state.insights = [...state.insights, ...action.payload.insights];
      });
  },
});

// Export actions
export const {
  clearError,
  clearAnalyticsState,
  setTimeRange,
  setSelectedMetrics,
  addMetric,
  removeMetric,
  updateDashboardConfig,
  addWidget,
  removeWidget,
  updateWidget,
  markInsightAsRead,
  dismissInsight,
  updateGoalProgress,
} = analyticsSlice.actions;

// Selectors
export const selectAnalytics = (state: { analytics: AnalyticsState }) => state.analytics;
export const selectMetrics = (state: { analytics: AnalyticsState }) => state.analytics.metrics;
export const selectInsights = (state: { analytics: AnalyticsState }) => state.analytics.insights;
export const selectConversationAnalytics = (state: { analytics: AnalyticsState }) => state.analytics.conversationAnalytics;
export const selectActivityMetrics = (state: { analytics: AnalyticsState }) => state.analytics.activityMetrics;
export const selectEmotionalProfile = (state: { analytics: AnalyticsState }) => state.analytics.emotionalProfile;
export const selectGoalProgress = (state: { analytics: AnalyticsState }) => state.analytics.goalProgress;
export const selectAnalyticsLoading = (state: { analytics: AnalyticsState }) => state.analytics.isLoading;
export const selectAnalyticsError = (state: { analytics: AnalyticsState }) => state.analytics.error;
export const selectTimeRange = (state: { analytics: AnalyticsState }) => state.analytics.selectedTimeRange;
export const selectDashboardConfig = (state: { analytics: AnalyticsState }) => state.analytics.dashboardConfig;

// Export reducer
export default analyticsSlice.reducer;