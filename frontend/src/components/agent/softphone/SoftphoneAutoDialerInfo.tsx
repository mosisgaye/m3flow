
import React from 'react';
import { Target, User, Building, Phone, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SoftphoneAutoDialerInfoProps {
  currentContact: any;
  pendingAutoCall: boolean;
  isActive: boolean;
  onSkipAutoCall: () => void;
}

const SoftphoneAutoDialerInfo: React.FC<SoftphoneAutoDialerInfoProps> = ({
  currentContact,
  pendingAutoCall,
  isActive,
  onSkipAutoCall
}) => {
  if (!currentContact) return null;

  return (
    <div className="mb-4 p-3 rounded-lg border-2" style={{ backgroundColor: '#2a2a2a', borderColor: '#00d084' }}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <Target className="w-4 h-4 text-green-400" />
          <span className="text-sm font-medium text-green-400">Contact Auto-Dialer</span>
        </div>
        {pendingAutoCall && (
          <div className="flex items-center space-x-1 text-xs text-yellow-400">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            <span>En attente...</span>
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <User className="w-3 h-3 text-gray-400" />
          <span className="text-sm font-medium text-white">{currentContact.name}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Building className="w-3 h-3 text-gray-400" />
          <span className="text-sm text-gray-300">{currentContact.company}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Phone className="w-3 h-3 text-gray-400" />
          <span className="text-sm text-gray-300">{currentContact.phone}</span>
        </div>
      </div>

      {!isActive && (
        <div className="flex space-x-2 mt-3">
          <Button
            onClick={onSkipAutoCall}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <SkipForward className="w-3 h-3 mr-1" />
            Passer
          </Button>
        </div>
      )}
    </div>
  );
};

export default SoftphoneAutoDialerInfo;
