
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart3 } from 'lucide-react';
import { RecordingSession } from '@/services/recordingService';

interface RecentRecordingsListProps {
  sessions: RecordingSession[];
  onAnalyzeRecording: (sessionId: string) => void;
}

const RecentRecordingsList: React.FC<RecentRecordingsListProps> = ({
  sessions,
  onAnalyzeRecording
}) => {
  return (
    <div className="space-y-2 pt-2 border-t border-border" style={{ borderColor: '#333333' }}>
      <label className="text-sm font-medium text-foreground">Enregistrements récents</label>
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {sessions.slice(0, 3).map((session) => (
          <div key={session.id} className="flex items-center justify-between p-2 rounded-lg bg-muted">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {session.type}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {new Date(session.startTime).toLocaleDateString()}
              </span>
            </div>
            <Button
              onClick={() => onAnalyzeRecording(session.id)}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
            >
              <BarChart3 className="w-3 h-3" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentRecordingsList;
