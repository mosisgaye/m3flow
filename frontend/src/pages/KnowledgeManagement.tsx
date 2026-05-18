
import React, { useState } from 'react';
import KnowledgeSidebar from '@/components/knowledge/KnowledgeSidebar';
import PremiumSearchBar from '@/components/knowledge/PremiumSearchBar';
import PremiumMetricsCards from '@/components/knowledge/PremiumMetricsCards';
import KnowledgeMainHeader from '@/components/knowledge/KnowledgeMainHeader';
import KnowledgeQuickFilters from '@/components/knowledge/KnowledgeQuickFilters';
import KnowledgeTabsContent from '@/components/knowledge/KnowledgeTabsContent';
import { useKnowledgeData } from '@/hooks/useKnowledgeData';

const KnowledgeManagement = () => {
  const [activeTab, setActiveTab] = useState('documents');
  const [activeSection, setActiveSection] = useState('documents');
  const [searchQuery, setSearchQuery] = useState('');
  
  const {
    documents,
    vectorMetrics,
    ragMetrics,
    overview,
    isLoading,
    searchDocuments,
    queryKnowledge
  } = useKnowledgeData();

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      await searchDocuments(query);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex">
      {/* Sidebar */}
      <KnowledgeSidebar 
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      
      {/* Main Content */}
      <div className="flex-1 ml-16">
        {/* Header */}
        <KnowledgeMainHeader />

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Search Bar */}
          <div className="flex items-center justify-center">
            <PremiumSearchBar onSearch={handleSearch} />
          </div>

          {/* Metrics - Affichage conditionnel en fonction de la disponibilité des données */}
          {overview && (
            <PremiumMetricsCards />
          )}

          {/* Quick Filters */}
          <KnowledgeQuickFilters />

          {/* Main Content Tabs */}
          <KnowledgeTabsContent 
            activeTab={activeTab}
            onTabChange={setActiveTab}
            documents={documents}
            vectorMetrics={vectorMetrics}
            ragMetrics={ragMetrics}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default KnowledgeManagement;
