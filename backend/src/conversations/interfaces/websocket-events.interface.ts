export interface JoinConversationPayload {
  conversationId: string;
}

export interface LeaveConversationPayload {
  conversationId: string;
}

export interface SendMessagePayload {
  conversationId: string;
  content: string;
  contentType?: string;
  senderType: string;
  replyToId?: string;
  metadata?: any;
}

export interface TypingPayload {
  conversationId: string;
  isTyping: boolean;
}

export interface UserJoinedPayload {
  userId: string;
  conversationId: string;
  timestamp: Date;
}

export interface UserLeftPayload {
  userId: string;
  conversationId: string;
  timestamp: Date;
}

export interface UserTypingPayload {
  userId: string;
  conversationId: string;
  isTyping: boolean;
  timestamp: Date;
}

export interface AgentStatusPayload {
  agentId: string;
  conversationId: string;
  status: string;
  timestamp: Date;
}

export interface ConversationUpdatedPayload {
  conversationId: string;
  type: string;
  data: any;
}

export interface WebsocketErrorPayload {
  message: string;
  error?: string;
}