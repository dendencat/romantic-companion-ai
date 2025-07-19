import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { VirtualDate, DateExperience, DatePhase, DateScheduleRequest } from '../../features/virtual-dates/types';
import api from '../../services/api';

interface VirtualDatesState {
  scheduledDates: VirtualDate[];
  currentDate: VirtualDate | null;
  dateExperience: DateExperience | null;
  loading: boolean;
  error: string | null;
}

const initialState: VirtualDatesState = {
  scheduledDates: [],
  currentDate: null,
  dateExperience: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchScheduledDates = createAsyncThunk(
  'virtualDates/fetchScheduled',
  async (companionId: string) => {
    const response = await api.get(`/virtual-dates/scheduled/${companionId}`);
    return response.data;
  }
);

export const scheduleDate = createAsyncThunk(
  'virtualDates/schedule',
  async (request: DateScheduleRequest) => {
    const response = await api.post('/virtual-dates/schedule', request);
    return response.data;
  }
);

export const startDate = createAsyncThunk(
  'virtualDates/start',
  async (dateId: string) => {
    const response = await api.post(`/virtual-dates/${dateId}/start`);
    return response.data;
  }
);

export const updateDatePhase = createAsyncThunk(
  'virtualDates/updatePhase',
  async ({ dateId, phase }: { dateId: string; phase: DatePhase }) => {
    const response = await api.put(`/virtual-dates/${dateId}/phase`, { phase });
    return response.data;
  }
);

export const endDate = createAsyncThunk(
  'virtualDates/end',
  async ({ dateId, memory }: { dateId: string; memory: any }) => {
    const response = await api.post(`/virtual-dates/${dateId}/end`, { memory });
    return response.data;
  }
);

export const cancelDate = createAsyncThunk(
  'virtualDates/cancel',
  async (dateId: string) => {
    const response = await api.delete(`/virtual-dates/${dateId}`);
    return dateId;
  }
);

const virtualDatesSlice = createSlice({
  name: 'virtualDates',
  initialState,
  reducers: {
    setCurrentDate: (state, action: PayloadAction<VirtualDate | null>) => {
      state.currentDate = action.payload;
    },
    updateDateExperience: (state, action: PayloadAction<Partial<DateExperience>>) => {
      if (state.dateExperience) {
        state.dateExperience = { ...state.dateExperience, ...action.payload };
      } else {
        state.dateExperience = action.payload as DateExperience;
      }
    },
    incrementElapsedTime: (state) => {
      if (state.dateExperience) {
        state.dateExperience.elapsedTime += 1;
      }
    },
    addSpecialEvent: (state, action: PayloadAction<any>) => {
      if (state.dateExperience) {
        state.dateExperience.specialEvents.push(action.payload);
      }
    },
    clearCurrentDate: (state) => {
      state.currentDate = null;
      state.dateExperience = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch scheduled dates
      .addCase(fetchScheduledDates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchScheduledDates.fulfilled, (state, action) => {
        state.loading = false;
        state.scheduledDates = action.payload;
      })
      .addCase(fetchScheduledDates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch scheduled dates';
      })
      // Schedule new date
      .addCase(scheduleDate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(scheduleDate.fulfilled, (state, action) => {
        state.loading = false;
        state.scheduledDates.push(action.payload);
      })
      .addCase(scheduleDate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to schedule date';
      })
      // Start date
      .addCase(startDate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(startDate.fulfilled, (state, action) => {
        state.loading = false;
        state.currentDate = action.payload.date;
        state.dateExperience = action.payload.experience;
        // Update scheduled dates list
        const index = state.scheduledDates.findIndex(d => d.id === action.payload.date.id);
        if (index !== -1) {
          state.scheduledDates[index] = action.payload.date;
        }
      })
      .addCase(startDate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to start date';
      })
      // Update phase
      .addCase(updateDatePhase.fulfilled, (state, action) => {
        if (state.dateExperience) {
          state.dateExperience.currentPhase = action.payload.phase;
        }
      })
      // End date
      .addCase(endDate.pending, (state) => {
        state.loading = true;
      })
      .addCase(endDate.fulfilled, (state, action) => {
        state.loading = false;
        state.currentDate = null;
        state.dateExperience = null;
        // Update scheduled dates list
        const index = state.scheduledDates.findIndex(d => d.id === action.payload.id);
        if (index !== -1) {
          state.scheduledDates[index] = action.payload;
        }
      })
      .addCase(endDate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to end date';
      })
      // Cancel date
      .addCase(cancelDate.fulfilled, (state, action) => {
        state.scheduledDates = state.scheduledDates.filter(d => d.id !== action.payload);
        if (state.currentDate?.id === action.payload) {
          state.currentDate = null;
          state.dateExperience = null;
        }
      });
  },
});

export const {
  setCurrentDate,
  updateDateExperience,
  incrementElapsedTime,
  addSpecialEvent,
  clearCurrentDate,
} = virtualDatesSlice.actions;

export default virtualDatesSlice.reducer;