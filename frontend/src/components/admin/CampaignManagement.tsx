
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Search, PhoneCall, Plus, Play, Pause, 
  Loader2, MoreVertical, Users, Target 
} from 'lucide-react';
import { useCampaigns } from '@/hooks/useCampaigns';
import { Campaign } from '@/services/campaignService';

const CampaignManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const { 
    campaigns, 
    isLoading, 
    isCreating, 
    isUpdating, 
    startCampaign,
    pauseCampaign
  } = useCampaigns();

  const filteredCampaigns = campaigns.filter(campaign => 
    campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    campaign.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: Campaign['status']) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'completed': return 'bg-blue-500';
      case 'draft': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: Campaign['status']) => {
    switch (status) {
      case 'active': return 'Active';
      case 'paused': return 'En pause';
      case 'completed': return 'Terminée';
      case 'draft': return 'Brouillon';
      default: return status;
    }
  };

  const handleStartCampaign = async (campaignId: string) => {
    try {
      await startCampaign(campaignId);
    } catch (error) {
      console.error('Failed to start campaign:', error);
    }
  };

  const handlePauseCampaign = async (campaignId: string) => {
    try {
      await pauseCampaign(campaignId);
    } catch (error) {
      console.error('Failed to pause campaign:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-white">Chargement des campagnes...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Gestion des Campagnes</h2>
          <p className="text-gray-400">Gérez vos campagnes d'appels et leur performance</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700"
          disabled={isCreating}
        >
          {isCreating ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Plus className="w-4 h-4 mr-2" />
          )}
          Nouvelle Campagne
        </Button>
      </div>

      {/* Search */}
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Rechercher une campagne..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-700 border-gray-600 text-white"
            />
          </div>
        </CardContent>
      </Card>

      {/* Campaigns Table */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">
            Campagnes ({filteredCampaigns.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-300">Campagne</TableHead>
                  <TableHead className="text-gray-300">Type</TableHead>
                  <TableHead className="text-gray-300">Statut</TableHead>
                  <TableHead className="text-gray-300">Contacts</TableHead>
                  <TableHead className="text-gray-300">Progression</TableHead>
                  <TableHead className="text-gray-300">Dates</TableHead>
                  <TableHead className="text-gray-300">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCampaigns.map((campaign) => (
                  <TableRow key={campaign.id} className="border-gray-700 hover:bg-gray-700/50">
                    <TableCell className="py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                          <PhoneCall className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-medium text-white">{campaign.name}</div>
                          <div className="text-sm text-gray-400">{campaign.description}</div>
                          <div className="text-xs text-gray-500">ID: {campaign.id}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {campaign.type === 'outbound' ? 'Sortant' : 
                         campaign.type === 'inbound' ? 'Entrant' : 'Mixte'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(campaign.status)}`} />
                        <span className="text-white text-sm">{getStatusLabel(campaign.status)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-white">{campaign.contactedContacts}</span>
                        <span className="text-gray-400">/ {campaign.targetContacts}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ 
                            width: `${campaign.targetContacts > 0 ? 
                              (campaign.contactedContacts / campaign.targetContacts) * 100 : 0}%` 
                          }}
                        />
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {campaign.targetContacts > 0 ? 
                          Math.round((campaign.contactedContacts / campaign.targetContacts) * 100) : 0}%
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-white text-sm">
                        {new Date(campaign.startDate).toLocaleDateString('fr-FR')}
                      </div>
                      {campaign.endDate && (
                        <div className="text-xs text-gray-400">
                          Fin: {new Date(campaign.endDate).toLocaleDateString('fr-FR')}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {campaign.status === 'active' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePauseCampaign(campaign.id)}
                            disabled={isUpdating}
                            className="border-orange-600 text-orange-300 hover:bg-orange-700"
                          >
                            <Pause className="w-4 h-4" />
                          </Button>
                        ) : campaign.status === 'paused' || campaign.status === 'draft' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStartCampaign(campaign.id)}
                            disabled={isUpdating}
                            className="border-green-600 text-green-300 hover:bg-green-700"
                          >
                            <Play className="w-4 h-4" />
                          </Button>
                        ) : null}
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredCampaigns.length === 0 && !isLoading && (
            <div className="p-8 text-center text-gray-400">
              <PhoneCall className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucune campagne trouvée</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CampaignManagement;
