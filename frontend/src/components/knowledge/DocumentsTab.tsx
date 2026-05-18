
import React, { useState } from 'react';
import { Search, Filter, FileText, File, AlertCircle, CheckCircle, Clock, Eye, Edit, RefreshCw, Download, Share, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { KnowledgeDocument } from '@/types/knowledge';

interface DocumentsTabProps {
  documents: KnowledgeDocument[];
}

const DocumentsTab = ({ documents }: DocumentsTabProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const getFileIcon = (extension: string) => {
    switch (extension.toLowerCase()) {
      case 'pdf': return <FileText className="w-5 h-5 text-red-400" />;
      case 'docx': case 'doc': return <File className="w-5 h-5 text-blue-400" />;
      case 'md': return <FileText className="w-5 h-5 text-green-400" />;
      default: return <File className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'processed':
        return <Badge className="bg-green-500/10 text-green-400 border-green-500/20"><CheckCircle className="w-3 h-3 mr-1" />Traité</Badge>;
      case 'processing':
        return <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20"><Clock className="w-3 h-3 mr-1" />En cours</Badge>;
      case 'error':
        return <Badge className="bg-red-500/10 text-red-400 border-red-500/20"><AlertCircle className="w-3 h-3 mr-1" />Erreur</Badge>;
      default:
        return <Badge variant="outline">Inconnu</Badge>;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      billing: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      support: 'bg-green-500/10 text-green-400 border-green-500/20',
      technical: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      legal: 'bg-red-500/10 text-red-400 border-red-500/20',
      training: 'bg-orange-500/10 text-orange-400 border-orange-500/20'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-500/10 text-gray-400 border-gray-500/20';
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Recherche et filtres */}
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Search className="w-5 h-5 mr-2" />
            Recherche Avancée
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Rechercher par titre, contenu, ou tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40 bg-gray-700 border-gray-600 text-white">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="processed">Traité</SelectItem>
                  <SelectItem value="processing">En cours</SelectItem>
                  <SelectItem value="error">Erreur</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40 bg-gray-700 border-gray-600 text-white">
                  <SelectValue placeholder="Catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes</SelectItem>
                  <SelectItem value="billing">Facturation</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                  <SelectItem value="technical">Technique</SelectItem>
                  <SelectItem value="legal">Légal</SelectItem>
                  <SelectItem value="training">Formation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Liste des documents */}
      <div className="space-y-4">
        {filteredDocuments.map((doc) => (
          <Card key={doc.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start space-x-4 flex-1 min-w-0">
                  {getFileIcon(doc.extension)}
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-white truncate">
                        {doc.name}.{doc.extension}
                      </h3>
                      {getStatusBadge(doc.status)}
                      <Badge className={getCategoryColor(doc.category)}>
                        {doc.category}
                      </Badge>
                    </div>
                    
                    <div className="text-sm text-gray-400 space-y-1">
                      <div className="flex flex-wrap gap-4">
                        <span>Taille: {doc.size}</span>
                        <span>Upload: {doc.uploadDate}</span>
                        {doc.status === 'processed' && (
                          <span>{doc.chunksGenerated} chunks générés</span>
                        )}
                      </div>
                      
                      {doc.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {doc.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      
                      {doc.status === 'processed' && (
                        <div className="flex flex-wrap gap-4 mt-2 text-xs">
                          <span>Utilisations: <span className="text-blue-400">{doc.usageCount}</span></span>
                          <span>Précision: <span className="text-green-400">{doc.accuracyScore}%</span></span>
                          {doc.lastUsed && <span>Dernière utilisation: {doc.lastUsed}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" className="text-gray-300 border-gray-600 hover:bg-gray-700">
                    <Eye className="w-4 h-4 mr-1" />
                    Voir
                  </Button>
                  <Button size="sm" variant="outline" className="text-gray-300 border-gray-600 hover:bg-gray-700">
                    <Edit className="w-4 h-4 mr-1" />
                    Éditer
                  </Button>
                  {doc.status === 'processed' && (
                    <Button size="sm" variant="outline" className="text-gray-300 border-gray-600 hover:bg-gray-700">
                      <RefreshCw className="w-4 h-4 mr-1" />
                      Reprocesser
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="text-gray-300 border-gray-600 hover:bg-gray-700">
                    <Download className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Télécharger</span>
                  </Button>
                  <Button size="sm" variant="outline" className="text-gray-300 border-gray-600 hover:bg-gray-700">
                    <Share className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Partager</span>
                  </Button>
                  <Button size="sm" variant="outline" className="text-red-400 border-red-600 hover:bg-red-700">
                    <Trash2 className="w-4 h-4 mr-1" />
                    <span className="hidden sm:inline">Supprimer</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {filteredDocuments.length === 0 && (
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-8 text-center">
            <FileText className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <p className="text-gray-400">Aucun document trouvé avec ces critères</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DocumentsTab;
