// src/conversations/models/conversation.model.ts

export interface Conversation {
  id: string;
  title: string;
  status: string;
  metadata?: any;
  startedAt: Date;
  endedAt?: Date;
  agentId?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  content: string;
  contentType?: string;
  senderType: string;
  senderId?: string;
  timestamp: Date;
  replyToId?: string;
  metadata?: any;
}

export interface Agent {
  id: string;
  name: string;
  agentType: string;
  avatarUrl?: string; 
}

// WebSocket event types
export enum WebSocketEvents {
  JOIN_CONVERSATION = 'joinConversation',
  LEAVE_CONVERSATION = 'leaveConversation',
  SEND_MESSAGE = 'sendMessage',
  MESSAGE_RECEIVED = 'messageReceived',
  TYPING = 'typing',
  USER_TYPING = 'userTyping',
  AGENT_STATUS = 'agentStatus',
  ERROR = 'error',
}