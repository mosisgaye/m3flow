
import React from 'react';
import { 
  Activity, Users, Timer, Star, CheckCircle, AlertTriangle, Zap, Clock,
  TrendingUp, TrendingDown
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface KPIData {
  activeConversations: { value: number; trend: number; comparison: string };
  agentsOnline: { available: number; busy: number; break: number; total: number };
  avgResponseTime: { value: string; trend: number; target: string };
  customerSatisfaction: { value: number; trend: number; reviews: number };
  resolutionRate: { value: number; trend: number; firstContact: number };
  escalationRate: { value: number; target: number; trend: number };
  aiAutomation: { value: number; usage: number; accuracy: number };
  queueWaiting: { value: number; avgWait: string; maxWait: string };
}

interface SupervisorKPIsProps {
  kpis: KPIData;
}

const SupervisorKPIs: React.FC<SupervisorKPIsProps> = ({ kpis }) => {
  return (
    <>
      {/* First row of KPIs */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-200 hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-5 h-5 text-[#00d084]" />
              <span className={`text-xs flex items-center ${
                kpis.activeConversations.trend > 0 ? 'text-[#00d084]' : 'text-[#ef4444]'
              }`}>
                {kpis.activeConversations.trend > 0 ? 
                  <TrendingUp className="w-3 h-3 mr-1" /> : 
                  <TrendingDown className="w-3 h-3 mr-1" />
                }
                +{kpis.activeConversations.trend}%
              </span>
            </div>
            <div className="text-2xl font-bold text-[#ffffff]">
              {kpis.activeConversations.value}
            </div>
            <div className="text-xs text-[#888888]">Conversations actives</div>
            <div className="text-xs text-[#a0a0a0] mt-1">
              {kpis.activeConversations.comparison}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-200 hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-5 h-5 text-[#00d084]" />
              <span className="text-xs text-[#888888]">Online</span>
            </div>
            <div className="text-2xl font-bold text-[#ffffff]">
              {kpis.agentsOnline.total}
            </div>
            <div className="text-xs text-[#888888]">Agents disponibles</div>
            <div className="flex items-center mt-2 space-x-2 text-xs">
              <span className="text-[#00d084]">●{kpis.agentsOnline.available}</span>
              <span className="text-[#f59e0b]">●{kpis.agentsOnline.busy}</span>
              <span className="text-[#888888]">●{kpis.agentsOnline.break}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-200 hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Timer className="w-5 h-5 text-[#f59e0b]" />
              <span className={`text-xs flex items-center ${
                kpis.avgResponseTime.trend < 0 ? 'text-[#00d084]' : 'text-[#ef4444]'
              }`}>
                {kpis.avgResponseTime.trend < 0 ? 
                  <TrendingDown className="w-3 h-3 mr-1" /> : 
                  <TrendingUp className="w-3 h-3 mr-1" />
                }
                {Math.abs(kpis.avgResponseTime.trend)}%
              </span>
            </div>
            <div className="text-2xl font-bold text-[#ffffff]">
              {kpis.avgResponseTime.value}
            </div>
            <div className="text-xs text-[#888888]">Temps de réponse</div>
            <div className="text-xs text-[#a0a0a0] mt-1">
              Objectif: {kpis.avgResponseTime.target}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-200 hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Star className="w-5 h-5 text-[#f59e0b]" />
              <span className={`text-xs flex items-center ${
                kpis.customerSatisfaction.trend > 0 ? 'text-[#00d084]' : 'text-[#ef4444]'
              }`}>
                {kpis.customerSatisfaction.trend > 0 ? 
                  <TrendingUp className="w-3 h-3 mr-1" /> : 
                  <TrendingDown className="w-3 h-3 mr-1" />
                }
                +{kpis.customerSatisfaction.trend}
              </span>
            </div>
            <div className="text-2xl font-bold text-[#ffffff]">
              {kpis.customerSatisfaction.value}
            </div>
            <div className="text-xs text-[#888888]">Satisfaction client</div>
            <div className="text-xs text-[#a0a0a0] mt-1">
              {kpis.customerSatisfaction.reviews} évaluations
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second row of KPIs */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-200 hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-5 h-5 text-[#00d084]" />
              <span className={`text-xs flex items-center ${
                kpis.resolutionRate.trend > 0 ? 'text-[#00d084]' : 'text-[#ef4444]'
              }`}>
                <TrendingUp className="w-3 h-3 mr-1" />
                +{kpis.resolutionRate.trend}%
              </span>
            </div>
            <div className="text-2xl font-bold text-[#ffffff]">
              {kpis.resolutionRate.value}%
            </div>
            <div className="text-xs text-[#888888]">Taux de résolution</div>
            <div className="text-xs text-[#a0a0a0] mt-1">
              1er contact: {kpis.resolutionRate.firstContact}%
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-200 hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="w-5 h-5 text-[#f59e0b]" />
              <span className="text-xs text-[#00d084] flex items-center">
                <TrendingDown className="w-3 h-3 mr-1" />
                {Math.abs(kpis.escalationRate.trend)}%
              </span>
            </div>
            <div className="text-2xl font-bold text-[#ffffff]">
              {kpis.escalationRate.value}%
            </div>
            <div className="text-xs text-[#888888]">Taux d'escalation</div>
            <div className="text-xs text-[#a0a0a0] mt-1">
              Objectif: &lt;{kpis.escalationRate.target}%
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-200 hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Zap className="w-5 h-5 text-[#8b5cf6]" />
              <span className="text-xs text-[#3b82f6]">
                {kpis.aiAutomation.usage}% utilisé
              </span>
            </div>
            <div className="text-2xl font-bold text-[#ffffff]">
              {kpis.aiAutomation.value}%
            </div>
            <div className="text-xs text-[#888888]">Automatisation IA</div>
            <div className="text-xs text-[#a0a0a0] mt-1">
              Précision: {kpis.aiAutomation.accuracy}%
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#00d084] transition-all duration-200 hover:transform hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-5 h-5 text-[#3b82f6]" />
              <span className="text-xs text-[#888888]">
                Max: {kpis.queueWaiting.maxWait}
              </span>
            </div>
            <div className="text-2xl font-bold text-[#ffffff]">
              {kpis.queueWaiting.value}
            </div>
            <div className="text-xs text-[#888888]">File d'attente</div>
            <div className="text-xs text-[#a0a0a0] mt-1">
              Attente moy: {kpis.queueWaiting.avgWait}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default SupervisorKPIs;
