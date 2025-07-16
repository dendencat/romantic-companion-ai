import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUtils } from '../../services/apiClient';

// Content types
export interface MediaContent {
  id: string;
  type: 'image' | 'video' | 'audio' | 'document';
  url: string;
  thumbnail?: string;
  name: string;
  size: number;
  mimeType: string;
  uploadedAt: number;
  tags: string[];
  metadata: {
    duration?: number;
    dimensions?: { width: number; height: number };
    description?: string;
    alt?: string;
  };
}

export interface SharedMemory {
  id: string;
  title: string;
  description: string;
  date: string;
  type: 'milestone' | 'daily' | 'special' | 'achievement';
  media: MediaContent[];
  emotions: string[];
  significance: number; // 1-10
  isPrivate: boolean;
  createdAt: number;
  updatedAt: number;
  collaborators: string[];
}

export interface ContentLibrary {
  id: string;
  category: 'photos' | 'videos' | 'documents' | 'audio' | 'memories';
  items: MediaContent[];
  totalSize: number;
  lastUpdated: number;
  isShared: boolean;
  permissions: {
    canView: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canShare: boolean;
  };
}

export interface ContentTemplate {
  id: string;
  name: string;
  category: 'message' | 'poem' | 'letter' | 'note';
  content: string;
  variables: Array<{
    name: string;
    type: 'text' | 'date' | 'number' | 'emotion';
    required: boolean;
    defaultValue?: string;
  }>;
  isCustom: boolean;
  usageCount: number;
  rating: number;
  tags: string[];
}

export interface ContentBackup {
  id: string;
  name: string;
  type: 'full' | 'selective';
  size: number;
  createdAt: number;
  status: 'creating' | 'completed' | 'failed';
  progress: number;
  includedCategories: string[];
  downloadUrl?: string;
  expiresAt?: number;
}

// Content state interface
interface ContentState {
  mediaLibrary: ContentLibrary[];
  sharedMemories: SharedMemory[];
  templates: ContentTemplate[];
  backups: ContentBackup[];
  isLoading: boolean;
  isUploading: boolean;
  uploadProgress: number;
  error: string | null;
  selectedItems: string[];
  viewMode: 'grid' | 'list';
  sortBy: 'date' | 'name' | 'size' | 'type';
  sortOrder: 'asc' | 'desc';
  filterBy: {
    type: string[];
    dateRange: {
      start: string;
      end: string;
    };
    tags: string[];
    size: {
      min: number;
      max: number;
    };
  };
  searchQuery: string;
  searchResults: MediaContent[];
  storageQuota: {
    used: number;
    total: number;
    percentage: number;
  };
  settings: {
    autoBackup: boolean;
    compressionLevel: 'none' | 'low' | 'medium' | 'high';
    allowSharing: boolean;
    watermarkEnabled: boolean;
    defaultPrivacy: 'private' | 'shared';
  };
}

// Initial state
const initialState: ContentState = {
  mediaLibrary: [],
  sharedMemories: [],
  templates: [],
  backups: [],
  isLoading: false,
  isUploading: false,
  uploadProgress: 0,
  error: null,
  selectedItems: [],
  viewMode: 'grid',
  sortBy: 'date',
  sortOrder: 'desc',
  filterBy: {
    type: [],
    dateRange: {
      start: '',
      end: '',
    },
    tags: [],
    size: {
      min: 0,
      max: 0,
    },
  },
  searchQuery: '',
  searchResults: [],
  storageQuota: {
    used: 0,
    total: 0,
    percentage: 0,
  },
  settings: {
    autoBackup: true,
    compressionLevel: 'medium',
    allowSharing: true,
    watermarkEnabled: false,
    defaultPrivacy: 'private',
  },
};

// Async thunks
export const fetchMediaLibrary = createAsyncThunk(
  'content/fetchMediaLibrary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/content/media');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch media library');
    }
  }
);

export const uploadMedia = createAsyncThunk(
  'content/uploadMedia',
  async (params: { files: File[]; category: string; tags: string[] }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      params.files.forEach((file, index) => {
        formData.append(`files[${index}]`, file);
      });
      formData.append('category', params.category);
      formData.append('tags', JSON.stringify(params.tags));

      const response = await apiUtils.post('/api/content/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to upload media');
    }
  }
);

export const createSharedMemory = createAsyncThunk(
  'content/createSharedMemory',
  async (memoryData: Partial<SharedMemory>, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/content/memories', memoryData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create shared memory');
    }
  }
);

export const updateSharedMemory = createAsyncThunk(
  'content/updateSharedMemory',
  async (params: { id: string; updates: Partial<SharedMemory> }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.put(`/api/content/memories/${params.id}`, params.updates);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update shared memory');
    }
  }
);

export const deleteMedia = createAsyncThunk(
  'content/deleteMedia',
  async (mediaIds: string[], { rejectWithValue }) => {
    try {
      const response = await apiUtils.delete('/api/content/media', { ids: mediaIds });
      return { mediaIds, ...response };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete media');
    }
  }
);

export const createBackup = createAsyncThunk(
  'content/createBackup',
  async (params: { name: string; type: string; categories: string[] }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/content/backups', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create backup');
    }
  }
);

export const fetchTemplates = createAsyncThunk(
  'content/fetchTemplates',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/content/templates');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch templates');
    }
  }
);

export const searchContent = createAsyncThunk(
  'content/searchContent',
  async (params: { query: string; filters: any }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/content/search', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to search content');
    }
  }
);

export const fetchStorageQuota = createAsyncThunk(
  'content/fetchStorageQuota',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/content/storage');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch storage quota');
    }
  }
);

// Content slice
const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearContentState: (state) => {
      return initialState;
    },
    setSelectedItems: (state, action: PayloadAction<string[]>) => {
      state.selectedItems = action.payload;
    },
    toggleItemSelection: (state, action: PayloadAction<string>) => {
      const index = state.selectedItems.indexOf(action.payload);
      if (index > -1) {
        state.selectedItems.splice(index, 1);
      } else {
        state.selectedItems.push(action.payload);
      }
    },
    clearSelection: (state) => {
      state.selectedItems = [];
    },
    setViewMode: (state, action: PayloadAction<'grid' | 'list'>) => {
      state.viewMode = action.payload;
    },
    setSortBy: (state, action: PayloadAction<'date' | 'name' | 'size' | 'type'>) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action: PayloadAction<'asc' | 'desc'>) => {
      state.sortOrder = action.payload;
    },
    setFilterBy: (state, action: PayloadAction<Partial<ContentState['filterBy']>>) => {
      state.filterBy = { ...state.filterBy, ...action.payload };
    },
    clearFilters: (state) => {
      state.filterBy = {
        type: [],
        dateRange: { start: '', end: '' },
        tags: [],
        size: { min: 0, max: 0 },
      };
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchQuery = '';
    },
    updateSettings: (state, action: PayloadAction<Partial<ContentState['settings']>>) => {
      state.settings = { ...state.settings, ...action.payload };
    },
    setUploadProgress: (state, action: PayloadAction<number>) => {
      state.uploadProgress = action.payload;
    },
    addMediaToLibrary: (state, action: PayloadAction<MediaContent>) => {
      const library = state.mediaLibrary.find(lib => lib.category === action.payload.type + 's');
      if (library) {
        library.items.unshift(action.payload);
        library.totalSize += action.payload.size;
        library.lastUpdated = Date.now();
      }
    },
    removeMediaFromLibrary: (state, action: PayloadAction<string>) => {
      state.mediaLibrary.forEach(library => {
        const index = library.items.findIndex(item => item.id === action.payload);
        if (index > -1) {
          const item = library.items[index];
          library.totalSize -= item.size;
          library.items.splice(index, 1);
          library.lastUpdated = Date.now();
        }
      });
    },
    updateMediaTags: (state, action: PayloadAction<{ id: string; tags: string[] }>) => {
      const { id, tags } = action.payload;
      state.mediaLibrary.forEach(library => {
        const item = library.items.find(item => item.id === id);
        if (item) {
          item.tags = tags;
        }
      });
    },
    updateBackupProgress: (state, action: PayloadAction<{ id: string; progress: number }>) => {
      const backup = state.backups.find(b => b.id === action.payload.id);
      if (backup) {
        backup.progress = action.payload.progress;
      }
    },
    completeBackup: (state, action: PayloadAction<{ id: string; downloadUrl: string }>) => {
      const backup = state.backups.find(b => b.id === action.payload.id);
      if (backup) {
        backup.status = 'completed';
        backup.progress = 100;
        backup.downloadUrl = action.payload.downloadUrl;
      }
    },
    updateTemplate: (state, action: PayloadAction<{ id: string; updates: Partial<ContentTemplate> }>) => {
      const templateIndex = state.templates.findIndex(t => t.id === action.payload.id);
      if (templateIndex > -1) {
        state.templates[templateIndex] = { ...state.templates[templateIndex], ...action.payload.updates };
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Media Library
    builder
      .addCase(fetchMediaLibrary.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMediaLibrary.fulfilled, (state, action) => {
        state.isLoading = false;
        state.mediaLibrary = action.payload.library;
        state.error = null;
      })
      .addCase(fetchMediaLibrary.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Upload Media
    builder
      .addCase(uploadMedia.pending, (state) => {
        state.isUploading = true;
        state.uploadProgress = 0;
        state.error = null;
      })
      .addCase(uploadMedia.fulfilled, (state, action) => {
        state.isUploading = false;
        state.uploadProgress = 0;
        // Add uploaded media to library
        action.payload.media.forEach((media: MediaContent) => {
          const library = state.mediaLibrary.find(lib => lib.category === media.type + 's');
          if (library) {
            library.items.unshift(media);
            library.totalSize += media.size;
            library.lastUpdated = Date.now();
          }
        });
        state.error = null;
      })
      .addCase(uploadMedia.rejected, (state, action) => {
        state.isUploading = false;
        state.uploadProgress = 0;
        state.error = action.payload as string;
      });

    // Create Shared Memory
    builder
      .addCase(createSharedMemory.fulfilled, (state, action) => {
        state.sharedMemories.unshift(action.payload.memory);
      });

    // Update Shared Memory
    builder
      .addCase(updateSharedMemory.fulfilled, (state, action) => {
        const memoryIndex = state.sharedMemories.findIndex(m => m.id === action.payload.memory.id);
        if (memoryIndex > -1) {
          state.sharedMemories[memoryIndex] = action.payload.memory;
        }
      });

    // Delete Media
    builder
      .addCase(deleteMedia.fulfilled, (state, action) => {
        action.payload.mediaIds.forEach(id => {
          state.mediaLibrary.forEach(library => {
            const index = library.items.findIndex(item => item.id === id);
            if (index > -1) {
              const item = library.items[index];
              library.totalSize -= item.size;
              library.items.splice(index, 1);
              library.lastUpdated = Date.now();
            }
          });
        });
      });

    // Create Backup
    builder
      .addCase(createBackup.fulfilled, (state, action) => {
        state.backups.unshift(action.payload.backup);
      });

    // Fetch Templates
    builder
      .addCase(fetchTemplates.fulfilled, (state, action) => {
        state.templates = action.payload.templates;
      });

    // Search Content
    builder
      .addCase(searchContent.fulfilled, (state, action) => {
        state.searchResults = action.payload.results;
      });

    // Fetch Storage Quota
    builder
      .addCase(fetchStorageQuota.fulfilled, (state, action) => {
        state.storageQuota = action.payload.quota;
      });
  },
});

// Export actions
export const {
  clearError,
  clearContentState,
  setSelectedItems,
  toggleItemSelection,
  clearSelection,
  setViewMode,
  setSortBy,
  setSortOrder,
  setFilterBy,
  clearFilters,
  setSearchQuery,
  clearSearchResults,
  updateSettings,
  setUploadProgress,
  addMediaToLibrary,
  removeMediaFromLibrary,
  updateMediaTags,
  updateBackupProgress,
  completeBackup,
  updateTemplate,
} = contentSlice.actions;

// Selectors
export const selectContent = (state: { content: ContentState }) => state.content;
export const selectMediaLibrary = (state: { content: ContentState }) => state.content.mediaLibrary;
export const selectSharedMemories = (state: { content: ContentState }) => state.content.sharedMemories;
export const selectTemplates = (state: { content: ContentState }) => state.content.templates;
export const selectBackups = (state: { content: ContentState }) => state.content.backups;
export const selectContentLoading = (state: { content: ContentState }) => state.content.isLoading;
export const selectContentError = (state: { content: ContentState }) => state.content.error;
export const selectSelectedItems = (state: { content: ContentState }) => state.content.selectedItems;
export const selectViewMode = (state: { content: ContentState }) => state.content.viewMode;
export const selectStorageQuota = (state: { content: ContentState }) => state.content.storageQuota;
export const selectContentSettings = (state: { content: ContentState }) => state.content.settings;

// Export reducer
export default contentSlice.reducer;