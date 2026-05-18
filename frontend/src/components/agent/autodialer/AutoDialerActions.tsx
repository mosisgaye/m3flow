
import React from 'react';
import { SkipForward, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AutoDialerActionsProps {
  isAutoDialerActive: boolean;
}

const AutoDialerActions: React.FC<AutoDialerActionsProps> = ({
  isAutoDialerActive
}) => {
  return (
    <div className="space-y-2">
      <Button 
        className={`w-full font-medium ${
          isAutoDialerActive 
            ? 'bg-orange-600 hover:bg-orange-700' 
            : 'bg-gray-600 cursor-not-allowed opacity-50'
        }`}
        disabled={!isAutoDialerActive}
      >
        {isAutoDialerActive ? '⏸️ Pause (Via Softphone)' : '⏸️ Pause'}
      </Button>
      
      <Button 
        className={`w-full font-medium ${
          isAutoDialerActive 
            ? 'bg-blue-600 hover:bg-blue-700' 
            : 'bg-gray-600 cursor-not-allowed opacity-50'
        }`}
        disabled={!isAutoDialerActive}
      >
        <SkipForward className="w-4 h-4 mr-1" />
        {isAutoDialerActive ? '⏭️ Passer (Via Softphone)' : '⏭️ Passer'}
      </Button>
      
      <Button className="w-full bg-purple-600 hover:bg-purple-700 font-medium">
        <BarChart3 className="w-4 h-4 mr-1" />
        📊 Détails Campagne
      </Button>
    </div>
  );
};

export default AutoDialerActions;
