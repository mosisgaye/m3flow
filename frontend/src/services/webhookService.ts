
import { apiService } from './apiService';
import { API_CONFIG } from '@/config/api';

export interface WebhookEvent {
  id: string;
  type: 'call.started' | 'call.answered' | 'call.ended' | 'call.failed' | 'campaign.started' | 'campaign.completed';
  data: any;
  timestamp: string;
  source: 'vonage' | 'webrtc' | 'system';
}

export interface WebhookSubscription {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  secret?: string;
  createdAt: string;
}

class WebhookService {
  private eventListeners: Map<string, ((event: WebhookEvent) => void)[]> = new Map();

  // Webhook subscription management
  async getWebhookSubscriptions(): Promise<WebhookSubscription[]> {
    console.log('🔗 Fetching webhook subscriptions...');
    return apiService.get<WebhookSubscription[]>(`${API_CONFIG.ENDPOINTS.WEBHOOKS || '/webhooks'}/subscriptions`);
  }

  async createWebhookSubscription(data: Omit<WebhookSubscription, 'id' | 'createdAt'>): Promise<WebhookSubscription> {
    console.log('➕ Creating webhook subscription:', data.url);
    return apiService.post<WebhookSubscription>(`${API_CONFIG.ENDPOINTS.WEBHOOKS || '/webhooks'}/subscriptions`, data);
  }

  async deleteWebhookSubscription(id: string): Promise<void> {
    console.log('🗑️ Deleting webhook subscription:', id);
    return apiService.delete(`${API_CONFIG.ENDPOINTS.WEBHOOKS || '/webhooks'}/subscriptions/${id}`);
  }

  // Event listening and handling
  addEventListener(eventType: string, callback: (event: WebhookEvent) => void): void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    this.eventListeners.get(eventType)!.push(callback);
    console.log('👂 Added event listener for:', eventType);
  }

  removeEventListener(eventType: string, callback: (event: WebhookEvent) => void): void {
    const listeners = this.eventListeners.get(eventType);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
        console.log('🚫 Removed event listener for:', eventType);
      }
    }
  }

  // Simulate receiving webhook events (in real app this would come from server)
  handleWebhookEvent(event: WebhookEvent): void {
    console.log('📡 Received webhook event:', event.type, event.data);
    
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error('❌ Error handling webhook event:', error);
        }
      });
    }
  }

  // Vonage webhook handlers
  handleVonageCallStarted(callId: string, data: any): void {
    this.handleWebhookEvent({
      id: `vonage-${callId}-started`,
      type: 'call.started',
      data: { callId, ...data },
      timestamp: new Date().toISOString(),
      source: 'vonage'
    });
  }

  handleVonageCallAnswered(callId: string, data: any): void {
    this.handleWebhookEvent({
      id: `vonage-${callId}-answered`,
      type: 'call.answered',
      data: { callId, ...data },
      timestamp: new Date().toISOString(),
      source: 'vonage'
    });
  }

  handleVonageCallEnded(callId: string, data: any): void {
    this.handleWebhookEvent({
      id: `vonage-${callId}-ended`,
      type: 'call.ended',
      data: { callId, ...data },
      timestamp: new Date().toISOString(),
      source: 'vonage'
    });
  }

  // WebRTC event handlers
  handleWebRTCCallStarted(callId: string, data: any): void {
    this.handleWebhookEvent({
      id: `webrtc-${callId}-started`,
      type: 'call.started',
      data: { callId, ...data },
      timestamp: new Date().toISOString(),
      source: 'webrtc'
    });
  }

  handleWebRTCCallEnded(callId: string, data: any): void {
    this.handleWebhookEvent({
      id: `webrtc-${callId}-ended`,
      type: 'call.ended',
      data: { callId, ...data },
      timestamp: new Date().toISOString(),
      source: 'webrtc'
    });
  }

  // Initialize WebSocket connection for real-time events
  initializeWebSocket(): void {
    // This would connect to your WebSocket server for real-time events
    console.log('🔌 Initializing WebSocket connection for real-time events...');
    // Implementation would depend on your WebSocket setup
  }
}

export const webhookService = new WebhookService();
