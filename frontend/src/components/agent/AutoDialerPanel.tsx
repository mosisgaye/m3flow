
import React from 'react';
import { Campaign, AutoDialerStats, CurrentCall } from '@/types/agent';
import AutoDialerIntegrationNotice from './autodialer/AutoDialerIntegrationNotice';
import AutoDialerStatus from './autodialer/AutoDialerStatus';
import AutoDialerCampaignSelection from './autodialer/AutoDialerCampaignSelection';
import AutoDialerStatsComponent from './autodialer/AutoDialerStats';
import AutoDialerProgress from './autodialer/AutoDialerProgress';
import AutoDialerScript from './autodialer/AutoDialerScript';
import AutoDialerLiveCall from './autodialer/AutoDialerLiveCall';
import AutoDialerActions from './autodialer/AutoDialerActions';

interface AutoDialerPanelProps {
  isAutoDialerActive: boolean;
  currentCampaign: string | null;
  setCurrentCampaign: (campaign: string) => void;
  autoDialerStats: AutoDialerStats;
  campaigns: Campaign[];
  currentCall: CurrentCall | null;
  callDuration: number;
  handleStartAutoDialer: () => void;
  handleStopAutoDialer: () => void;
  formatDuration: (seconds: number) => string;
}

const AutoDialerPanel: React.FC<AutoDialerPanelProps> = ({
  isAutoDialerActive,
  currentCampaign,
  setCurrentCampaign,
  autoDialerStats,
  campaigns,
  currentCall,
  callDuration,
  handleStartAutoDialer,
  handleStopAutoDialer,
  formatDuration
}) => {
  return (
    <div className="p-4 space-y-6">
      <AutoDialerIntegrationNotice />

      <AutoDialerStatus
        isAutoDialerActive={isAutoDialerActive}
        currentCampaign={currentCampaign}
        handleStartAutoDialer={handleStartAutoDialer}
        handleStopAutoDialer={handleStopAutoDialer}
      />

      <AutoDialerCampaignSelection
        currentCampaign={currentCampaign}
        campaigns={campaigns}
        setCurrentCampaign={setCurrentCampaign}
      />

      <AutoDialerStatsComponent autoDialerStats={autoDialerStats} />

      <AutoDialerProgress
        currentCampaign={currentCampaign}
        autoDialerStats={autoDialerStats}
      />

      <AutoDialerScript
        currentCampaign={currentCampaign}
        campaigns={campaigns}
      />

      <AutoDialerLiveCall
        currentCall={currentCall}
        isAutoDialerActive={isAutoDialerActive}
        callDuration={callDuration}
        formatDuration={formatDuration}
      />

      <AutoDialerActions isAutoDialerActive={isAutoDialerActive} />
    </div>
  );
};

export default AutoDialerPanel;
