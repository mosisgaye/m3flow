
import React from 'react';
import { Badge } from '@/components/ui/badge';

interface RecordingStatusDisplayProps {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
}

const RecordingStatusDisplay: React.FC<RecordingStatusDisplayProps> = ({
  isRecording,
  isPaused,
  duration
}) => {
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isRecording) return null;

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-red-900/20 border border-red-500/30">
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium text-foreground">
          {isPaused ? 'En pause' : 'En cours'}
        </span>
      </div>
      <span className="text-lg font-mono text-foreground">{formatDuration(duration)}</span>
    </div>
  );
};

export default RecordingStatusDisplay;
