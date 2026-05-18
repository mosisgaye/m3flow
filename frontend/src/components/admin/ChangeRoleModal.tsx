import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, Shield, User, Crown, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ChangeRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
  } | null;
  onRoleChanged: () => void;
}

const ChangeRoleModal: React.FC<ChangeRoleModalProps> = ({ 
  isOpen, 
  onClose, 
  user, 
  onRoleChanged 
}) => {
  const [selectedRole, setSelectedRole] = useState(user?.role || 'user');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset selected role when user changes
  React.useEffect(() => {
    if (user) {
      setSelectedRole(user.role);
    }
  }, [user]);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Crown className="w-4 h-4 text-yellow-400" />;
      case 'supervisor': return <Shield className="w-4 h-4 text-blue-400" />;
      case 'agent': return <User className="w-4 h-4 text-green-400" />;
      default: return <User className="w-4 h-4 text-gray-400" />;
    }
  };

  const getRoleDescription = (role: string) => {
    switch (role) {
      case 'admin':
        return "Accès complet à toutes les fonctionnalités de l'organisation";
      case 'supervisor':
        return "Peut superviser les agents et accéder aux tableaux de bord";
      case 'agent':
        return "Peut gérer les conversations et accéder aux outils d'agent";
      case 'user':
      default:
        return "Accès limité, utilisateur standard";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || selectedRole === user.role) {
      onClose();
      return;
    }

    setIsSubmitting(true);

    try {
      // TODO: Implémenter l'appel API pour changer le rôle
      // Pour l'instant, on simule le changement
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast({
        title: "Fonctionnalité en cours de développement",
        description: "La modification des rôles sera bientôt disponible. L'endpoint backend doit être implémenté.",
        variant: "default"
      });

      // Dans le futur, l'appel ressemblera à :
      // await userService.updateUser(user.id, { role: selectedRole });
      
      // onRoleChanged();
      onClose();
      
    } catch (error) {
      console.error('Erreur lors du changement de rôle:', error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier le rôle de l'utilisateur",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-gray-800 border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-white">Modifier le rôle</DialogTitle>
          <DialogDescription className="text-gray-400">
            Changez le rôle et les permissions de l'utilisateur
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* User Info */}
          <div className="p-4 bg-gray-700/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <div>
                <div className="font-medium text-white">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-sm text-gray-400">{user.email}</div>
              </div>
            </div>
          </div>

          {/* Current Role */}
          <div className="space-y-2">
            <Label className="text-gray-300">Rôle actuel</Label>
            <div className="flex items-center space-x-2 p-3 bg-gray-700/30 rounded-md">
              {getRoleIcon(user.role)}
              <span className="text-white capitalize">{user.role}</span>
            </div>
          </div>

          {/* New Role Selection */}
          <div className="space-y-2">
            <Label htmlFor="newRole" className="text-gray-300">
              Nouveau rôle
            </Label>
            <Select
              value={selectedRole}
              onValueChange={setSelectedRole}
              disabled={isSubmitting}
            >
              <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                <SelectValue placeholder="Sélectionner un rôle" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">
                  <div className="flex items-center space-x-2">
                    {getRoleIcon('user')}
                    <span>Utilisateur</span>
                  </div>
                </SelectItem>
                <SelectItem value="agent">
                  <div className="flex items-center space-x-2">
                    {getRoleIcon('agent')}
                    <span>Agent</span>
                  </div>
                </SelectItem>
                <SelectItem value="supervisor">
                  <div className="flex items-center space-x-2">
                    {getRoleIcon('supervisor')}
                    <span>Superviseur</span>
                  </div>
                </SelectItem>
                <SelectItem value="admin">
                  <div className="flex items-center space-x-2">
                    {getRoleIcon('admin')}
                    <span>Administrateur</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            
            {selectedRole && (
              <p className="text-xs text-gray-500 mt-2">
                {getRoleDescription(selectedRole)}
              </p>
            )}
          </div>

          {/* Warning for admin role */}
          {selectedRole === 'admin' && user.role !== 'admin' && (
            <div className="flex items-start space-x-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-md">
              <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-amber-300">
                <p className="font-medium mb-1">Attention</p>
                <p>
                  Le rôle Administrateur donne un accès complet à toutes les fonctionnalités 
                  de l'organisation. Assurez-vous que cet utilisateur est de confiance.
                </p>
              </div>
            </div>
          )}

          {/* Backend not ready notice */}
          <div className="flex items-start space-x-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-md">
            <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-blue-300">
              Note: Cette fonctionnalité nécessite l'implémentation d'un endpoint backend 
              pour la modification des rôles.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-gray-600 text-gray-300 hover:bg-gray-700"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || selectedRole === user.role}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Modification...
                </>
              ) : (
                'Modifier le rôle'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ChangeRoleModal;