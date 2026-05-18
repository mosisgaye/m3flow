
import React from 'react';
import { BarChart3 } from 'lucide-react';
import { AutoDialerStats as AutoDialerStatsType } from '@/types/agent';

interface AutoDialerStatsProps {
  autoDialerStats: AutoDialerStatsType;
}

const AutoDialerStats: React.FC<AutoDialerStatsProps> = ({
  autoDialerStats
}) => {
  const stats = [
    { label: 'Appels passés', value: autoDialerStats.callsToday, color: 'text-blue-400' },
    { label: 'Connectés', value: autoDialerStats.connected, color: 'text-green-400' },
    { label: 'Répondeurs', value: autoDialerStats.voicemail, color: 'text-orange-400' },
    { label: 'Pas de réponse', value: autoDialerStats.noAnswer + autoDialerStats.busy, color: 'text-red-400' },
    { label: 'RDV obtenus', value: autoDialerStats.appointments, color: 'text-purple-400' },
    { label: 'Ventes', value: autoDialerStats.sales, color: 'text-emerald-400' }
  ];

  return (
    <div>
      <h4 className="font-medium mb-3 flex items-center">
        <BarChart3 className="w-4 h-4 mr-2" />
        Statistiques Aujourd'hui
      </h4>
      <div className="grid grid-cols-2 gap-3">
        {stats.map((stat, index) => (
          <div key={index} className="bg-gray-700 p-3 rounded-lg text-center">
            <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-400">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AutoDialerStats;
