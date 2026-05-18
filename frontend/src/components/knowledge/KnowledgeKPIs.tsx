
import React from 'react';
import { FileText, Cpu, MessageSquare, Target, Clock, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { KnowledgeOverview } from '@/types/knowledge';

interface KnowledgeKPIsProps {
  overview: KnowledgeOverview;
}

const KnowledgeKPIs = ({ overview }: KnowledgeKPIsProps) => {
  const kpis = [
    {
      title: 'Documents',
      value: overview.totalDocuments.value,
      trend: overview.totalDocuments.trend > 0 ? `+${overview.totalDocuments.trend}` : null,
      subtitle: 'Nouvelles additions',
      icon: FileText,
      color: 'text-blue-400'
    },
    {
      title: 'Chunks Vectorisés',
      value: overview.chunksVectorized.value.toLocaleString(),
      trend: null,
      subtitle: `Taille moy: ${overview.chunksVectorized.avgSize}`,
      icon: Cpu,
      color: 'text-purple-400'
    },
    {
      title: 'Requêtes Traitées',
      value: overview.queriesProcessed.value.toLocaleString(),
      trend: null,
      subtitle: `Perf: ${overview.queriesProcessed.performance}`,
      icon: MessageSquare,
      color: 'text-green-400'
    },
    {
      title: 'Précision Moyenne',
      value: `${overview.avgAccuracy.value}%`,
      trend: overview.avgAccuracy.improvement > 0 ? `+${overview.avgAccuracy.improvement}%` : null,
      subtitle: 'Amélioration continue',
      icon: Target,
      color: 'text-orange-400'
    },
    {
      title: 'En Traitement',
      value: overview.processing.value,
      trend: null,
      subtitle: `${overview.processing.queue} en queue`,
      icon: Clock,
      color: 'text-yellow-400'
    },
    {
      title: 'Dernière Sync',
      value: overview.lastSync.time,
      trend: null,
      subtitle: `Statut: ${overview.lastSync.status}`,
      icon: RefreshCw,
      color: 'text-cyan-400'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 lg:gap-6 mb-6 lg:mb-8">
      {kpis.map((kpi, index) => {
        const Icon = kpi.icon;
        return (
          <Card key={index} className="bg-gray-800 border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Icon className={`w-5 h-5 ${kpi.color} flex-shrink-0`} />
                {kpi.trend && (
                  <span className="text-xs text-green-400 font-medium">
                    {kpi.trend}
                  </span>
                )}
              </div>
              <div className={`text-lg lg:text-xl font-bold ${kpi.color} mb-1`}>
                {kpi.value}
              </div>
              <div className="text-xs text-gray-400 mb-1">{kpi.title}</div>
              <div className="text-xs text-gray-500">{kpi.subtitle}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default KnowledgeKPIs;
