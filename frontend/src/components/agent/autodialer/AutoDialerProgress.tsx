
import React from 'react';
import { AutoDialerStats } from '@/types/agent';

interface AutoDialerProgressProps {
  currentCampaign: string | null;
  autoDialerStats: AutoDialerStats;
}

const AutoDialerProgress: React.FC<AutoDialerProgressProps> = ({
  currentCampaign,
  autoDialerStats
}) => {
  if (!currentCampaign) return null;

  const progressPercentage = ((autoDialerStats.callsToday) / (autoDialerStats.callsToday + autoDialerStats.remaining)) * 100;

  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span>Progression Campagne</span>
        <span>{autoDialerStats.remaining} restants</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
        <div 
          className="bg-blue-500 h-3 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
      <div className="text-xs text-gray-400">
        {Math.round(progressPercentage)}% complété
      </div>
    </div>
  );
};

export default AutoDialerProgress;
