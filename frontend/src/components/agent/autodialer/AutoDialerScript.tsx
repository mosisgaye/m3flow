
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Campaign } from '@/types/agent';

interface AutoDialerScriptProps {
  currentCampaign: string | null;
  campaigns: Campaign[];
}

const AutoDialerScript: React.FC<AutoDialerScriptProps> = ({
  currentCampaign,
  campaigns
}) => {
  if (!currentCampaign) return null;

  const campaign = campaigns.find(c => c.name === currentCampaign);
  if (!campaign) return null;

  return (
    <div>
      <h4 className="font-medium mb-2">Script d'Appel</h4>
      <Card className="bg-gray-700">
        <CardContent className="p-3 text-sm">
          <div className="mb-2">
            <Badge className="bg-yellow-600/20 text-yellow-400 text-xs mb-2">
              🎯 {campaign.objective}
            </Badge>
          </div>
          <p className="text-gray-300 mb-3">
            {campaign.script}
          </p>
          <div className="space-y-1">
            <p className="text-xs font-medium text-gray-400">Points clés:</p>
            {campaign.keyPoints.map((point, index) => (
              <p key={index} className="text-xs text-gray-400">• {point}</p>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AutoDialerScript;
