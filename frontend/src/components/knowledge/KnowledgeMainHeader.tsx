
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ChevronRight, 
  Home, 
  Plus,
  Download
} from 'lucide-react';

const KnowledgeMainHeader = () => {
  return (
    <header className="bg-[#1a1a1a] border-b border-[#2a2a2a] px-6 py-4">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-4">
        <Home className="w-4 h-4 text-[#888888]" />
        <ChevronRight className="w-4 h-4 text-[#888888]" />
        <span className="text-sm text-[#888888]">Dashboard</span>
        <ChevronRight className="w-4 h-4 text-[#888888]" />
        <span className="text-sm font-medium text-white">Knowledge Base</span>
        <Badge className="ml-2 bg-[#00d084]/10 text-[#00d084] border-[#00d084]/20">
          Expert Mode
        </Badge>
      </div>

      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Knowledge Base</h1>
          <p className="text-[#a0a0a0]">
            Documentation, procédures et base de connaissances
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm"
            className="border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-white hover:border-[#00d084] transition-all duration-200"
          >
            <Download className="w-4 h-4 mr-2" />
            Exporter
          </Button>
          <Button 
            size="sm" 
            className="bg-[#00d084] text-black hover:bg-[#00b572] transition-all duration-200 shadow-lg hover:shadow-[#00d084]/20"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nouveau document
          </Button>
        </div>
      </div>
    </header>
  );
};

export default KnowledgeMainHeader;
