
import React from 'react';
import { Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CardTitle } from '@/components/ui/card';

interface SoftphoneHeaderProps {
  isAutoDialerMode: boolean;
  isActive: boolean;
  isDialing: boolean;
  isOnHold: boolean;
  isExpanded?: boolean;
  onToggleExpanded?: () => void;
}

const SoftphoneHeader: React.FC<SoftphoneHeaderProps> = ({
  isAutoDialerMode,
  isActive,
  isDialing,
  isOnHold,
  isExpanded,
  onToggleExpanded
}) => {
  const getCallStatusColor = () => {
    if (isDialing) return 'bg-yellow-500';
    if (isActive) return 'bg-green-500';
    return 'bg-gray-500';
  };

  const getCallStatusText = () => {
    if (isDialing) return 'Composition...';
    if (isActive && isOnHold) return 'En attente';
    if (isActive) return 'En cours';
    return 'Inactif';
  };

  return (
    <div className="flex items-center justify-between">
      <CardTitle className="text-lg flex items-center text-foreground">
        <Phone className="w-5 h-5 mr-2" />
        Softphone
        {isAutoDialerMode && (
          <Badge className="ml-2 bg-blue-600 text-white text-xs animate-pulse">
            AUTO
          </Badge>
        )}
      </CardTitle>
      <div className="flex items-center space-x-2">
        <Badge 
          className={`${getCallStatusColor()} text-white text-xs`}
          variant="secondary"
        >
          {getCallStatusText()}
        </Badge>
        {onToggleExpanded && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleExpanded}
            className="h-6 w-6 p-0"
          >
            {isExpanded ? '−' : '+'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default SoftphoneHeader;
