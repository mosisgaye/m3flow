
import React from 'react';
import { Volume2 } from 'lucide-react';

interface SoftphoneSettingsProps {
  volume: number;
  onSetVolume: (volume: number) => void;
}

const SoftphoneSettings: React.FC<SoftphoneSettingsProps> = ({
  volume,
  onSetVolume
}) => {
  return (
    <div className="space-y-4">
      {/* Contrôle du volume */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Volume ({volume}%)
        </label>
        <div className="flex items-center space-x-2">
          <Volume2 className="w-4 h-4 text-muted-foreground" />
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(e) => onSetVolume(parseInt(e.target.value))}
            className="flex-1"
          />
        </div>
      </div>

      {/* Statut de connexion */}
      <div className="p-3 rounded-lg" style={{ backgroundColor: '#2a2a2a' }}>
        <div className="text-sm font-medium text-foreground mb-1">État de la connexion</div>
        <div className="flex items-center">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
          <span className="text-sm text-muted-foreground">Connecté - Vonage</span>
        </div>
      </div>
    </div>
  );
};

export default SoftphoneSettings;
