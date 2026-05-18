
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PremiumArticleCard from '@/components/knowledge/PremiumArticleCard';
import DocumentsTab from '@/components/knowledge/DocumentsTab';
import VectorsTab from '@/components/knowledge/VectorsTab';
import AnalyticsTab from '@/components/knowledge/AnalyticsTab';
import { KnowledgeDocument, VectorMetrics, RAGMetrics } from '@/types/knowledge';

interface KnowledgeTabsContentProps {
  activeTab: string;
  onTabChange: (value: string) => void;
  documents?: KnowledgeDocument[];
  vectorMetrics?: VectorMetrics;
  ragMetrics?: RAGMetrics;
  isLoading?: boolean;
}

const KnowledgeTabsContent = ({ 
  activeTab, 
  onTabChange, 
  documents = [],
  vectorMetrics,
  ragMetrics,
  isLoading = false
}: KnowledgeTabsContentProps) => {
  const handleArticleUse = (articleId: string) => {
    console.log('Using article:', articleId);
  };

  const handleArticleFavorite = (articleId: string) => {
    console.log('Toggle favorite:', articleId);
  };

  const handleArticleShare = (articleId: string) => {
    console.log('Sharing article:', articleId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-[#a0a0a0]">Chargement des données...</div>
      </div>
    );
  }

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-3 bg-[#1a1a1a] border border-[#2a2a2a] p-1">
        <TabsTrigger 
          value="documents" 
          className="data-[state=active]:bg-[#00d084]/10 data-[state=active]:text-[#00d084] data-[state=inactive]:text-[#a0a0a0] hover:text-white transition-all duration-200"
        >
          📄 Documents ({documents.length})
        </TabsTrigger>
        <TabsTrigger 
          value="vectors" 
          className="data-[state=active]:bg-[#00d084]/10 data-[state=active]:text-[#00d084] data-[state=inactive]:text-[#a0a0a0] hover:text-white transition-all duration-200"
        >
          🔍 Vecteurs
        </TabsTrigger>
        <TabsTrigger 
          value="analytics" 
          className="data-[state=active]:bg-[#00d084]/10 data-[state=active]:text-[#00d084] data-[state=inactive]:text-[#a0a0a0] hover:text-white transition-all duration-200"
        >
          📊 Analytics RAG
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="documents" className="mt-6">
        <DocumentsTab documents={documents} />
      </TabsContent>
      
      <TabsContent value="vectors" className="mt-6">
        {vectorMetrics ? (
          <VectorsTab vectorMetrics={vectorMetrics} />
        ) : (
          <div className="text-center text-[#a0a0a0] p-8">
            Aucune donnée de vecteurs disponible
          </div>
        )}
      </TabsContent>
      
      <TabsContent value="analytics" className="mt-6">
        {ragMetrics ? (
          <AnalyticsTab ragMetrics={ragMetrics} />
        ) : (
          <div className="text-center text-[#a0a0a0] p-8">
            Aucune donnée d'analytics disponible
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
};

export default KnowledgeTabsContent;
