
import React from 'react';
import { Phone } from 'lucide-react';

const AutoDialerIntegrationNotice: React.FC = () => {
  return (
    <div className="p-3 rounded-lg bg-blue-900/20 border border-blue-600">
      <div className="flex items-center space-x-2 mb-2">
        <Phone className="w-4 h-4 text-blue-400" />
        <span className="text-sm font-medium text-blue-300">Intégration Softphone</span>
      </div>
      <p className="text-xs text-blue-200">
        L'auto-dialer est maintenant intégré avec le softphone. Les appels se lancent automatiquement via le widget.
      </p>
    </div>
  );
};

export default AutoDialerIntegrationNotice;
