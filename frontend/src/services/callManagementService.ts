
import { apiService } from './apiService';
import { vonageService, VonageCall } from './vonageService';
import { webRTCService, WebRTCCall } from './webRTCService';

export interface UnifiedCall {
  id: string;
  type: 'vonage' | 'webrtc';
  status: 'idle' | 'connecting' | 'ringing' | 'answered' | 'completed' | 'failed';
  to?: string;
  from?: string;
  direction: 'inbound' | 'outbound';
  startTime?: string;
  endTime?: string;
  duration?: number;
  metadata?: any;
}

export interface CallStatistics {
  totalCalls: number;
  completedCalls: number;
  failedCalls: number;
  averageDuration: number;
  successRate: number;
}

class CallManagementService {
  private activeCalls: Map<string, UnifiedCall> = new Map();

  async initiateCall(
    to: string, 
    type: 'vonage' | 'webrtc' = 'vonage',
    options?: any
  ): Promise<UnifiedCall> {
    console.log(`📞 Initiating ${type} call to:`, to);
    
    try {
      let call: UnifiedCall;
      
      if (type === 'vonage') {
        const vonageCall = await vonageService.initiateCall({
          to,
          from: options?.from || '+33123456789',
          answerUrl: options?.answerUrl,
          eventUrl: options?.eventUrl
        });
        
        call = {
          id: vonageCall.id,
          type: 'vonage',
          status: vonageCall.status as any,
          to: vonageCall.to,
          from: vonageCall.from,
          direction: vonageCall.direction,
          startTime: vonageCall.startTime,
          metadata: { conversationId: vonageCall.conversationId }
        };
      } else {
        const callId = `webrtc-${Date.now()}`;
        const webrtcCall = await webRTCService.initializeCall(callId);
        
        call = {
          id: webrtcCall.id,
          type: 'webrtc',
          status: 'connecting',
          direction: 'outbound',
          startTime: new Date().toISOString(),
          metadata: { 
            isVideoEnabled: webrtcCall.isVideoEnabled,
            isAudioEnabled: webrtcCall.isAudioEnabled 
          }
        };
      }
      
      this.activeCalls.set(call.id, call);
      console.log('✅ Call initiated successfully:', call.id);
      return call;
      
    } catch (error) {
      console.error('❌ Failed to initiate call:', error);
      throw error;
    }
  }

  async endCall(callId: string): Promise<void> {
    console.log('📴 Ending call:', callId);
    
    const call = this.activeCalls.get(callId);
    if (!call) {
      throw new Error('Call not found');
    }

    try {
      if (call.type === 'vonage') {
        await vonageService.hangupCall(callId);
      } else {
        webRTCService.endCall(callId);
      }

      // Update call status
      call.status = 'completed';
      call.endTime = new Date().toISOString();
      
      if (call.startTime) {
        const duration = Math.floor(
          (new Date(call.endTime).getTime() - new Date(call.startTime).getTime()) / 1000
        );
        call.duration = duration;
      }

      this.activeCalls.delete(callId);
      console.log('✅ Call ended successfully:', callId);
      
    } catch (error) {
      console.error('❌ Failed to end call:', error);
      throw error;
    }
  }

  async getCallStatus(callId: string): Promise<UnifiedCall | null> {
    console.log('📊 Getting call status for:', callId);
    
    const activeCall = this.activeCalls.get(callId);
    if (activeCall) {
      return activeCall;
    }

    // Try to fetch from services
    try {
      if (callId.startsWith('vonage-')) {
        const vonageCall = await vonageService.getCallStatus(callId);
        return {
          id: vonageCall.id,
          type: 'vonage',
          status: vonageCall.status as any,
          to: vonageCall.to,
          from: vonageCall.from,
          direction: vonageCall.direction,
          startTime: vonageCall.startTime,
          endTime: vonageCall.endTime,
          duration: vonageCall.duration
        };
      } else if (callId.startsWith('webrtc-')) {
        const webrtcCall = webRTCService.getCall(callId);
        if (webrtcCall) {
          return {
            id: webrtcCall.id,
            type: 'webrtc',
            status: webrtcCall.status as any,
            direction: 'outbound',
            metadata: {
              isVideoEnabled: webrtcCall.isVideoEnabled,
              isAudioEnabled: webrtcCall.isAudioEnabled
            }
          };
        }
      }
    } catch (error) {
      console.error('❌ Failed to get call status:', error);
    }
    
    return null;
  }

  async getCallHistory(filters?: {
    startDate?: string;
    endDate?: string;
    type?: 'vonage' | 'webrtc';
    status?: string;
  }): Promise<UnifiedCall[]> {
    console.log('📋 Fetching call history with filters:', filters);
    
    try {
      // Get Vonage call history
      const vonageCalls = await vonageService.getCallHistory(filters);
      const unifiedVonageCalls: UnifiedCall[] = vonageCalls.map(call => ({
        id: call.id,
        type: 'vonage',
        status: call.status as any,
        to: call.to,
        from: call.from,
        direction: call.direction,
        startTime: call.startTime,
        endTime: call.endTime,
        duration: call.duration
      }));

      // WebRTC calls would be stored in database or local storage
      // For now, return only Vonage calls
      return unifiedVonageCalls;
      
    } catch (error) {
      console.error('❌ Failed to fetch call history:', error);
      throw error;
    }
  }

  async getCallStatistics(timeframe: 'today' | 'week' | 'month' = 'today'): Promise<CallStatistics> {
    console.log('📊 Calculating call statistics for timeframe:', timeframe);
    
    try {
      const calls = await this.getCallHistory();
      
      const now = new Date();
      let startDate: Date;
      
      switch (timeframe) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'week':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'month':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
      }
      
      const filteredCalls = calls.filter(call => 
        call.startTime && new Date(call.startTime) >= startDate
      );
      
      const completedCalls = filteredCalls.filter(call => call.status === 'completed');
      const failedCalls = filteredCalls.filter(call => call.status === 'failed');
      
      const totalDuration = completedCalls.reduce((sum, call) => sum + (call.duration || 0), 0);
      const averageDuration = completedCalls.length > 0 ? totalDuration / completedCalls.length : 0;
      const successRate = filteredCalls.length > 0 ? (completedCalls.length / filteredCalls.length) * 100 : 0;
      
      return {
        totalCalls: filteredCalls.length,
        completedCalls: completedCalls.length,
        failedCalls: failedCalls.length,
        averageDuration,
        successRate
      };
      
    } catch (error) {
      console.error('❌ Failed to calculate statistics:', error);
      throw error;
    }
  }

  getActiveCalls(): UnifiedCall[] {
    return Array.from(this.activeCalls.values());
  }

  async transferCall(callId: string, targetNumber: string): Promise<void> {
    console.log('🔄 Transferring call:', { callId, targetNumber });
    
    const call = this.activeCalls.get(callId);
    if (!call) {
      throw new Error('Call not found');
    }

    if (call.type === 'vonage') {
      // Implement Vonage call transfer logic
      console.log('📞 Transferring Vonage call...');
      // This would use Vonage's call transfer API
    } else {
      throw new Error('WebRTC call transfer not supported');
    }
  }

  async holdCall(callId: string, hold: boolean): Promise<void> {
    console.log(`${hold ? '⏸️' : '▶️'} ${hold ? 'Holding' : 'Resuming'} call:`, callId);
    
    const call = this.activeCalls.get(callId);
    if (!call) {
      throw new Error('Call not found');
    }

    // Update call metadata
    if (!call.metadata) call.metadata = {};
    call.metadata.isOnHold = hold;
  }

  async muteCall(callId: string, muted: boolean): Promise<void> {
    console.log(`${muted ? '🔇' : '🔊'} ${muted ? 'Muting' : 'Unmuting'} call:`, callId);
    
    const call = this.activeCalls.get(callId);
    if (!call) {
      throw new Error('Call not found');
    }

    if (call.type === 'webrtc') {
      webRTCService.toggleAudio(callId);
    }

    // Update call metadata
    if (!call.metadata) call.metadata = {};
    call.metadata.isMuted = muted;
  }
}

export const callManagementService = new CallManagementService();
