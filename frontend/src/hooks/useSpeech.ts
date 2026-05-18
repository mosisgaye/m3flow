
import { useState, useRef, useCallback } from 'react';
import { speechService, TTSOptions, STTOptions } from '@/services/speechService';
import { useToast } from '@/components/ui/use-toast';

export const useSpeech = () => {
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const speak = useCallback(async (text: string, options: TTSOptions = {}) => {
    if (isPlaying) return;

    setIsPlaying(true);
    try {
      const audioBase64 = await speechService.textToSpeech(text, options);
      await speechService.playAudioFromBase64(audioBase64);
      
      toast({
        title: "Audio lu",
        description: "Le texte a été converti en audio avec succès",
      });
    } catch (error) {
      console.error('❌ TTS Error:', error);
      toast({
        title: "Erreur TTS",
        description: "Impossible de convertir le texte en audio",
        variant: "destructive",
      });
    } finally {
      setIsPlaying(false);
    }
  }, [isPlaying, toast]);

  const startRecording = useCallback(async () => {
    if (isRecording) return;

    try {
      setIsRecording(true);
      audioChunksRef.current = [];
      
      const mediaRecorder = await speechService.startRecording();
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start(1000); // Collect data every second
      
      toast({
        title: "Enregistrement démarré",
        description: "Parlez maintenant...",
      });
    } catch (error) {
      console.error('❌ Recording Error:', error);
      setIsRecording(false);
      toast({
        title: "Erreur d'enregistrement",
        description: "Impossible d'accéder au microphone",
        variant: "destructive",
      });
    }
  }, [isRecording, toast]);

  const stopRecording = useCallback(async (options: STTOptions = {}): Promise<string | null> => {
    if (!isRecording || !mediaRecorderRef.current) return null;

    return new Promise((resolve) => {
      const mediaRecorder = mediaRecorderRef.current!;
      
      mediaRecorder.onstop = async () => {
        setIsRecording(false);
        setIsProcessing(true);
        
        try {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const audioBase64 = await speechService.audioToBase64(audioBlob);
          const transcription = await speechService.speechToText(audioBase64, options);
          
          toast({
            title: "Transcription réussie",
            description: `Texte: "${transcription.substring(0, 50)}..."`,
          });
          
          resolve(transcription);
        } catch (error) {
          console.error('❌ STT Error:', error);
          toast({
            title: "Erreur de transcription",
            description: "Impossible de convertir l'audio en texte",
            variant: "destructive",
          });
          resolve(null);
        } finally {
          setIsProcessing(false);
        }
        
        // Cleanup
        mediaRecorder.stream?.getTracks().forEach(track => track.stop());
        mediaRecorderRef.current = null;
        audioChunksRef.current = [];
      };
      
      mediaRecorder.stop();
    });
  }, [isRecording, toast]);

  const cancelRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream?.getTracks().forEach(track => track.stop());
      mediaRecorderRef.current = null;
      audioChunksRef.current = [];
      setIsRecording(false);
      
      toast({
        title: "Enregistrement annulé",
        description: "L'enregistrement a été interrompu",
      });
    }
  }, [isRecording, toast]);

  return {
    // States
    isPlaying,
    isRecording,
    isProcessing,
    
    // Methods
    speak,
    startRecording,
    stopRecording,
    cancelRecording,
  };
};
