
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { 
  Search, Building2, Plus, MoreVertical, 
  Loader2, Eye, EyeOff, Copy 
} from 'lucide-react';
import { useOrganizations } from '@/hooks/useOrganizations';

const OrganizationsManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({});
  
  const { 
    organizations, 
    isLoading, 
    isCreating, 
    isUpdating, 
    isDeleting 
  } = useOrganizations();

  const filteredOrganizations = organizations.filter(org => 
    org.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleApiKeyVisibility = (orgId: string) => {
    setShowApiKeys(prev => ({
      ...prev,
      [orgId]: !prev[orgId]
    }));
  };

  const copyApiKey = async (apiKey: string) => {
    try {
      await navigator.clipboard.writeText(apiKey);
      // Toast notification would be shown here
    } catch (error) {
      console.error('Failed to copy API key:', error);
    }
  };

  const formatApiKey = (apiKey: string, orgId: string) => {
    if (showApiKeys[orgId]) {
      return apiKey;
    }
    return '••••••••••••••••' + apiKey.slice(-4);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-white">Chargement des organisations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Gestion des Organisations</h2>
          <p className="text-gray-400">Gérez les organisations et leurs clés API</p>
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
          Ajouter Organisation
        </Button>
      </div>

      {/* Search */}
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Rechercher une organisation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-700 border-gray-600 text-white"
            />
          </div>
        </CardContent>
      </Card>

      {/* Organizations Table */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">
            Organisations ({filteredOrganizations.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-300">Organisation</TableHead>
                  <TableHead className="text-gray-300">Clé API</TableHead>
                  <TableHead className="text-gray-300">Créée le</TableHead>
                  <TableHead className="text-gray-300">Mise à jour</TableHead>
                  <TableHead className="text-gray-300">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrganizations.map((org) => (
                  <TableRow key={org.id} className="border-gray-700 hover:bg-gray-700/50">
                    <TableCell className="py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-medium text-white">{org.name}</div>
                          <div className="text-sm text-gray-400">ID: {org.id}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <code className="text-sm bg-gray-700 px-2 py-1 rounded text-gray-300 font-mono">
                          {formatApiKey(org.apiKey, org.id)}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleApiKeyVisibility(org.id)}
                          className="h-8 w-8 p-0"
                        >
                          {showApiKeys[org.id] ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyApiKey(org.apiKey)}
                          className="h-8 w-8 p-0"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-white">
                        {new Date(org.createdAt).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(org.createdAt).toLocaleTimeString('fr-FR')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-white">
                        {new Date(org.updatedAt).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="text-xs text-gray-400">
                        {new Date(org.updatedAt).toLocaleTimeString('fr-FR')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isUpdating || isDeleting}
                          className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                          Modifier
                        </Button>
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
          
          {filteredOrganizations.length === 0 && !isLoading && (
            <div className="p-8 text-center text-gray-400">
              <Building2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucune organisation trouvée</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default OrganizationsManagement;
