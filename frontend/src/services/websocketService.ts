import { io, Socket } from 'socket.io-client';
import { API_CONFIG } from '@/config/api';

export interface ConversationMessage {
  id: string;
  conversationId: string;
  content: string;
  contentType: 'text' | 'html' | 'markdown' | 'json' | 'voice';
  senderType: 'user' | 'agent' | 'system';
  senderId?: string;
  sentAt: string;
  metadata?: Record<string, any>;
}

export interface WebSocketEvents {
  // Connection events
  connect: () => void;
  disconnect: () => void;
  error: (error: any) => void;
  
  // Conversation events
  messageReceived: (message: ConversationMessage) => void;
  userJoined: (data: { userId: string; conversationId: string; timestamp: string }) => void;
  userLeft: (data: { userId: string; conversationId: string; timestamp: string }) => void;
  userTyping: (data: { userId: string; conversationId: string; isTyping: boolean; timestamp: string }) => void;
  agentStatus: (data: { agentId: string; conversationId: string; status: string; timestamp: string }) => void;
  conversationUpdated: (data: any) => void;
  reconnectInfo: (data: any) => void;
}

class WebSocketService {
  private socket: Socket | null = null;
  private isConnecting = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private eventListeners = new Map<string, Function[]>();

  constructor() {
    this.connect = this.connect.bind(this);
    this.disconnect = this.disconnect.bind(this);
  }

  private getWebSocketUrl(): string {
    const wsUrl = import.meta.env.VITE_WS_URL;
    if (wsUrl) {
      return wsUrl;
    }

    // Déduire l'URL WebSocket de l'URL API
    const apiUrl = API_CONFIG.BASE_URL;
    if (apiUrl.startsWith('https://')) {
      return apiUrl.replace('https://', 'wss://');
    } else if (apiUrl.startsWith('http://')) {
      return apiUrl.replace('http://', 'ws://');
    }
    
    // Fallback pour développement
    return 'ws://localhost:3001';
  }

  async connect(token?: string): Promise<void> {
    if (this.socket?.connected || this.isConnecting) {
      console.log('🔌 WebSocket already connected or connecting');
      return;
    }

    this.isConnecting = true;

    try {
      const accessToken = token || localStorage.getItem('accessToken');
      if (!accessToken) {
        throw new Error('No access token available for WebSocket connection');
      }

      const wsUrl = this.getWebSocketUrl();
      console.log('🔌 Connecting to WebSocket:', wsUrl);

      this.socket = io(`${wsUrl}/conversations`, {
        auth: {
          token: accessToken
        },
        transports: ['websocket', 'polling'],
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
      });

      // Événements de connexion
      this.socket.on('connect', () => {
        console.log('✅ WebSocket connected successfully');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.emit('connect');
      });

      this.socket.on('disconnect', (reason) => {
        console.log('🔌 WebSocket disconnected:', reason);
        this.isConnecting = false;
        this.emit('disconnect');
      });

      this.socket.on('connect_error', (error) => {
        console.error('❌ WebSocket connection error:', error);
        this.isConnecting = false;
        this.emit('error', error);
      });

      // Événements de conversation
      this.socket.on('messageReceived', (message: ConversationMessage) => {
        console.log('📨 New message received:', message);
        this.emit('messageReceived', message);
      });

      this.socket.on('userJoined', (data) => {
        console.log('👋 User joined conversation:', data);
        this.emit('userJoined', data);
      });

      this.socket.on('userLeft', (data) => {
        console.log('👋 User left conversation:', data);
        this.emit('userLeft', data);
      });

      this.socket.on('userTyping', (data) => {
        console.log('⌨️ User typing status:', data);
        this.emit('userTyping', data);
      });

      this.socket.on('agentStatus', (data) => {
        console.log('🤖 Agent status update:', data);
        this.emit('agentStatus', data);
      });

      this.socket.on('conversationUpdated', (data) => {
        console.log('🔄 Conversation updated:', data);
        this.emit('conversationUpdated', data);
      });

      this.socket.on('reconnectInfo', (data) => {
        console.log('🔄 Reconnection info:', data);
        this.emit('reconnectInfo', data);
      });

      this.socket.on('error', (error) => {
        console.error('❌ WebSocket error:', error);
        this.emit('error', error);
      });

    } catch (error) {
      console.error('❌ Failed to initialize WebSocket:', error);
      this.isConnecting = false;
      throw error;
    }
  }

  disconnect(): void {
    if (this.socket) {
      console.log('🔌 Disconnecting WebSocket...');
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnecting = false;
  }

  // Gestion des événements
  on<K extends keyof WebSocketEvents>(event: K, listener: WebSocketEvents[K]): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(listener);
  }

  off<K extends keyof WebSocketEvents>(event: K, listener: WebSocketEvents[K]): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, ...args: any[]): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(...args);
        } catch (error) {
          console.error(`Error in WebSocket event listener for ${event}:`, error);
        }
      });
    }
  }

  // Actions de conversation
  joinConversation(conversationId: string): void {
    if (this.socket?.connected) {
      console.log('🔗 Joining conversation:', conversationId);
      this.socket.emit('joinConversation', { conversationId });
    } else {
      console.warn('⚠️ Cannot join conversation: WebSocket not connected');
    }
  }

  leaveConversation(conversationId: string): void {
    if (this.socket?.connected) {
      console.log('🔗 Leaving conversation:', conversationId);
      this.socket.emit('leaveConversation', { conversationId });
    }
  }

  sendMessage(conversationId: string, content: string, contentType: string = 'text', metadata?: Record<string, any>): void {
    if (this.socket?.connected) {
      console.log('📤 Sending message to conversation:', conversationId);
      this.socket.emit('sendMessage', {
        conversationId,
        content,
        contentType,
        senderType: 'user',
        metadata
      });
    } else {
      console.warn('⚠️ Cannot send message: WebSocket not connected');
    }
  }

  sendTyping(conversationId: string, isTyping: boolean): void {
    if (this.socket?.connected) {
      this.socket.emit('typing', { conversationId, isTyping });
    }
  }

  // Statut de connexion
  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  getConnectionState(): 'connected' | 'connecting' | 'disconnected' {
    if (this.socket?.connected) return 'connected';
    if (this.isConnecting) return 'connecting';
    return 'disconnected';
  }
}

// Instance singleton
export const webSocketService = new WebSocketService();

// Hook React pour utiliser WebSocket
export const useWebSocket = () => {
  return webSocketService;
};