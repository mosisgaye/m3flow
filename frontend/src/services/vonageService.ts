
import { apiService } from './apiService';
import { API_CONFIG } from '@/config/api';

export interface VonageCall {
  id: string;
  to: string;
  from: string;
  status: 'initiated' | 'ringing' | 'answered' | 'completed' | 'failed';
  duration?: number;
  startTime?: string;
  endTime?: string;
  direction: 'inbound' | 'outbound';
  conversationId?: string;
}

export interface VonageCallRequest {
  to: string;
  from: string;
  answerUrl?: string;
  eventUrl?: string;
}

class VonageService {
  async initiateCall(callRequest: VonageCallRequest): Promise<VonageCall> {
    console.log('📞 Initiating Vonage call to:', callRequest.to);
    return apiService.post<VonageCall>(`${API_CONFIG.ENDPOINTS.CALLS}/vonage/initiate`, callRequest);
  }

  async getCallStatus(callId: string): Promise<VonageCall> {
    console.log('📊 Getting call status for:', callId);
    return apiService.get<VonageCall>(`${API_CONFIG.ENDPOINTS.CALLS}/vonage/${callId}`);
  }

  async hangupCall(callId: string): Promise<void> {
    console.log('📴 Hanging up call:', callId);
    return apiService.post(`${API_CONFIG.ENDPOINTS.CALLS}/vonage/${callId}/hangup`);
  }

  async getCallHistory(filters?: any): Promise<VonageCall[]> {
    console.log('📋 Fetching call history...');
    const queryParams = filters ? `?${new URLSearchParams(filters).toString()}` : '';
    return apiService.get<VonageCall[]>(`${API_CONFIG.ENDPOINTS.CALLS}/vonage/history${queryParams}`);
  }
}

export const vonageService = new VonageService();
