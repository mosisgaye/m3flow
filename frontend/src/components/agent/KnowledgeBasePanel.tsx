
import React from 'react';
import { Search, Eye, Send, Copy, Star, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { KnowledgeBase } from '@/types/agent';

interface KnowledgeBasePanelProps {
  kbSearchTerm: string;
  setKbSearchTerm: (term: string) => void;
  selectedKbCategory: string;
  setSelectedKbCategory: (category: string) => void;
  knowledgeBase: KnowledgeBase[];
}

const KnowledgeBasePanel: React.FC<KnowledgeBasePanelProps> = ({
  kbSearchTerm,
  setKbSearchTerm,
  selectedKbCategory,
  setSelectedKbCategory,
  knowledgeBase
}) => {
  const filteredKnowledgeBase = knowledgeBase.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(kbSearchTerm.toLowerCase()) ||
                         article.content.toLowerCase().includes(kbSearchTerm.toLowerCase()) ||
                         article.tags.some(tag => tag.toLowerCase().includes(kbSearchTerm.toLowerCase()));
    
    const matchesCategory = selectedKbCategory === 'all' || 
                           article.category.toLowerCase() === selectedKbCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-4 space-y-4">
      {/* KB Search */}
      <div>
        <h3 className="font-medium mb-3 flex items-center">
          <Search className="w-4 h-4 mr-2" />
          Rechercher Knowledge Base
        </h3>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Rechercher articles, FAQ..."
            value={kbSearchTerm}
            onChange={(e) => setKbSearchTerm(e.target.value)}
            className="bg-gray-700 border-gray-600 text-white pl-10 text-sm"
          />
        </div>
      </div>

      {/* KB Categories */}
      <div>
        <h4 className="font-medium mb-2 text-sm">Catégories</h4>
        <div className="space-y-1">
          {[
            { id: 'all', name: 'Tout', count: 45, color: 'bg-gray-500' },
            { id: 'facturation', name: 'Facturation', count: 12, color: 'bg-blue-500' },
            { id: 'support', name: 'Support', count: 15, color: 'bg-green-500' },
            { id: 'technique', name: 'Technique', count: 10, color: 'bg-purple-500' },
            { id: 'legal', name: 'Légal', count: 5, color: 'bg-red-500' },
            { id: 'formation', name: 'Formation', count: 3, color: 'bg-yellow-500' }
          ].map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedKbCategory(category.id)}
              className={`w-full flex items-center justify-between p-2 rounded text-sm transition-colors ${
                selectedKbCategory === category.id
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-gray-700 text-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded ${category.color}`}></div>
                <span>{category.name}</span>
              </div>
              <span className="text-xs">{category.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Search Results */}
      <div>
        <h4 className="font-medium mb-2 text-sm flex items-center justify-between">
          <span>Résultats ({filteredKnowledgeBase.length})</span>
          {kbSearchTerm && (
            <Button
              onClick={() => setKbSearchTerm('')}
              size="sm"
              variant="ghost"
              className="h-6 px-2"
            >
              <X className="w-3 h-3" />
            </Button>
          )}
        </h4>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredKnowledgeBase.map((article) => (
            <Card key={article.id} className="bg-gray-700 hover:bg-gray-600 cursor-pointer transition-colors">
              <CardContent className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <h5 className="text-sm font-medium line-clamp-2 flex-1">
                    {article.title}
                  </h5>
                  <div className="flex items-center space-x-1 ml-2">
                    <Badge className="bg-green-600/20 text-green-400 text-xs">
                      {article.relevance}%
                    </Badge>
                    {article.isFavorite && (
                      <Star className="w-3 h-3 text-yellow-400 fill-current" />
                    )}
                  </div>
                </div>
                
                <p className="text-xs text-gray-400 mb-2 line-clamp-2">
                  {article.content}
                </p>
                
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline" className="text-xs">{article.category}</Badge>
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <Eye className="w-3 h-3" />
                    <span>{article.views}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-2">
                  {article.tags.slice(0, 3).map((tag, index) => (
                    <Badge key={index} className="text-xs bg-gray-600 text-gray-300" variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    Mis à jour {article.lastUpdated}
                  </span>
                  <div className="flex space-x-1">
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-xs">
                      <Eye className="w-3 h-3 mr-1" />
                      Voir
                    </Button>
                    {article.canShare && (
                      <Button size="sm" variant="ghost" className="h-6 px-2 text-xs">
                        <Send className="w-3 h-3 mr-1" />
                        Partager
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-xs">
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {filteredKnowledgeBase.length === 0 && (
            <div className="text-center py-8">
              <Search className="w-8 h-8 text-gray-500 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Aucun article trouvé</p>
              <p className="text-xs text-gray-500 mt-1">
                Essayez des mots-clés différents ou changez de catégorie
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Access */}
      <div className="pt-4 border-t border-gray-700">
        <h4 className="font-medium mb-2 text-sm">Accès Rapide</h4>
        <div className="space-y-1">
          {[
            { icon: '📋', label: 'FAQ les plus consultées', badge: 'Top 10' },
            { icon: '🔥', label: 'Articles tendances', badge: 'Cette semaine' },
            { icon: '⭐', label: 'Mes favoris', badge: '12 articles' },
            { icon: '📝', label: 'Scripts d\'appel', badge: 'Par situation' },
            { icon: '🆕', label: 'Nouveaux articles', badge: '3 non lus' }
          ].map((item, index) => (
            <button key={index} className="w-full text-left p-2 hover:bg-gray-700 rounded text-sm text-gray-300 transition-colors flex items-center justify-between">
              <span>{item.icon} {item.label}</span>
              <Badge variant="outline" className="text-xs">{item.badge}</Badge>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBasePanel;
