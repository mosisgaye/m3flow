
import React from 'react';
import { PhoneCall, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface AutoDialerStatusProps {
  isAutoDialerActive: boolean;
  currentCampaign: string | null;
  handleStartAutoDialer: () => void;
  handleStopAutoDialer: () => void;
}

const AutoDialerStatus: React.FC<AutoDialerStatusProps> = ({
  isAutoDialerActive,
  currentCampaign,
  handleStartAutoDialer,
  handleStopAutoDialer
}) => {
  return (
    <div>
      <h3 className="font-medium mb-3 flex items-center">
        <PhoneCall className="w-4 h-4 mr-2" />
        Auto-Dialer
      </h3>
      
      <Card className={`border-2 ${
        isAutoDialerActive 
          ? 'border-green-500 bg-green-900/20' 
          : 'border-gray-600 bg-gray-700'
      }`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${
                isAutoDialerActive ? 'bg-green-500 animate-pulse' : 'bg-gray-500'
              }`}></div>
              <span className="font-medium">
                {isAutoDialerActive ? '🟢 EN COURS' : '⏸️ ARRÊTÉ'}
              </span>
            </div>
            <Button
              onClick={isAutoDialerActive ? handleStopAutoDialer : handleStartAutoDialer}
              className={`font-medium ${
                isAutoDialerActive
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
              disabled={!currentCampaign && !isAutoDialerActive}
            >
              {isAutoDialerActive ? (
                <>
                  <Pause className="w-4 h-4 mr-1" />
                  STOP
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-1" />
                  START
                </>
              )}
            </Button>
          </div>
          
          {currentCampaign && (
            <div className="text-sm">
              <p className="text-gray-300 mb-1">
                <strong>Campagne:</strong> {currentCampaign}
              </p>
              {isAutoDialerActive && (
                <p className="text-gray-400">
                  Prochaine composition dans 5s...
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AutoDialerStatus;
