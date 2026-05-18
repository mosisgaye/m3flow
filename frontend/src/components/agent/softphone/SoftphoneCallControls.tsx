
import React from 'react';
import { User, Clock, Mic, MicOff, Pause, Play, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SoftphoneCallControlsProps {
  currentCall: any;
  currentContact: any;
  formatDuration: string;
  isMuted: boolean;
  isOnHold: boolean;
  onToggleMute: () => void;
  onToggleHold: () => void;
  onHangupCall: () => void;
}

const SoftphoneCallControls: React.FC<SoftphoneCallControlsProps> = ({
  currentCall,
  currentContact,
  formatDuration,
  isMuted,
  isOnHold,
  onToggleMute,
  onToggleHold,
  onHangupCall
}) => {
  if (!currentCall) return null;

  return (
    <div className="mb-4 p-3 rounded-lg" style={{ backgroundColor: '#2a2a2a' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center">
          <User className="w-4 h-4 mr-2 text-muted-foreground" />
          <span className="font-medium text-foreground">
            {currentContact ? currentContact.name : currentCall.to}
          </span>
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <Clock className="w-3 h-3 mr-1" />
          {formatDuration}
        </div>
      </div>
      
      {/* Contrôles d'appel */}
      <div className="flex justify-center space-x-2">
        <Button
          onClick={onToggleMute}
          variant={isMuted ? "destructive" : "outline"}
          size="sm"
          className="animate-button-hover"
        >
          {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </Button>
        
        <Button
          onClick={onToggleHold}
          variant={isOnHold ? "secondary" : "outline"}
          size="sm"
          className="animate-button-hover"
        >
          {isOnHold ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </Button>
        
        <Button
          onClick={onHangupCall}
          variant="destructive"
          size="sm"
          className="animate-button-hover"
        >
          <PhoneOff className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default SoftphoneCallControls;
