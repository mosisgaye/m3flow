
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Circle } from 'lucide-react';
import { recordingService, RecordingSession } from '@/services/recordingService';
import { useToast } from '@/components/ui/use-toast';
import RecordingStatusDisplay from './recording/RecordingStatusDisplay';
import RecordingTypeSelector from './recording/RecordingTypeSelector';
import RecordingActionButtons from './recording/RecordingActionButtons';
import RecentRecordingsList from './recording/RecentRecordingsList';

interface RecordingControlsProps {
  onRecordingStart?: (session: RecordingSession) => void;
  onRecordingStop?: (session: RecordingSession) => void;
  className?: string;
}

const RecordingControls: React.FC<RecordingControlsProps> = ({
  onRecordingStart,
  onRecordingStop,
  className = ''
}) => {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSession, setCurrentSession] = useState<RecordingSession | null>(null);
  const [recordingType, setRecordingType] = useState<'conversation' | 'call' | 'meeting'>('conversation');
  const [duration, setDuration] = useState(0);
  const [sessions, setSessions] = useState<RecordingSession[]>([]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording && !isPaused) {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, isPaused]);

  useEffect(() => {
    loadRecordingSessions();
  }, []);

  const loadRecordingSessions = async () => {
    try {
      const recordings = await recordingService.getRecordingSessions();
      setSessions(recordings);
    } catch (error) {
      console.error('Failed to load recordings:', error);
    }
  };

  const handleStartRecording = async () => {
    try {
      setIsRecording(true);
      setDuration(0);
      
      const session = await recordingService.startRecordingSession(
        recordingType,
        ['current-user']
      );
      
      setCurrentSession(session);
      onRecordingStart?.(session);
      
      toast({
        title: "Enregistrement démarré",
        description: `Session ${recordingType} en cours...`,
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      setIsRecording(false);
      toast({
        title: "Erreur d'enregistrement",
        description: "Impossible de démarrer l'enregistrement",
        variant: "destructive",
      });
    }
  };

  const handleStopRecording = async () => {
    if (!currentSession) return;

    try {
      const updatedSession = await recordingService.stopRecordingSession(currentSession.id);
      
      setIsRecording(false);
      setIsPaused(false);
      setCurrentSession(null);
      setDuration(0);
      
      onRecordingStop?.(updatedSession);
      await loadRecordingSessions();
      
      toast({
        title: "Enregistrement terminé",
        description: "L'analyse va commencer automatiquement",
      });
    } catch (error) {
      console.error('Failed to stop recording:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'arrêter l'enregistrement",
        variant: "destructive",
      });
    }
  };

  const handleTogglePause = () => {
    setIsPaused(!isPaused);
  };

  const handleAnalyzeRecording = async (sessionId: string) => {
    try {
      await recordingService.analyzeRecording(sessionId);
      toast({
        title: "Analyse terminée",
        description: "L'analyse de l'enregistrement est disponible",
      });
    } catch (error) {
      console.error('Failed to analyze recording:', error);
      toast({
        title: "Erreur d'analyse",
        description: "L'analyse a échoué",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className={`${className} bg-card border-border`} style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Circle className="w-5 h-5" />
          Contrôles d'Enregistrement
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <RecordingTypeSelector
          recordingType={recordingType}
          onTypeChange={setRecordingType}
          disabled={isRecording}
        />

        <div className="space-y-3">
          <RecordingStatusDisplay
            isRecording={isRecording}
            isPaused={isPaused}
            duration={duration}
          />
          
          <RecordingActionButtons
            isRecording={isRecording}
            isPaused={isPaused}
            onStartRecording={handleStartRecording}
            onStopRecording={handleStopRecording}
            onTogglePause={handleTogglePause}
          />
        </div>

        <RecentRecordingsList
          sessions={sessions}
          onAnalyzeRecording={handleAnalyzeRecording}
        />
      </CardContent>
    </Card>
  );
};

export default RecordingControls;
