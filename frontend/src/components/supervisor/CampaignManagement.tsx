
import React from 'react';
import { Phone, Plus, Filter, Play, Pause, Edit, Eye, Copy, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface Campaign {
  id: number;
  name: string;
  status: 'active' | 'paused' | 'completed';
  totalContacts: number;
  completed: number;
  connected?: number;
  interested?: number;
  satisfied?: number;
  appointments?: number;
  conversionRate: number;
  assignedAgents: string[] | string;
  schedule: string;
  type: string;
}

interface CampaignManagementProps {
  campaigns: Campaign[];
}

const CampaignManagement: React.FC<CampaignManagementProps> = ({ campaigns }) => {
  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center text-base lg:text-lg">
            <Phone className="w-4 h-4 lg:w-5 lg:h-5 mr-2 flex-shrink-0" />
            <span className="truncate">Gestion des Campagnes</span>
          </CardTitle>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              <Filter className="w-4 h-4 mr-2" />
              Filtrer
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle Campagne
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="p-4 bg-gray-700 rounded-lg">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-3 gap-3">
                <div className="flex items-center space-x-3 min-w-0">
                  <h3 className="font-medium text-lg truncate">{campaign.name}</h3>
                  <Badge 
                    variant="outline"
                    className={`whitespace-nowrap ${
                      campaign.status === 'active' ? 'text-green-400 border-green-400' :
                      campaign.status === 'paused' ? 'text-orange-400 border-orange-400' :
                      'text-gray-400 border-gray-400'
                    }`}
                  >
                    {campaign.status === 'active' ? 'EN COURS' :
                     campaign.status === 'paused' ? 'EN PAUSE' : 'TERMINÉ'}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {campaign.status === 'active' && (
                    <Button variant="outline" size="sm">
                      <Pause className="w-4 h-4 mr-1" />
                      <span className="hidden sm:inline">Pause</span>
                    </Button>
                  )}
                  {campaign.status === 'paused' && (
                    <Button variant="outline" size="sm">
                      <Play className="w-4 h-4 mr-1" />
                      <span className="hidden sm:inline">Reprendre</span>
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Config</span>
                  </Button>
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Détails</span>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-3">
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-400">
                    {campaign.completed}/{campaign.totalContacts}
                  </div>
                  <div className="text-xs text-gray-400">Progression</div>
                  <Progress 
                    value={(campaign.completed / campaign.totalContacts) * 100}
                    className="h-1 mt-1"
                  />
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-green-400">
                    {campaign.connected || 0}
                  </div>
                  <div className="text-xs text-gray-400">Connectés</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-yellow-400">
                    {campaign.interested || campaign.satisfied || 0}
                  </div>
                  <div className="text-xs text-gray-400">
                    {campaign.type === 'satisfaction' ? 'Satisfaits' : 'Intéressés'}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-400">
                    {campaign.appointments || 0}
                  </div>
                  <div className="text-xs text-gray-400">
                    {campaign.type === 'satisfaction' ? 'Score' : 'RDV'}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-orange-400">
                    {campaign.conversionRate}%
                  </div>
                  <div className="text-xs text-gray-400">Conversion</div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-300 truncate">
                    {campaign.schedule}
                  </div>
                  <div className="text-xs text-gray-400">Horaires</div>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-center justify-between text-sm gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center space-y-1 sm:space-y-0 sm:space-x-4">
                  <span className="text-gray-400">
                    Type: <span className="text-white">{campaign.type}</span>
                  </span>
                  <span className="text-gray-400">
                    Agents: <span className="text-white truncate">
                      {Array.isArray(campaign.assignedAgents) ? 
                        campaign.assignedAgents.join(', ') : 
                        campaign.assignedAgents}
                    </span>
                  </span>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" className="flex-1 sm:flex-initial">
                    <Copy className="w-3 h-3 mr-1" />
                    <span className="hidden sm:inline">Dupliquer</span>
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 sm:flex-initial">
                    <Download className="w-3 h-3 mr-1" />
                    <span className="hidden sm:inline">Export</span>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default CampaignManagement;
