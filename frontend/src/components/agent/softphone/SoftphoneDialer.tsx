
import React from 'react';
import { PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SoftphoneDialerProps {
  phoneNumber: string;
  isActive: boolean;
  isDialing: boolean;
  onSetPhoneNumber: (number: string) => void;
  onInitiateCall: (number: string) => void;
}

const SoftphoneDialer: React.FC<SoftphoneDialerProps> = ({
  phoneNumber,
  isActive,
  isDialing,
  onSetPhoneNumber,
  onInitiateCall
}) => {
  const dialPadNumbers = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['*', '0', '#']
  ];

  const handleDialPadClick = (digit: string) => {
    onSetPhoneNumber(phoneNumber + digit);
  };

  const handleBackspace = () => {
    onSetPhoneNumber(phoneNumber.slice(0, -1));
  };

  return (
    <div className="space-y-4">
      {/* Champ numéro */}
      <div>
        <input
          type="tel"
          value={phoneNumber}
          onChange={(e) => onSetPhoneNumber(e.target.value)}
          placeholder="Numéro de téléphone"
          className="w-full px-3 py-2 bg-background border border-border rounded-lg text-center text-lg font-mono text-foreground"
          style={{ backgroundColor: '#2a2a2a', borderColor: '#333333' }}
        />
      </div>

      {/* Clavier numérique */}
      <div className="grid grid-cols-3 gap-2">
        {dialPadNumbers.flat().map((digit) => (
          <Button
            key={digit}
            onClick={() => handleDialPadClick(digit)}
            variant="outline"
            className="h-12 text-lg font-mono animate-button-hover"
            disabled={isActive}
          >
            {digit}
          </Button>
        ))}
      </div>

      {/* Boutons d'action */}
      <div className="flex space-x-2">
        <Button
          onClick={handleBackspace}
          variant="outline"
          className="flex-1 animate-button-hover"
          disabled={!phoneNumber || isActive}
        >
          ⌫
        </Button>
        
        <Button
          onClick={() => onInitiateCall(phoneNumber)}
          disabled={!phoneNumber.trim() || isActive || isDialing}
          className="flex-1 animate-button-hover"
          style={{ backgroundColor: '#00d084', color: '#000000' }}
        >
          {isDialing ? (
            <span className="flex items-center">
              <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
              Appel...
            </span>
          ) : (
            <>
              <PhoneCall className="w-4 h-4 mr-2" />
              Appeler
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default SoftphoneDialer;
