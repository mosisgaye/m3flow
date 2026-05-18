
import React from 'react';
import { Brain, Upload, Activity, TrendingUp, Clock, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { KnowledgeOverview, SystemHealthStatus } from '@/types/knowledge';

interface KnowledgeHeaderProps {
  overview: KnowledgeOverview;
  systemHealth: SystemHealthStatus;
}

const KnowledgeHeader = ({ overview, systemHealth }: KnowledgeHeaderProps) => {
  const getHealthColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'text-green-400';
      case 'degraded': return 'text-orange-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const getHealthBadgeColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'degraded': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'error': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <header className="bg-gray-800 border-b border-gray-700 px-4 lg:px-6 py-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Logo et titre */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <Brain className="w-8 h-8 text-purple-400" />
            <div>
              <h1 className="text-xl lg:text-2xl font-bold text-white">Knowledge Management</h1>
              <Badge variant="outline" className={getHealthBadgeColor(systemHealth.status)}>
                <Activity className="w-3 h-3 mr-1" />
                {systemHealth.systemOnline ? 'RAG System Online' : 'System Offline'}
              </Badge>
            </div>
          </div>
        </div>

        {/* Métriques système RAG */}
        <div className="flex flex-wrap items-center gap-4 lg:gap-6 text-sm">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4 text-blue-400" />
            <span className="text-gray-400">
              <span className="text-blue-400 font-medium">{overview.totalDocuments.value}</span> documents
            </span>
            {overview.totalDocuments.trend > 0 && (
              <div className="flex items-center text-green-400 text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                +{overview.totalDocuments.trend}
              </div>
            )}
          </div>
          
          <div className="text-gray-400">
            <span className="text-purple-400 font-medium">{overview.chunksVectorized.value}</span> chunks vectorisés
            <span className="text-xs text-gray-500 ml-1">({overview.chunksVectorized.avgSize})</span>
          </div>
          
          <div className={`flex items-center space-x-1 ${getHealthColor(systemHealth.status)}`}>
            <div className={`w-2 h-2 rounded-full ${systemHealth.status === 'optimal' ? 'bg-green-500 animate-pulse' : systemHealth.status === 'degraded' ? 'bg-orange-500' : 'bg-red-500'}`}></div>
            <span>Latence: {systemHealth.latency}</span>
          </div>
        </div>

        {/* Actions principales */}
        <div className="flex items-center space-x-3">
          <Button className="bg-purple-600 hover:bg-purple-700 text-white flex items-center space-x-2">
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">Ajouter des documents</span>
            <span className="sm:hidden">Upload</span>
          </Button>
          
          <div className="flex items-center text-xs text-gray-500">
            <Clock className="w-3 h-3 mr-1" />
            Sync: {overview.lastSync.time}
          </div>
        </div>
      </div>
    </header>
  );
};

export default KnowledgeHeader;
