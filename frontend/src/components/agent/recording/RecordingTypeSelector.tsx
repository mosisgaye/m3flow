
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface RecordingTypeSelectorProps {
  recordingType: 'conversation' | 'call' | 'meeting';
  onTypeChange: (value: 'conversation' | 'call' | 'meeting') => void;
  disabled?: boolean;
}

const RecordingTypeSelector: React.FC<RecordingTypeSelectorProps> = ({
  recordingType,
  onTypeChange,
  disabled = false
}) => {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">Type d'enregistrement</label>
      <Select value={recordingType} onValueChange={onTypeChange} disabled={disabled}>
        <SelectTrigger className="bg-muted border-border">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="conversation">💬 Conversation</SelectItem>
          <SelectItem value="call">📞 Appel</SelectItem>
          <SelectItem value="meeting">🏢 Réunion</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default RecordingTypeSelector;
