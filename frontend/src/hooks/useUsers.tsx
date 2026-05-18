
import { useState, useEffect } from 'react';
import { userService, BackendUser } from '@/services/userService';
import { toast } from '@/hooks/use-toast';

export const useUsers = () => {
  const [users, setUsers] = useState<BackendUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchUsers = async () => {
    console.log('👥 Fetching users...');
    setIsLoading(true);
    
    try {
      const fetchedUsers = await userService.getUsers();
      setUsers(fetchedUsers);
      console.log('✅ Users fetched successfully:', fetchedUsers.length);
    } catch (error) {
      console.error('❌ Failed to fetch users:', error);
      
      let errorMessage = 'Erreur lors du chargement des utilisateurs';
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

  const createUser = async (userData: Omit<BackendUser, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsCreating(true);
    console.log('➕ Creating user...');
    
    try {
      const newUser = await userService.createUser(userData);
      setUsers(prev => [...prev, newUser]);
      
      toast({
        title: "Utilisateur créé",
        description: `${newUser.firstName} ${newUser.lastName} a été créé avec succès.`,
      });
      
      console.log('✅ User created successfully:', newUser.id);
      return newUser;
    } catch (error) {
      console.error('❌ Failed to create user:', error);
      
      let errorMessage = 'Erreur lors de la création de l\'utilisateur';
      if (error instanceof Error) {
        if (error.message.includes('User already exists')) {
          errorMessage = 'Un utilisateur avec cette adresse email existe déjà';
        } else if (error.message.includes('Invalid email')) {
          errorMessage = 'Adresse email invalide';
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

  const updateUser = async (id: string, userData: Partial<BackendUser>) => {
    setIsUpdating(true);
    console.log(`✏️ Updating user ${id}...`);
    
    try {
      const updatedUser = await userService.updateUser(id, userData);
      setUsers(prev => prev.map(user => user.id === id ? updatedUser : user));
      
      toast({
        title: "Utilisateur mis à jour",
        description: `${updatedUser.firstName} ${updatedUser.lastName} a été mis à jour avec succès.`,
      });
      
      console.log('✅ User updated successfully:', id);
      return updatedUser;
    } catch (error) {
      console.error('❌ Failed to update user:', error);
      
      toast({
        title: "Erreur de mise à jour",
        description: "Erreur lors de la mise à jour de l'utilisateur",
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteUser = async (id: string) => {
    setIsDeleting(true);
    console.log(`🗑️ Deleting user ${id}...`);
    
    try {
      await userService.deleteUser(id);
      setUsers(prev => prev.filter(user => user.id !== id));
      
      toast({
        title: "Utilisateur supprimé",
        description: "L'utilisateur a été supprimé avec succès.",
      });
      
      console.log('✅ User deleted successfully:', id);
    } catch (error) {
      console.error('❌ Failed to delete user:', error);
      
      toast({
        title: "Erreur de suppression",
        description: "Erreur lors de la suppression de l'utilisateur",
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsDeleting(false);
    }
  };

  const activateUser = async (id: string) => {
    console.log(`✅ Activating user ${id}...`);
    
    try {
      const updatedUser = await userService.activateUser(id);
      setUsers(prev => prev.map(user => user.id === id ? updatedUser : user));
      
      toast({
        title: "Utilisateur activé",
        description: `${updatedUser.firstName} ${updatedUser.lastName} a été activé.`,
      });
      
      console.log('✅ User activated successfully:', id);
      return updatedUser;
    } catch (error) {
      console.error('❌ Failed to activate user:', error);
      
      toast({
        title: "Erreur d'activation",
        description: "Erreur lors de l'activation de l'utilisateur",
        variant: "destructive",
      });
      
      throw error;
    }
  };

  const deactivateUser = async (id: string) => {
    console.log(`❌ Deactivating user ${id}...`);
    
    try {
      const updatedUser = await userService.deactivateUser(id);
      setUsers(prev => prev.map(user => user.id === id ? updatedUser : user));
      
      toast({
        title: "Utilisateur désactivé",
        description: `${updatedUser.firstName} ${updatedUser.lastName} a été désactivé.`,
      });
      
      console.log('✅ User deactivated successfully:', id);
      return updatedUser;
    } catch (error) {
      console.error('❌ Failed to deactivate user:', error);
      
      toast({
        title: "Erreur de désactivation",
        description: "Erreur lors de la désactivation de l'utilisateur",
        variant: "destructive",
      });
      
      throw error;
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    // Data
    users,
    
    // Loading states
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    
    // Actions
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
    deactivateUser
  };
};
