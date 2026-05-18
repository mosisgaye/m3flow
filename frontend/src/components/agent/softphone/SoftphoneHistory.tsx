
import React from 'react';
import { Badge } from '@/components/ui/badge';

interface SoftphoneHistoryProps {
  callHistory: any[];
  onSelectNumber: (number: string) => void;
}

const SoftphoneHistory: React.FC<SoftphoneHistoryProps> = ({
  callHistory,
  onSelectNumber
}) => {
  return (
    <div className="space-y-2 max-h-64 overflow-y-auto">
      {callHistory.length > 0 ? (
        callHistory.slice(0, 10).map((call) => (
          <div
            key={call.id}
            className="p-3 rounded-lg cursor-pointer hover:bg-muted transition-colors"
            style={{ backgroundColor: '#2a2a2a' }}
            onClick={() => onSelectNumber(call.to)}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-foreground">{call.to}</div>
                <div className="text-sm text-muted-foreground">
                  {call.direction === 'outbound' ? '↗ Sortant' : '↙ Entrant'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground">
                  {call.duration ? `${Math.floor(call.duration / 60)}:${(call.duration % 60).toString().padStart(2, '0')}` : '-'}
                </div>
                <Badge 
                  variant={call.status === 'completed' ? 'default' : 'destructive'}
                  className="text-xs"
                >
                  {call.status}
                </Badge>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="text-center text-muted-foreground py-8">
          Aucun historique d'appels
        </div>
      )}
    </div>
  );
};

export default SoftphoneHistory;
