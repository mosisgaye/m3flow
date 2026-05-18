
import { supabase } from '@/integrations/supabase/client';

export interface RecordingSession {
  id: string;
  type: 'conversation' | 'call' | 'meeting';
  status: 'recording' | 'stopped' | 'processing' | 'completed';
  startTime: string;
  endTime?: string;
  duration?: number;
  participants: string[];
  metadata?: Record<string, any>;
}

export interface RecordingAnalysis {
  id: string;
  sessionId: string;
  transcription: string;
  speakers: string[];
  sentimentScore: number;
  keywords: string[];
  summary: string;
  actionItems: string[];
  createdAt: string;
}

class RecordingService {
  private activeRecordings: Map<string, MediaRecorder> = new Map();
  private audioChunks: Map<string, Blob[]> = new Map();

  async startRecordingSession(type: 'conversation' | 'call' | 'meeting', participants: string[]): Promise<RecordingSession> {
    console.log('🎥 Starting recording session:', type);
    
    const session: RecordingSession = {
      id: `recording-${Date.now()}`,
      type,
      status: 'recording',
      startTime: new Date().toISOString(),
      participants,
      metadata: {
        userAgent: navigator.userAgent,
        platform: navigator.platform
      }
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 44100,
          channelCount: 2,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
        audioBitsPerSecond: 128000
      });

      this.audioChunks.set(session.id, []);
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          const chunks = this.audioChunks.get(session.id) || [];
          chunks.push(event.data);
          this.audioChunks.set(session.id, chunks);
        }
      };

      mediaRecorder.start(1000); // Collect data every second
      this.activeRecordings.set(session.id, mediaRecorder);

      // Save session to backend
      await this.saveRecordingSession(session);

      console.log('✅ Recording session started:', session.id);
      return session;
    } catch (error) {
      console.error('❌ Failed to start recording:', error);
      throw new Error('Unable to access microphone for recording');
    }
  }

  async stopRecordingSession(sessionId: string): Promise<RecordingSession> {
    console.log('🛑 Stopping recording session:', sessionId);
    
    const mediaRecorder = this.activeRecordings.get(sessionId);
    if (!mediaRecorder) {
      throw new Error('Recording session not found');
    }

    return new Promise((resolve, reject) => {
      mediaRecorder.onstop = async () => {
        try {
          const chunks = this.audioChunks.get(sessionId) || [];
          const audioBlob = new Blob(chunks, { type: 'audio/webm' });
          
          // Upload audio file
          const audioUrl = await this.uploadRecording(sessionId, audioBlob);
          
          // Update session
          const session: RecordingSession = {
            id: sessionId,
            type: 'conversation', // This would be retrieved from storage
            status: 'processing',
            startTime: '', // This would be retrieved from storage
            endTime: new Date().toISOString(),
            duration: this.calculateDuration(sessionId),
            participants: [], // This would be retrieved from storage
            metadata: { audioUrl }
          };

          await this.updateRecordingSession(session);
          
          // Cleanup
          mediaRecorder.stream?.getTracks().forEach(track => track.stop());
          this.activeRecordings.delete(sessionId);
          this.audioChunks.delete(sessionId);

          console.log('✅ Recording session stopped:', sessionId);
          resolve(session);
        } catch (error) {
          console.error('❌ Error stopping recording:', error);
          reject(error);
        }
      };

      mediaRecorder.stop();
    });
  }

  async analyzeRecording(sessionId: string): Promise<RecordingAnalysis> {
    console.log('🔍 Analyzing recording:', sessionId);
    
    try {
      const { data, error } = await supabase.functions.invoke('analyze-recording', {
        body: { sessionId }
      });

      if (error) {
        throw new Error(error.message);
      }

      console.log('✅ Recording analysis completed');
      return data;
    } catch (error) {
      console.error('❌ Recording analysis failed:', error);
      throw error;
    }
  }

  async getRecordingSessions(): Promise<RecordingSession[]> {
    console.log('📁 Fetching recording sessions...');
    
    try {
      const { data, error } = await supabase.functions.invoke('get-recordings', {
        body: {}
      });

      if (error) {
        throw new Error(error.message);
      }

      return data.sessions || [];
    } catch (error) {
      console.error('❌ Failed to fetch recordings:', error);
      throw error;
    }
  }

  async getRecordingAnalytics(sessionId: string): Promise<RecordingAnalysis | null> {
    console.log('📊 Fetching recording analytics:', sessionId);
    
    try {
      const { data, error } = await supabase.functions.invoke('get-recording-analytics', {
        body: { sessionId }
      });

      if (error) {
        throw new Error(error.message);
      }

      return data.analysis || null;
    } catch (error) {
      console.error('❌ Failed to fetch analytics:', error);
      throw error;
    }
  }

  private async uploadRecording(sessionId: string, audioBlob: Blob): Promise<string> {
    const fileName = `recordings/${sessionId}_${Date.now()}.webm`;
    
    const { data, error } = await supabase.storage
      .from('recordings')
      .upload(fileName, audioBlob, {
        contentType: 'audio/webm',
        upsert: false
      });

    if (error) {
      throw new Error(`Failed to upload recording: ${error.message}`);
    }

    const { data: urlData } = supabase.storage
      .from('recordings')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  }

  private async saveRecordingSession(session: RecordingSession): Promise<void> {
    const { error } = await supabase.functions.invoke('save-recording-session', {
      body: { session }
    });

    if (error) {
      throw new Error(`Failed to save recording session: ${error.message}`);
    }
  }

  private async updateRecordingSession(session: RecordingSession): Promise<void> {
    const { error } = await supabase.functions.invoke('update-recording-session', {
      body: { session }
    });

    if (error) {
      throw new Error(`Failed to update recording session: ${error.message}`);
    }
  }

  private calculateDuration(sessionId: string): number {
    // This would calculate based on start/end time
    return 0; // Placeholder
  }

  isRecording(sessionId?: string): boolean {
    if (sessionId) {
      return this.activeRecordings.has(sessionId);
    }
    return this.activeRecordings.size > 0;
  }

  getActiveRecordings(): string[] {
    return Array.from(this.activeRecordings.keys());
  }
}

export const recordingService = new RecordingService();
