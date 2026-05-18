
import React, { useState } from 'react';
import { Search, Command } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface PremiumSearchBarProps {
  onSearch: (query: string) => void;
}

const PremiumSearchBar = ({ onSearch }: PremiumSearchBarProps) => {
  const [query, setQuery] = useState('');

  const handleSearch = (value: string) => {
    setQuery(value);
    onSearch(value);
  };

  return (
    <div className="relative w-full max-w-2xl">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#888888]" />
        <Input
          type="text"
          placeholder="Rechercher erreurs paiement, API, procédures..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full pl-12 pr-16 py-4 text-lg bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-[#666666] focus:border-[#00d084] focus:ring-2 focus:ring-[#00d084]/20 transition-all duration-200 rounded-xl"
        />
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
          <div className="flex items-center space-x-1 px-2 py-1 bg-[#2a2a2a] rounded-md">
            <Command className="w-3 h-3 text-[#666666]" />
            <span className="text-xs text-[#666666]">K</span>
          </div>
        </div>
      </div>
      
      {/* Search suggestions could go here */}
      {query && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto">
          <div className="p-4">
            <div className="text-sm text-[#888888] mb-2">Suggestions de recherche</div>
            <div className="space-y-2">
              <div className="p-2 hover:bg-[#202020] rounded-lg cursor-pointer text-[#a0a0a0] hover:text-white transition-colors">
                Erreurs de paiement carte bancaire
              </div>
              <div className="p-2 hover:bg-[#202020] rounded-lg cursor-pointer text-[#a0a0a0] hover:text-white transition-colors">
                Configuration API Authentication
              </div>
              <div className="p-2 hover:bg-[#202020] rounded-lg cursor-pointer text-[#a0a0a0] hover:text-white transition-colors">
                Procédures remboursement VIP
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PremiumSearchBar;
