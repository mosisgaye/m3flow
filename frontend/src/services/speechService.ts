
import { supabase } from '@/integrations/supabase/client';

export interface TTSOptions {
  voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  speed?: number;
}

export interface STTOptions {
  language?: string;
}

class SpeechService {
  async textToSpeech(text: string, options: TTSOptions = {}): Promise<string> {
    try {
      console.log('🔊 Converting text to speech:', text.substring(0, 50) + '...');
      
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: {
          text,
          voice: options.voice || 'alloy',
          speed: options.speed || 1.0
        }
      });

      if (error) {
        console.error('❌ TTS Error:', error);
        throw new Error(error.message || 'Failed to convert text to speech');
      }

      if (!data.audioContent) {
        throw new Error('No audio content received');
      }

      console.log('✅ Text to speech conversion successful');
      return data.audioContent;
    } catch (error) {
      console.error('❌ TTS Service Error:', error);
      throw error;
    }
  }

  async speechToText(audioBase64: string, options: STTOptions = {}): Promise<string> {
    try {
      console.log('🎤 Converting speech to text...');
      
      const { data, error } = await supabase.functions.invoke('speech-to-text', {
        body: {
          audio: audioBase64,
          language: options.language || 'fr'
        }
      });

      if (error) {
        console.error('❌ STT Error:', error);
        throw new Error(error.message || 'Failed to convert speech to text');
      }

      if (!data.text) {
        throw new Error('No transcription received');
      }

      console.log('✅ Speech to text conversion successful:', data.text);
      return data.text;
    } catch (error) {
      console.error('❌ STT Service Error:', error);
      throw error;
    }
  }

  playAudioFromBase64(base64Audio: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const audio = new Audio(`data:audio/mpeg;base64,${base64Audio}`);
        
        audio.onended = () => resolve();
        audio.onerror = (error) => reject(error);
        
        audio.play().catch(reject);
      } catch (error) {
        reject(error);
      }
    });
  }

  async startRecording(): Promise<MediaRecorder> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      console.log('✅ Recording started');
      return mediaRecorder;
    } catch (error) {
      console.error('❌ Failed to start recording:', error);
      throw new Error('Microphone access denied or not available');
    }
  }

  audioToBase64(audioBlob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(audioBlob);
    });
  }
}

export const speechService = new SpeechService();
