import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// UI state interface
interface UIState {
  theme: 'light' | 'dark' | 'auto';
  sidebar: {
    isOpen: boolean;
    isPermanent: boolean;
    width: number;
  };
  modals: {
    [key: string]: {
      isOpen: boolean;
      data?: any;
    };
  };
  drawer: {
    isOpen: boolean;
    content?: string;
    data?: any;
  };
  loading: {
    global: boolean;
    page: boolean;
    actions: {
      [key: string]: boolean;
    };
  };
  dialogs: {
    [key: string]: {
      isOpen: boolean;
      title?: string;
      content?: string;
      data?: any;
    };
  };
  snackbar: {
    isOpen: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
    action?: {
      label: string;
      onClick: () => void;
    };
  };
  search: {
    isOpen: boolean;
    query: string;
    results: any[];
    isLoading: boolean;
    category: string;
  };
  fullscreen: {
    isEnabled: boolean;
    element?: string;
  };
  layout: {
    compact: boolean;
    showStatusBar: boolean;
    showToolbar: boolean;
    showFooter: boolean;
  };
  accessibility: {
    highContrast: boolean;
    fontSize: 'small' | 'medium' | 'large';
    reduceMotion: boolean;
  };
  deviceInfo: {
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
    screenSize: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    orientation: 'portrait' | 'landscape';
  };
  preferences: {
    animationsEnabled: boolean;
    soundEnabled: boolean;
    notificationsEnabled: boolean;
    autoSave: boolean;
    autoSync: boolean;
  };
}

// Initial state
const initialState: UIState = {
  theme: 'light',
  sidebar: {
    isOpen: false,
    isPermanent: false,
    width: 280,
  },
  modals: {},
  drawer: {
    isOpen: false,
  },
  loading: {
    global: false,
    page: false,
    actions: {},
  },
  dialogs: {},
  snackbar: {
    isOpen: false,
    message: '',
    severity: 'info',
  },
  search: {
    isOpen: false,
    query: '',
    results: [],
    isLoading: false,
    category: 'all',
  },
  fullscreen: {
    isEnabled: false,
  },
  layout: {
    compact: false,
    showStatusBar: true,
    showToolbar: true,
    showFooter: true,
  },
  accessibility: {
    highContrast: false,
    fontSize: 'medium',
    reduceMotion: false,
  },
  deviceInfo: {
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    screenSize: 'lg',
    orientation: 'landscape',
  },
  preferences: {
    animationsEnabled: true,
    soundEnabled: true,
    notificationsEnabled: true,
    autoSave: true,
    autoSync: true,
  },
};

// UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Theme actions
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'auto'>) => {
      state.theme = action.payload;
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },

    // Sidebar actions
    toggleSidebar: (state) => {
      state.sidebar.isOpen = !state.sidebar.isOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebar.isOpen = action.payload;
    },
    setSidebarPermanent: (state, action: PayloadAction<boolean>) => {
      state.sidebar.isPermanent = action.payload;
    },
    setSidebarWidth: (state, action: PayloadAction<number>) => {
      state.sidebar.width = action.payload;
    },

    // Modal actions
    openModal: (state, action: PayloadAction<{ id: string; data?: any }>) => {
      state.modals[action.payload.id] = {
        isOpen: true,
        data: action.payload.data,
      };
    },
    closeModal: (state, action: PayloadAction<string>) => {
      if (state.modals[action.payload]) {
        state.modals[action.payload].isOpen = false;
      }
    },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(id => {
        state.modals[id].isOpen = false;
      });
    },

    // Drawer actions
    openDrawer: (state, action: PayloadAction<{ content?: string; data?: any }>) => {
      state.drawer.isOpen = true;
      state.drawer.content = action.payload.content;
      state.drawer.data = action.payload.data;
    },
    closeDrawer: (state) => {
      state.drawer.isOpen = false;
      state.drawer.content = undefined;
      state.drawer.data = undefined;
    },

    // Loading actions
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },
    setPageLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.page = action.payload;
    },
    setActionLoading: (state, action: PayloadAction<{ action: string; loading: boolean }>) => {
      state.loading.actions[action.payload.action] = action.payload.loading;
    },
    clearActionLoading: (state, action: PayloadAction<string>) => {
      delete state.loading.actions[action.payload];
    },

    // Dialog actions
    openDialog: (state, action: PayloadAction<{ id: string; title?: string; content?: string; data?: any }>) => {
      state.dialogs[action.payload.id] = {
        isOpen: true,
        title: action.payload.title,
        content: action.payload.content,
        data: action.payload.data,
      };
    },
    closeDialog: (state, action: PayloadAction<string>) => {
      if (state.dialogs[action.payload]) {
        state.dialogs[action.payload].isOpen = false;
      }
    },
    closeAllDialogs: (state) => {
      Object.keys(state.dialogs).forEach(id => {
        state.dialogs[id].isOpen = false;
      });
    },

    // Snackbar actions
    showSnackbar: (state, action: PayloadAction<{
      message: string;
      severity?: 'success' | 'error' | 'warning' | 'info';
      duration?: number;
      action?: { label: string; onClick: () => void };
    }>) => {
      state.snackbar = {
        isOpen: true,
        message: action.payload.message,
        severity: action.payload.severity || 'info',
        duration: action.payload.duration,
        action: action.payload.action,
      };
    },
    hideSnackbar: (state) => {
      state.snackbar.isOpen = false;
    },

    // Search actions
    openSearch: (state) => {
      state.search.isOpen = true;
    },
    closeSearch: (state) => {
      state.search.isOpen = false;
      state.search.query = '';
      state.search.results = [];
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.search.query = action.payload;
    },
    setSearchResults: (state, action: PayloadAction<any[]>) => {
      state.search.results = action.payload;
    },
    setSearchLoading: (state, action: PayloadAction<boolean>) => {
      state.search.isLoading = action.payload;
    },
    setSearchCategory: (state, action: PayloadAction<string>) => {
      state.search.category = action.payload;
    },

    // Fullscreen actions
    enterFullscreen: (state, action: PayloadAction<string | undefined>) => {
      state.fullscreen.isEnabled = true;
      state.fullscreen.element = action.payload;
    },
    exitFullscreen: (state) => {
      state.fullscreen.isEnabled = false;
      state.fullscreen.element = undefined;
    },

    // Layout actions
    setCompactLayout: (state, action: PayloadAction<boolean>) => {
      state.layout.compact = action.payload;
    },
    setShowStatusBar: (state, action: PayloadAction<boolean>) => {
      state.layout.showStatusBar = action.payload;
    },
    setShowToolbar: (state, action: PayloadAction<boolean>) => {
      state.layout.showToolbar = action.payload;
    },
    setShowFooter: (state, action: PayloadAction<boolean>) => {
      state.layout.showFooter = action.payload;
    },

    // Accessibility actions
    setHighContrast: (state, action: PayloadAction<boolean>) => {
      state.accessibility.highContrast = action.payload;
    },
    setFontSize: (state, action: PayloadAction<'small' | 'medium' | 'large'>) => {
      state.accessibility.fontSize = action.payload;
    },
    setReduceMotion: (state, action: PayloadAction<boolean>) => {
      state.accessibility.reduceMotion = action.payload;
    },

    // Device info actions
    setDeviceInfo: (state, action: PayloadAction<Partial<UIState['deviceInfo']>>) => {
      state.deviceInfo = { ...state.deviceInfo, ...action.payload };
    },

    // Preferences actions
    setAnimationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.preferences.animationsEnabled = action.payload;
    },
    setSoundEnabled: (state, action: PayloadAction<boolean>) => {
      state.preferences.soundEnabled = action.payload;
    },
    setNotificationsEnabled: (state, action: PayloadAction<boolean>) => {
      state.preferences.notificationsEnabled = action.payload;
    },
    setAutoSave: (state, action: PayloadAction<boolean>) => {
      state.preferences.autoSave = action.payload;
    },
    setAutoSync: (state, action: PayloadAction<boolean>) => {
      state.preferences.autoSync = action.payload;
    },

    // Reset actions
    resetUIState: (state) => {
      return {
        ...initialState,
        theme: state.theme,
        deviceInfo: state.deviceInfo,
        preferences: state.preferences,
      };
    },
  },
});

// Export actions
export const {
  setTheme,
  toggleTheme,
  toggleSidebar,
  setSidebarOpen,
  setSidebarPermanent,
  setSidebarWidth,
  openModal,
  closeModal,
  closeAllModals,
  openDrawer,
  closeDrawer,
  setGlobalLoading,
  setPageLoading,
  setActionLoading,
  clearActionLoading,
  openDialog,
  closeDialog,
  closeAllDialogs,
  showSnackbar,
  hideSnackbar,
  openSearch,
  closeSearch,
  setSearchQuery,
  setSearchResults,
  setSearchLoading,
  setSearchCategory,
  enterFullscreen,
  exitFullscreen,
  setCompactLayout,
  setShowStatusBar,
  setShowToolbar,
  setShowFooter,
  setHighContrast,
  setFontSize,
  setReduceMotion,
  setDeviceInfo,
  setAnimationsEnabled,
  setSoundEnabled,
  setNotificationsEnabled,
  setAutoSave,
  setAutoSync,
  resetUIState,
} = uiSlice.actions;

// Selectors
export const selectUI = (state: { ui: UIState }) => state.ui;
export const selectTheme = (state: { ui: UIState }) => state.ui.theme;
export const selectSidebar = (state: { ui: UIState }) => state.ui.sidebar;
export const selectModals = (state: { ui: UIState }) => state.ui.modals;
export const selectDrawer = (state: { ui: UIState }) => state.ui.drawer;
export const selectLoading = (state: { ui: UIState }) => state.ui.loading;
export const selectDialogs = (state: { ui: UIState }) => state.ui.dialogs;
export const selectSnackbar = (state: { ui: UIState }) => state.ui.snackbar;
export const selectSearch = (state: { ui: UIState }) => state.ui.search;
export const selectFullscreen = (state: { ui: UIState }) => state.ui.fullscreen;
export const selectLayout = (state: { ui: UIState }) => state.ui.layout;
export const selectAccessibility = (state: { ui: UIState }) => state.ui.accessibility;
export const selectDeviceInfo = (state: { ui: UIState }) => state.ui.deviceInfo;
export const selectPreferences = (state: { ui: UIState }) => state.ui.preferences;

// Export reducer
export default uiSlice.reducer;