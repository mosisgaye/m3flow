import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, Filter, UserPlus, MoreVertical, 
  Shield, User, Users, Crown, Loader2,
  Edit, UserCog, Mail, Trash2
} from 'lucide-react';
import { useUsers } from '@/hooks/useUsers';
import { toast } from '@/hooks/use-toast';
import AddUserModal from './AddUserModal';
import ChangeRoleModal from './ChangeRoleModal';

const UsersManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  
  const { 
    users, 
    isLoading, 
    isCreating, 
    isUpdating, 
    isDeleting,
    fetchUsers,
    activateUser,
    deactivateUser,
    deleteUser
  } = useUsers();

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Crown className="w-4 h-4 text-yellow-400" />;
      case 'supervisor': return <Shield className="w-4 h-4 text-blue-400" />;
      case 'agent': return <User className="w-4 h-4 text-green-400" />;
      default: return <User className="w-4 h-4 text-gray-400" />;
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'supervisor': return 'Superviseur';
      case 'agent': return 'Agent';
      default: return role;
    }
  };

  const getStatusBadge = (isActive: boolean = true) => {
    if (isActive) {
      return (
        <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
          Actif
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gray-500/10 text-gray-400 border-gray-500/20">
          Inactif
        </Badge>
      );
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      (user.firstName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (user.lastName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const userIsActive = user.isActive !== false; // Default to active if not specified
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && userIsActive) ||
                         (statusFilter === 'inactive' && !userIsActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleToggleUserStatus = async (userId: string, currentStatus: boolean = true) => {
    try {
      if (currentStatus) {
        await deactivateUser(userId);
      } else {
        await activateUser(userId);
      }
    } catch (error) {
      console.error('Failed to toggle user status:', error);
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${userName} ?`)) {
      try {
        await deleteUser(userId);
        toast({
          title: "Utilisateur supprimé",
          description: `${userName} a été supprimé avec succès`,
        });
      } catch (error) {
        toast({
          title: "Erreur",
          description: "Impossible de supprimer l'utilisateur",
          variant: "destructive"
        });
      }
    }
  };

  const handleOpenRoleModal = (user: any) => {
    setSelectedUser(user);
    setIsRoleModalOpen(true);
  };

  const handleUserCreated = () => {
    fetchUsers(); // Rafraîchir la liste
  };

  const handleRoleChanged = () => {
    fetchUsers(); // Rafraîchir la liste
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-white">Chargement des utilisateurs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Gestion des Utilisateurs</h2>
          <p className="text-gray-400">Gérez les comptes utilisateurs et leurs permissions</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => setIsAddModalOpen(true)}
          disabled={isCreating}
        >
          {isCreating ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <UserPlus className="w-4 h-4 mr-2" />
          )}
          Ajouter Utilisateur
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Rechercher par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-700 border-gray-600 text-white"
              />
            </div>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-gray-700 border-gray-600">
                <SelectValue placeholder="Filtrer par rôle" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les rôles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="supervisor">Superviseur</SelectItem>
                <SelectItem value="agent">Agent</SelectItem>
                <SelectItem value="user">Utilisateur</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-gray-700 border-gray-600">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actif</SelectItem>
                <SelectItem value="inactive">Inactif</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <span>Utilisateurs ({filteredUsers.length})</span>
            <Button variant="outline" size="sm" className="border-gray-600">
              <Filter className="w-4 h-4 mr-2" />
              Plus de filtres
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-300">Utilisateur</TableHead>
                  <TableHead className="text-gray-300">Organisation</TableHead>
                  <TableHead className="text-gray-300">Rôle</TableHead>
                  <TableHead className="text-gray-300">Statut</TableHead>
                  <TableHead className="text-gray-300">Créé le</TableHead>
                  <TableHead className="text-gray-300">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => {
                  const firstName = user.firstName || user.profile?.firstName || '';
                  const lastName = user.lastName || user.profile?.lastName || '';
                  const initials = `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase() || 'U';
                  
                  return (
                    <TableRow key={user.id} className="border-gray-700 hover:bg-gray-700/50">
                      <TableCell className="py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {initials}
                          </div>
                          <div>
                            <div className="font-medium text-white">
                              {firstName} {lastName}
                            </div>
                            <div className="text-sm text-gray-400">{user.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-gray-300 truncate max-w-[200px]">
                          {user.organizationId?.slice(0, 8)}...
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {getRoleIcon(user.role)}
                          <span className="text-white">{getRoleDisplayName(user.role)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(user.isActive !== false)}
                      </TableCell>
                      <TableCell>
                        <div className="text-white">
                          {new Date(user.createdAt || Date.now()).toLocaleDateString('fr-FR')}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(user.createdAt || Date.now()).toLocaleTimeString('fr-FR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleUserStatus(user.id, user.isActive !== false)}
                            disabled={isUpdating || isDeleting}
                            className={user.isActive !== false ? 
                              "border-red-500/20 text-red-400 hover:bg-red-500/10" : 
                              "border-green-500/20 text-green-400 hover:bg-green-500/10"
                            }
                          >
                            {isUpdating ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              user.isActive !== false ? 'Désactiver' : 'Activer'
                            )}
                          </Button>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700">
                              <DropdownMenuLabel className="text-gray-300">Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-gray-700" />
                              
                              <DropdownMenuItem 
                                onClick={() => handleOpenRoleModal(user)}
                                className="text-gray-300 hover:text-white hover:bg-gray-700"
                              >
                                <UserCog className="mr-2 h-4 w-4" />
                                Modifier le rôle
                              </DropdownMenuItem>
                              
                              <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-700">
                                <Edit className="mr-2 h-4 w-4" />
                                Modifier le profil
                              </DropdownMenuItem>
                              
                              <DropdownMenuItem className="text-gray-300 hover:text-white hover:bg-gray-700">
                                <Mail className="mr-2 h-4 w-4" />
                                Envoyer un email
                              </DropdownMenuItem>
                              
                              <DropdownMenuSeparator className="bg-gray-700" />
                              
                              <DropdownMenuItem 
                                onClick={() => handleDeleteUser(user.id, `${firstName} ${lastName}`)}
                                className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          
          {filteredUsers.length === 0 && !isLoading && (
            <div className="p-8 text-center text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucun utilisateur trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onUserCreated={handleUserCreated}
      />
      
      <ChangeRoleModal
        isOpen={isRoleModalOpen}
        onClose={() => {
          setIsRoleModalOpen(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
        onRoleChanged={handleRoleChanged}
      />
    </div>
  );
};

export default UsersManagement;