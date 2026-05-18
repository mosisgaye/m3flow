
import { useState, useEffect } from 'react';
import { campaignService, Campaign, CampaignContact, CampaignStats } from '@/services/campaignService';
import { webhookService } from '@/services/webhookService';
import { toast } from '@/hooks/use-toast';

export const useCampaigns = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCampaigns = async () => {
    console.log('📊 Fetching campaigns...');
    setIsLoading(true);
    
    try {
      const fetchedCampaigns = await campaignService.getCampaigns();
      setCampaigns(fetchedCampaigns);
      console.log('✅ Campaigns fetched successfully:', fetchedCampaigns.length);
    } catch (error) {
      console.error('❌ Failed to fetch campaigns:', error);
      
      let errorMessage = 'Erreur lors du chargement des campagnes';
      if (error instanceof Error) {
        if (error.message.includes('Failed to fetch')) {
          errorMessage = 'Connexion au serveur impossible';
        } else if (error.message.includes('Unauthorized')) {
          errorMessage = 'Accès non autorisé';
        }
      }
      
      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createCampaign = async (data: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsCreating(true);
    console.log('➕ Creating campaign...');
    
    try {
      const newCampaign = await campaignService.createCampaign(data);
      setCampaigns(prev => [...prev, newCampaign]);
      
      toast({
        title: "Campagne créée",
        description: `${newCampaign.name} a été créée avec succès.`,
      });
      
      console.log('✅ Campaign created successfully:', newCampaign.id);
      return newCampaign;
    } catch (error) {
      console.error('❌ Failed to create campaign:', error);
      
      toast({
        title: "Erreur de création",
        description: "Erreur lors de la création de la campagne",
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsCreating(false);
    }
  };

  const updateCampaign = async (id: string, data: Partial<Campaign>) => {
    setIsUpdating(true);
    console.log(`✏️ Updating campaign ${id}...`);
    
    try {
      const updatedCampaign = await campaignService.updateCampaign(id, data);
      setCampaigns(prev => prev.map(campaign => campaign.id === id ? updatedCampaign : campaign));
      
      toast({
        title: "Campagne mise à jour",
        description: `${updatedCampaign.name} a été mise à jour avec succès.`,
      });
      
      console.log('✅ Campaign updated successfully:', id);
      return updatedCampaign;
    } catch (error) {
      console.error('❌ Failed to update campaign:', error);
      
      toast({
        title: "Erreur de mise à jour",
        description: "Erreur lors de la mise à jour de la campagne",
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteCampaign = async (id: string) => {
    setIsDeleting(true);
    console.log(`🗑️ Deleting campaign ${id}...`);
    
    try {
      await campaignService.deleteCampaign(id);
      setCampaigns(prev => prev.filter(campaign => campaign.id !== id));
      
      toast({
        title: "Campagne supprimée",
        description: "La campagne a été supprimée avec succès.",
      });
      
      console.log('✅ Campaign deleted successfully:', id);
    } catch (error) {
      console.error('❌ Failed to delete campaign:', error);
      
      toast({
        title: "Erreur de suppression",
        description: "Erreur lors de la suppression de la campagne",
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsDeleting(false);
    }
  };

  const startCampaign = async (id: string) => {
    try {
      const updatedCampaign = await campaignService.startCampaign(id);
      setCampaigns(prev => prev.map(campaign => campaign.id === id ? updatedCampaign : campaign));
      
      toast({
        title: "Campagne démarrée",
        description: `${updatedCampaign.name} a été démarrée avec succès.`,
      });
      
      return updatedCampaign;
    } catch (error) {
      console.error('❌ Failed to start campaign:', error);
      
      toast({
        title: "Erreur de démarrage",
        description: "Erreur lors du démarrage de la campagne",
        variant: "destructive",
      });
      
      throw error;
    }
  };

  const pauseCampaign = async (id: string) => {
    try {
      const updatedCampaign = await campaignService.pauseCampaign(id);
      setCampaigns(prev => prev.map(campaign => campaign.id === id ? updatedCampaign : campaign));
      
      toast({
        title: "Campagne mise en pause",
        description: `${updatedCampaign.name} a été mise en pause.`,
      });
      
      return updatedCampaign;
    } catch (error) {
      console.error('❌ Failed to pause campaign:', error);
      
      toast({
        title: "Erreur de pause",
        description: "Erreur lors de la mise en pause de la campagne",
        variant: "destructive",
      });
      
      throw error;
    }
  };

  // Setup webhook listeners for campaign events
  useEffect(() => {
    const handleCampaignStarted = (event: any) => {
      console.log('📊 Campaign started event received:', event.data);
      fetchCampaigns(); // Refresh campaigns list
    };

    const handleCampaignCompleted = (event: any) => {
      console.log('📊 Campaign completed event received:', event.data);
      fetchCampaigns(); // Refresh campaigns list
    };

    webhookService.addEventListener('campaign.started', handleCampaignStarted);
    webhookService.addEventListener('campaign.completed', handleCampaignCompleted);

    return () => {
      webhookService.removeEventListener('campaign.started', handleCampaignStarted);
      webhookService.removeEventListener('campaign.completed', handleCampaignCompleted);
    };
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  return {
    // Data
    campaigns,
    
    // Loading states
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    
    // Actions
    fetchCampaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    startCampaign,
    pauseCampaign
  };
};
