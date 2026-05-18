
import React from 'react';
import { PhoneCall } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { CurrentCall } from '@/types/agent';

interface AutoDialerLiveCallProps {
  currentCall: CurrentCall | null;
  isAutoDialerActive: boolean;
  callDuration: number;
  formatDuration: (seconds: number) => string;
}

const AutoDialerLiveCall: React.FC<AutoDialerLiveCallProps> = ({
  currentCall,
  isAutoDialerActive,
  callDuration,
  formatDuration
}) => {
  if (!currentCall || !isAutoDialerActive) return null;

  return (
    <div>
      <Card className="border-2 border-blue-500 bg-blue-900/20">
        <CardContent className="p-4">
          <h4 className="font-medium mb-3 text-blue-300 flex items-center">
            <PhoneCall className="w-4 h-4 mr-2" />
            📞 Appel en cours
          </h4>
          <div className="space-y-2 text-sm">
            <div><strong>Contact:</strong> {currentCall.contact}</div>
            <div><strong>Société:</strong> {currentCall.company}</div>
            <div><strong>Téléphone:</strong> {currentCall.phone}</div>
            <div className="flex items-center space-x-2">
              <strong>Durée:</strong> 
              <span className="font-mono text-lg text-blue-400">
                {formatDuration(callDuration)}
              </span>
            </div>
            <div className="text-blue-300">
              🎯 <strong>Objectif:</strong> {currentCall.objective}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AutoDialerLiveCall;
