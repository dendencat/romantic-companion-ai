import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiUtils } from '../../services/apiClient';

// Chat types
export interface Message {
  id: string;
  conversationId: string;
  content: string;
  type: 'text' | 'image' | 'audio' | 'video' | 'file' | 'location' | 'sticker' | 'gif';
  sender: 'user' | 'ai';
  timestamp: number;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  reactions?: MessageReaction[];
  metadata?: {
    emotions?: string[];
    sentiment?: 'positive' | 'negative' | 'neutral';
    attachments?: MessageAttachment[];
    replyTo?: string;
    edited?: boolean;
    editedAt?: number;
  };
}

export interface MessageReaction {
  emoji: string;
  count: number;
  userReacted: boolean;
}

export interface MessageAttachment {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'audio' | 'video' | 'file';
  size: number;
  mimeType: string;
}

export interface Conversation {
  id: string;
  title: string;
  lastMessage?: Message;
  lastActivity: number;
  unreadCount: number;
  type: 'romantic' | 'casual' | 'support';
  metadata: {
    mood: string;
    topics: string[];
    aiPersonality: string;
    relationshipStage: string;
    specialEvents: string[];
  };
  isActive: boolean;
  isTyping: boolean;
  settings: {
    notificationsEnabled: boolean;
    soundEnabled: boolean;
    autoReply: boolean;
    responseDelay: number;
  };
}

export interface TypingIndicator {
  conversationId: string;
  isTyping: boolean;
  timestamp: number;
}

export interface ChatState {
  conversations: Conversation[];
  activeConversation: string | null;
  messages: { [conversationId: string]: Message[] };
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
  typingIndicators: TypingIndicator[];
  socketConnected: boolean;
  lastSeen: { [conversationId: string]: number };
  drafts: { [conversationId: string]: string };
  searchQuery: string;
  searchResults: Message[];
  isSearching: boolean;
  voiceRecording: {
    isRecording: boolean;
    duration: number;
    conversationId: string | null;
  };
  fileUpload: {
    isUploading: boolean;
    progress: number;
    conversationId: string | null;
  };
}

// Initial state
const initialState: ChatState = {
  conversations: [],
  activeConversation: null,
  messages: {},
  isLoading: false,
  isSending: false,
  error: null,
  typingIndicators: [],
  socketConnected: false,
  lastSeen: {},
  drafts: {},
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  voiceRecording: {
    isRecording: false,
    duration: 0,
    conversationId: null,
  },
  fileUpload: {
    isUploading: false,
    progress: 0,
    conversationId: null,
  },
};

// Async thunks
export const fetchConversations = createAsyncThunk(
  'chat/fetchConversations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/conversations');
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch conversations');
    }
  }
);

export const createConversation = createAsyncThunk(
  'chat/createConversation',
  async (data: { title: string; type: string; initialMessage?: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post('/api/conversations', data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create conversation');
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async (params: { conversationId: string; page?: number; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get(`/api/conversations/${params.conversationId}/messages`, {
        page: params.page,
        limit: params.limit,
      });
      return { conversationId: params.conversationId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch messages');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (params: { conversationId: string; content: string; type: string; attachments?: File[] }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post(`/api/conversations/${params.conversationId}/messages`, {
        content: params.content,
        type: params.type,
        attachments: params.attachments,
      });
      return { conversationId: params.conversationId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to send message');
    }
  }
);

export const editMessage = createAsyncThunk(
  'chat/editMessage',
  async (params: { conversationId: string; messageId: string; content: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.put(`/api/conversations/${params.conversationId}/messages/${params.messageId}`, {
        content: params.content,
      });
      return { conversationId: params.conversationId, messageId: params.messageId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to edit message');
    }
  }
);

export const deleteMessage = createAsyncThunk(
  'chat/deleteMessage',
  async (params: { conversationId: string; messageId: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.delete(`/api/conversations/${params.conversationId}/messages/${params.messageId}`);
      return { conversationId: params.conversationId, messageId: params.messageId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to delete message');
    }
  }
);

export const addReaction = createAsyncThunk(
  'chat/addReaction',
  async (params: { conversationId: string; messageId: string; emoji: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.post(`/api/conversations/${params.conversationId}/messages/${params.messageId}/reactions`, {
        emoji: params.emoji,
      });
      return { conversationId: params.conversationId, messageId: params.messageId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to add reaction');
    }
  }
);

export const searchMessages = createAsyncThunk(
  'chat/searchMessages',
  async (params: { query: string; conversationId?: string }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.get('/api/conversations/search', params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to search messages');
    }
  }
);

export const uploadFile = createAsyncThunk(
  'chat/uploadFile',
  async (params: { conversationId: string; file: File }, { rejectWithValue }) => {
    try {
      const response = await apiUtils.upload(`/api/conversations/${params.conversationId}/upload`, params.file);
      return { conversationId: params.conversationId, ...response };
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to upload file');
    }
  }
);

// Chat slice
const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearChatState: (state) => {
      return initialState;
    },
    setActiveConversation: (state, action: PayloadAction<string | null>) => {
      state.activeConversation = action.payload;
      if (action.payload) {
        state.lastSeen[action.payload] = Date.now();
      }
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      const { conversationId } = action.payload;
      if (!state.messages[conversationId]) {
        state.messages[conversationId] = [];
      }
      state.messages[conversationId].push(action.payload);
      
      // Update conversation
      const conversation = state.conversations.find(c => c.id === conversationId);
      if (conversation) {
        conversation.lastMessage = action.payload;
        conversation.lastActivity = action.payload.timestamp;
        if (action.payload.sender === 'ai') {
          conversation.unreadCount += 1;
        }
      }
    },
    updateMessage: (state, action: PayloadAction<{ conversationId: string; messageId: string; updates: Partial<Message> }>) => {
      const { conversationId, messageId, updates } = action.payload;
      const messages = state.messages[conversationId];
      if (messages) {
        const messageIndex = messages.findIndex(m => m.id === messageId);
        if (messageIndex !== -1) {
          messages[messageIndex] = { ...messages[messageIndex], ...updates };
        }
      }
    },
    removeMessage: (state, action: PayloadAction<{ conversationId: string; messageId: string }>) => {
      const { conversationId, messageId } = action.payload;
      const messages = state.messages[conversationId];
      if (messages) {
        const messageIndex = messages.findIndex(m => m.id === messageId);
        if (messageIndex !== -1) {
          messages.splice(messageIndex, 1);
        }
      }
    },
    setTypingIndicator: (state, action: PayloadAction<TypingIndicator>) => {
      const existingIndex = state.typingIndicators.findIndex(t => t.conversationId === action.payload.conversationId);
      if (existingIndex !== -1) {
        state.typingIndicators[existingIndex] = action.payload;
      } else {
        state.typingIndicators.push(action.payload);
      }
    },
    removeTypingIndicator: (state, action: PayloadAction<string>) => {
      state.typingIndicators = state.typingIndicators.filter(t => t.conversationId !== action.payload);
    },
    setSocketConnected: (state, action: PayloadAction<boolean>) => {
      state.socketConnected = action.payload;
    },
    markMessagesAsRead: (state, action: PayloadAction<{ conversationId: string; messageIds: string[] }>) => {
      const { conversationId, messageIds } = action.payload;
      const messages = state.messages[conversationId];
      if (messages) {
        messages.forEach(message => {
          if (messageIds.includes(message.id)) {
            message.status = 'read';
          }
        });
      }
      
      // Update conversation unread count
      const conversation = state.conversations.find(c => c.id === conversationId);
      if (conversation) {
        conversation.unreadCount = 0;
      }
    },
    saveDraft: (state, action: PayloadAction<{ conversationId: string; content: string }>) => {
      const { conversationId, content } = action.payload;
      state.drafts[conversationId] = content;
    },
    clearDraft: (state, action: PayloadAction<string>) => {
      delete state.drafts[action.payload];
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
      state.searchQuery = '';
    },
    setVoiceRecording: (state, action: PayloadAction<Partial<ChatState['voiceRecording']>>) => {
      state.voiceRecording = { ...state.voiceRecording, ...action.payload };
    },
    setFileUpload: (state, action: PayloadAction<Partial<ChatState['fileUpload']>>) => {
      state.fileUpload = { ...state.fileUpload, ...action.payload };
    },
    updateConversationSettings: (state, action: PayloadAction<{ conversationId: string; settings: Partial<Conversation['settings']> }>) => {
      const { conversationId, settings } = action.payload;
      const conversation = state.conversations.find(c => c.id === conversationId);
      if (conversation) {
        conversation.settings = { ...conversation.settings, ...settings };
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Conversations
    builder
      .addCase(fetchConversations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations = action.payload.conversations;
        state.error = null;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create Conversation
    builder
      .addCase(createConversation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.conversations.unshift(action.payload.conversation);
        state.error = null;
      })
      .addCase(createConversation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch Messages
    builder
      .addCase(fetchMessages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages[action.payload.conversationId] = action.payload.messages;
        state.error = null;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Send Message
    builder
      .addCase(sendMessage.pending, (state) => {
        state.isSending = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isSending = false;
        const { conversationId, message } = action.payload;
        if (!state.messages[conversationId]) {
          state.messages[conversationId] = [];
        }
        state.messages[conversationId].push(message);
        
        // Update conversation
        const conversation = state.conversations.find(c => c.id === conversationId);
        if (conversation) {
          conversation.lastMessage = message;
          conversation.lastActivity = message.timestamp;
        }
        
        // Clear draft
        delete state.drafts[conversationId];
        state.error = null;
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isSending = false;
        state.error = action.payload as string;
      });

    // Edit Message
    builder
      .addCase(editMessage.fulfilled, (state, action) => {
        const { conversationId, messageId, message } = action.payload;
        const messages = state.messages[conversationId];
        if (messages) {
          const messageIndex = messages.findIndex(m => m.id === messageId);
          if (messageIndex !== -1) {
            messages[messageIndex] = message;
          }
        }
      });

    // Delete Message
    builder
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const { conversationId, messageId } = action.payload;
        const messages = state.messages[conversationId];
        if (messages) {
          const messageIndex = messages.findIndex(m => m.id === messageId);
          if (messageIndex !== -1) {
            messages.splice(messageIndex, 1);
          }
        }
      });

    // Add Reaction
    builder
      .addCase(addReaction.fulfilled, (state, action) => {
        const { conversationId, messageId, reaction } = action.payload;
        const messages = state.messages[conversationId];
        if (messages) {
          const message = messages.find(m => m.id === messageId);
          if (message) {
            if (!message.reactions) {
              message.reactions = [];
            }
            const existingReaction = message.reactions.find(r => r.emoji === reaction.emoji);
            if (existingReaction) {
              existingReaction.count = reaction.count;
              existingReaction.userReacted = reaction.userReacted;
            } else {
              message.reactions.push(reaction);
            }
          }
        }
      });

    // Search Messages
    builder
      .addCase(searchMessages.pending, (state) => {
        state.isSearching = true;
        state.error = null;
      })
      .addCase(searchMessages.fulfilled, (state, action) => {
        state.isSearching = false;
        state.searchResults = action.payload.messages;
        state.error = null;
      })
      .addCase(searchMessages.rejected, (state, action) => {
        state.isSearching = false;
        state.error = action.payload as string;
      });

    // Upload File
    builder
      .addCase(uploadFile.pending, (state) => {
        state.fileUpload.isUploading = true;
        state.error = null;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.fileUpload.isUploading = false;
        state.fileUpload.progress = 0;
        state.error = null;
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.fileUpload.isUploading = false;
        state.fileUpload.progress = 0;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const {
  clearError,
  clearChatState,
  setActiveConversation,
  addMessage,
  updateMessage,
  removeMessage,
  setTypingIndicator,
  removeTypingIndicator,
  setSocketConnected,
  markMessagesAsRead,
  saveDraft,
  clearDraft,
  setSearchQuery,
  clearSearchResults,
  setVoiceRecording,
  setFileUpload,
  updateConversationSettings,
} = chatSlice.actions;

// Selectors
export const selectChat = (state: { chat: ChatState }) => state.chat;
export const selectConversations = (state: { chat: ChatState }) => state.chat.conversations;
export const selectActiveConversation = (state: { chat: ChatState }) => state.chat.activeConversation;
export const selectMessages = (state: { chat: ChatState }) => (conversationId: string) => state.chat.messages[conversationId] || [];
export const selectChatLoading = (state: { chat: ChatState }) => state.chat.isLoading;
export const selectIsSending = (state: { chat: ChatState }) => state.chat.isSending;
export const selectChatError = (state: { chat: ChatState }) => state.chat.error;
export const selectTypingIndicators = (state: { chat: ChatState }) => state.chat.typingIndicators;
export const selectSocketConnected = (state: { chat: ChatState }) => state.chat.socketConnected;
export const selectDrafts = (state: { chat: ChatState }) => state.chat.drafts;
export const selectSearchResults = (state: { chat: ChatState }) => state.chat.searchResults;
export const selectVoiceRecording = (state: { chat: ChatState }) => state.chat.voiceRecording;
export const selectFileUpload = (state: { chat: ChatState }) => state.chat.fileUpload;

// Export reducer
export default chatSlice.reducer;