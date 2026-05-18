
import { apiService } from './apiService';

export interface Conversation {
  id: string;
  title: string;
  status: 'active' | 'closed' | 'waiting';
  agentId: string;
  customerId: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  startedAt: string;
  lastMessageAt: string;
  tags?: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  messages?: Message[];
}

export interface Message {
  id: string;
  conversationId: string;
  content: string;
  type: 'agent' | 'customer' | 'system';
  timestamp: string;
  metadata?: Record<string, any>;
}

class ConversationService {
  async getConversations(agentId?: string): Promise<Conversation[]> {
    console.log('💬 Fetching conversations from backend...');
    const params = agentId ? `?agentId=${agentId}` : '';
    return apiService.get<Conversation[]>(`/conversations${params}`);
  }

  async getConversation(id: string): Promise<Conversation> {
    console.log(`💬 Fetching conversation ${id}...`);
    return apiService.get<Conversation>(`/conversations/${id}`);
  }

  async createConversation(data: Partial<Conversation>): Promise<Conversation> {
    console.log('➕ Creating new conversation...');
    return apiService.post<Conversation>('/conversations', data);
  }

  async updateConversation(id: string, data: Partial<Conversation>): Promise<Conversation> {
    console.log(`✏️ Updating conversation ${id}...`);
    return apiService.patch<Conversation>(`/conversations/${id}`, data);
  }

  async closeConversation(id: string): Promise<void> {
    console.log(`🔒 Closing conversation ${id}...`);
    await apiService.patch(`/conversations/${id}`, { status: 'closed' });
  }

  async sendMessage(conversationId: string, content: string, type: 'agent' | 'customer' = 'agent'): Promise<Message> {
    console.log(`📤 Sending message to conversation ${conversationId}...`);
    return apiService.post<Message>(`/conversations/${conversationId}/messages`, {
      content,
      type
    });
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    console.log(`📨 Fetching messages for conversation ${conversationId}...`);
    return apiService.get<Message[]>(`/conversations/${conversationId}/messages`);
  }
}

export const conversationService = new ConversationService();
