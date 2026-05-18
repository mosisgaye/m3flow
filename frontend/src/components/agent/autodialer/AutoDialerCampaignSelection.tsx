
import React from 'react';
import { Campaign } from '@/types/agent';

interface AutoDialerCampaignSelectionProps {
  currentCampaign: string | null;
  campaigns: Campaign[];
  setCurrentCampaign: (campaign: string) => void;
}

const AutoDialerCampaignSelection: React.FC<AutoDialerCampaignSelectionProps> = ({
  currentCampaign,
  campaigns,
  setCurrentCampaign
}) => {
  return (
    <div>
      <h4 className="font-medium mb-2">Sélectionner Campagne</h4>
      <select 
        value={currentCampaign || ''}
        onChange={(e) => setCurrentCampaign(e.target.value)}
        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-sm"
      >
        <option value="">Choisir une campagne...</option>
        {campaigns.map(campaign => (
          <option key={campaign.id} value={campaign.name}>
            {campaign.name} ({campaign.remaining} contacts)
          </option>
        ))}
      </select>
    </div>
  );
};

export default AutoDialerCampaignSelection;
