import { io, Socket } from 'socket.io-client';
import { authService } from './authService';
import { 
  Message, 
  TypingIndicator, 
  addMessage, 
  setTypingIndicator, 
  removeTypingIndicator,
  setSocketConnected,
  updateMessage,
} from '../store/slices/chatSlice';
import { addNotification } from '../store/slices/notificationSlice';
import { store } from '../store';

export interface WebSocketService {
  connect(userId: string): Promise<void>;
  disconnect(): void;
  sendMessage(message: Omit<Message, 'id' | 'timestamp' | 'status'>): void;
  joinConversation(conversationId: string): void;
  leaveConversation(conversationId: string): void;
  sendTyping(conversationId: string, isTyping: boolean): void;
  markMessageAsRead(conversationId: string, messageId: string): void;
  isConnected(): boolean;
  reconnect(): void;
}

class WebSocketServiceImpl implements WebSocketService {
  private socket: Socket | null = null;
  private userId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 1000;
  private isReconnecting = false;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private messageQueue: Array<{ event: string; data: any }> = [];

  constructor() {
    this.setupHeartbeat();
  }

  async connect(userId: string): Promise<void> {
    if (this.socket?.connected) {
      return;
    }

    this.userId = userId;
    const token = authService.getAccessToken();
    
    if (!token) {
      throw new Error('No access token available');
    }

    const socketUrl = import.meta.env.VITE_WEBSOCKET_URL || 'ws://localhost:8000';

    this.socket = io(socketUrl, {
      auth: {
        token,
        userId,
      },
      transports: ['websocket', 'polling'],
      upgrade: true,
      rememberUpgrade: true,
      timeout: 10000,
      forceNew: true,
    });

    this.setupEventListeners();
    
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Failed to create socket connection'));
        return;
      }

      this.socket.on('connect', () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.isReconnecting = false;
        store.dispatch(setSocketConnected(true));
        this.processMessageQueue();
        resolve();
      });

      this.socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        store.dispatch(setSocketConnected(false));
        reject(error);
      });
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    
    store.dispatch(setSocketConnected(false));
    this.userId = null;
    this.reconnectAttempts = 0;
    this.isReconnecting = false;
  }

  sendMessage(message: Omit<Message, 'id' | 'timestamp' | 'status'>): void {
    if (!this.socket?.connected) {
      // Queue message for later sending
      this.messageQueue.push({
        event: 'send_message',
        data: message,
      });
      this.attemptReconnect();
      return;
    }

    const messageWithId = {
      ...message,
      id: this.generateMessageId(),
      timestamp: Date.now(),
      status: 'sending' as const,
    };

    // Add to store immediately for optimistic updates
    store.dispatch(addMessage(messageWithId));

    this.socket.emit('send_message', messageWithId);
  }

  joinConversation(conversationId: string): void {
    if (!this.socket?.connected) {
      this.messageQueue.push({
        event: 'join_conversation',
        data: { conversationId },
      });
      return;
    }

    this.socket.emit('join_conversation', { conversationId });
  }

  leaveConversation(conversationId: string): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('leave_conversation', { conversationId });
  }

  sendTyping(conversationId: string, isTyping: boolean): void {
    if (!this.socket?.connected) {
      return;
    }

    this.socket.emit('typing', { 
      conversationId, 
      isTyping,
      userId: this.userId,
    });
  }

  markMessageAsRead(conversationId: string, messageId: string): void {
    if (!this.socket?.connected) {
      this.messageQueue.push({
        event: 'mark_message_read',
        data: { conversationId, messageId },
      });
      return;
    }

    this.socket.emit('mark_message_read', { conversationId, messageId });
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  reconnect(): void {
    if (this.userId && !this.isReconnecting) {
      this.attemptReconnect();
    }
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    // Message events
    this.socket.on('message_received', (message: Message) => {
      store.dispatch(addMessage(message));
    });

    this.socket.on('message_sent', (data: { tempId: string; message: Message }) => {
      // Update the temporary message with the real message from server
      store.dispatch(updateMessage({
        conversationId: data.message.conversationId,
        messageId: data.tempId,
        updates: {
          id: data.message.id,
          status: 'sent',
          timestamp: data.message.timestamp,
        },
      }));
    });

    this.socket.on('message_delivered', (data: { messageId: string; conversationId: string }) => {
      store.dispatch(updateMessage({
        conversationId: data.conversationId,
        messageId: data.messageId,
        updates: { status: 'delivered' },
      }));
    });

    this.socket.on('message_read', (data: { messageId: string; conversationId: string }) => {
      store.dispatch(updateMessage({
        conversationId: data.conversationId,
        messageId: data.messageId,
        updates: { status: 'read' },
      }));
    });

    // Typing events
    this.socket.on('user_typing', (data: TypingIndicator) => {
      store.dispatch(setTypingIndicator(data));
    });

    this.socket.on('user_stopped_typing', (data: { conversationId: string }) => {
      store.dispatch(removeTypingIndicator(data.conversationId));
    });

    // Connection events
    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      store.dispatch(setSocketConnected(false));
      
      // Auto-reconnect unless it was a manual disconnect
      if (reason !== 'io client disconnect' && this.userId) {
        this.attemptReconnect();
      }
    });

    this.socket.on('reconnect', () => {
      console.log('WebSocket reconnected');
      this.reconnectAttempts = 0;
      this.isReconnecting = false;
      store.dispatch(setSocketConnected(true));
      this.processMessageQueue();
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('WebSocket reconnection error:', error);
      this.handleReconnectError();
    });

    // Error handling
    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      store.dispatch(addNotification({
        id: this.generateMessageId(),
        type: 'error',
        title: 'Connection Error',
        message: 'There was an issue with the connection. Please try again.',
        timestamp: Date.now(),
        read: false,
      }));
    });

    // Authentication events
    this.socket.on('auth_error', (error) => {
      console.error('WebSocket authentication error:', error);
      // Redirect to login if authentication fails
      authService.clearAuth();
      window.location.href = '/auth/login';
    });

    // Heartbeat response
    this.socket.on('pong', () => {
      // Heartbeat received, connection is alive
    });
  }

  private attemptReconnect(): void {
    if (this.isReconnecting || this.reconnectAttempts >= this.maxReconnectAttempts) {
      return;
    }

    this.isReconnecting = true;
    this.reconnectAttempts++;

    const delay = Math.min(
      this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1),
      30000
    );

    console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      if (this.userId) {
        this.connect(this.userId).catch((error) => {
          console.error('Reconnection failed:', error);
          this.handleReconnectError();
        });
      }
    }, delay);
  }

  private handleReconnectError(): void {
    this.isReconnecting = false;
    
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      store.dispatch(addNotification({
        id: this.generateMessageId(),
        type: 'error',
        title: 'Connection Lost',
        message: 'Unable to reconnect to the server. Please refresh the page.',
        timestamp: Date.now(),
        read: false,
        persistent: true,
      }));
    } else {
      // Try again after a delay
      setTimeout(() => {
        this.attemptReconnect();
      }, this.reconnectInterval);
    }
  }

  private processMessageQueue(): void {
    if (!this.socket?.connected) return;

    while (this.messageQueue.length > 0) {
      const { event, data } = this.messageQueue.shift()!;
      this.socket.emit(event, data);
    }
  }

  private setupHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.socket?.connected) {
        this.socket.emit('ping');
      }
    }, 30000); // Send heartbeat every 30 seconds
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const websocketService = new WebSocketServiceImpl();
export default websocketService;