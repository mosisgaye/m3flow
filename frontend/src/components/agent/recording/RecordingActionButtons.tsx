
import React from 'react';
import { Button } from '@/components/ui/button';
import { Circle, Square, Pause, Play } from 'lucide-react';

interface RecordingActionButtonsProps {
  isRecording: boolean;
  isPaused: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onTogglePause: () => void;
}

const RecordingActionButtons: React.FC<RecordingActionButtonsProps> = ({
  isRecording,
  isPaused,
  onStartRecording,
  onStopRecording,
  onTogglePause
}) => {
  if (isRecording) {
    return (
      <div className="flex gap-2">
        <Button
          onClick={onTogglePause}
          variant="outline"
          size="sm"
          className="flex-1"
        >
          {isPaused ? <Play className="w-4 h-4 mr-2" /> : <Pause className="w-4 h-4 mr-2" />}
          {isPaused ? 'Reprendre' : 'Pause'}
        </Button>
        
        <Button
          onClick={onStopRecording}
          variant="destructive"
          size="sm"
          className="flex-1"
        >
          <Square className="w-4 h-4 mr-2" />
          Arrêter
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={onStartRecording}
      className="w-full bg-red-600 hover:bg-red-700 text-white"
    >
      <Circle className="w-4 h-4 mr-2" />
      Démarrer l'enregistrement
    </Button>
  );
};

export default RecordingActionButtons;
