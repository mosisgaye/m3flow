
import { useState, useEffect } from 'react';
import { organizationService, BackendOrganization } from '@/services/organizationService';
import { toast } from '@/hooks/use-toast';

export const useOrganizations = () => {
  const [organizations, setOrganizations] = useState<BackendOrganization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchOrganizations = async () => {
    console.log('🏢 Fetching organizations...');
    setIsLoading(true);
    
    try {
      const fetchedOrganizations = await organizationService.getOrganizations();
      setOrganizations(fetchedOrganizations);
      console.log('✅ Organizations fetched successfully:', fetchedOrganizations.length);
    } catch (error) {
      console.error('❌ Failed to fetch organizations:', error);
      
      let errorMessage = 'Erreur lors du chargement des organisations';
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

  const createOrganization = async (data: Omit<BackendOrganization, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsCreating(true);
    console.log('➕ Creating organization...');
    
    try {
      const newOrganization = await organizationService.createOrganization(data);
      setOrganizations(prev => [...prev, newOrganization]);
      
      toast({
        title: "Organisation créée",
        description: `${newOrganization.name} a été créée avec succès.`,
      });
      
      console.log('✅ Organization created successfully:', newOrganization.id);
      return newOrganization;
    } catch (error) {
      console.error('❌ Failed to create organization:', error);
      
      let errorMessage = 'Erreur lors de la création de l\'organisation';
      if (error instanceof Error) {
        if (error.message.includes('Organization already exists')) {
          errorMessage = 'Une organisation avec ce nom existe déjà';
        }
      }
      
      toast({
        title: "Erreur de création",
        description: errorMessage,
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsCreating(false);
    }
  };

  const updateOrganization = async (id: string, data: Partial<BackendOrganization>) => {
    setIsUpdating(true);
    console.log(`✏️ Updating organization ${id}...`);
    
    try {
      const updatedOrganization = await organizationService.updateOrganization(id, data);
      setOrganizations(prev => prev.map(org => org.id === id ? updatedOrganization : org));
      
      toast({
        title: "Organisation mise à jour",
        description: `${updatedOrganization.name} a été mise à jour avec succès.`,
      });
      
      console.log('✅ Organization updated successfully:', id);
      return updatedOrganization;
    } catch (error) {
      console.error('❌ Failed to update organization:', error);
      
      toast({
        title: "Erreur de mise à jour",
        description: "Erreur lors de la mise à jour de l'organisation",
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteOrganization = async (id: string) => {
    setIsDeleting(true);
    console.log(`🗑️ Deleting organization ${id}...`);
    
    try {
      await organizationService.deleteOrganization(id);
      setOrganizations(prev => prev.filter(org => org.id !== id));
      
      toast({
        title: "Organisation supprimée",
        description: "L'organisation a été supprimée avec succès.",
      });
      
      console.log('✅ Organization deleted successfully:', id);
    } catch (error) {
      console.error('❌ Failed to delete organization:', error);
      
      toast({
        title: "Erreur de suppression",
        description: "Erreur lors de la suppression de l'organisation",
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  return {
    // Data
    organizations,
    
    // Loading states
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    
    // Actions
    fetchOrganizations,
    createOrganization,
    updateOrganization,
    deleteOrganization
  };
};
