
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Filter, SortDesc } from 'lucide-react';

const KnowledgeQuickFilters = () => {
  const quickFilters = [
    { id: 'all', label: 'Tout', count: 247 },
    { id: 'faq', label: 'FAQ', count: 89 },
    { id: 'popular', label: 'Populaires', count: 45 },
    { id: 'favorites', label: 'Favoris', count: 12 },
    { id: 'new', label: 'Nouveaux', count: 8 },
  ];

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-[#888888]" />
        <span className="text-sm text-[#888888]">Filtres rapides:</span>
        <div className="flex gap-2">
          {quickFilters.map((filter) => (
            <Button
              key={filter.id}
              variant={filter.id === 'all' ? 'default' : 'outline'}
              size="sm"
              className={`h-8 transition-all duration-200 ${
                filter.id === 'all' 
                  ? 'bg-[#00d084] text-black hover:bg-[#00b572]' 
                  : 'border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-white hover:border-[#00d084]'
              }`}
            >
              {filter.label}
              <Badge 
                variant="secondary" 
                className="ml-2 text-xs bg-[#333333] text-[#a0a0a0] border-none"
              >
                {filter.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      <Button 
        variant="ghost" 
        size="sm"
        className="text-[#a0a0a0] hover:bg-[#202020] hover:text-white transition-all duration-200"
      >
        <SortDesc className="w-4 h-4 mr-2" />
        Trier par popularité
      </Button>
    </div>
  );
};

export default KnowledgeQuickFilters;
