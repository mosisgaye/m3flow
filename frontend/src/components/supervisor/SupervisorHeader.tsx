
import React from 'react';
import { 
  BarChart3, Users, Activity, Clock, Bell, Settings, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SupervisorHeaderProps {
  timeFilter: string;
  setTimeFilter: (filter: string) => void;
  alertsCount: number;
  lastUpdate: Date;
  kpis: {
    agentsOnline: { available: number; busy: number; break: number; total: number };
    activeConversations: { value: number };
    avgResponseTime: { value: string };
  };
}

const SupervisorHeader: React.FC<SupervisorHeaderProps> = ({
  timeFilter,
  setTimeFilter,
  alertsCount,
  lastUpdate,
  kpis
}) => {
  return (
    <header className="bg-[#1a1a1a] border-b border-[#2a2a2a] px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <h1 className="text-xl font-semibold flex items-center text-[#ffffff]">
            <BarChart3 className="w-6 h-6 mr-2 text-[#00d084]" />
            Supervisor Dashboard
            <Badge variant="outline" className="ml-2 text-xs bg-[#00d084] text-[#000000] border-[#00d084] font-medium">
              PROD
            </Badge>
          </h1>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-[#00d084] rounded-full animate-pulse"></div>
              <span className="text-[#00d084] font-medium">Système Opérationnel</span>
            </div>
            <span className="text-[#2a2a2a]">|</span>
            <div className="flex items-center space-x-1 hover:bg-[#202020] px-2 py-1 rounded cursor-pointer transition-colors duration-200">
              <Users className="w-4 h-4 text-[#a0a0a0]" />
              <span className="text-[#a0a0a0]">{kpis.agentsOnline.total} agents en ligne</span>
              <div className="text-xs text-[#888888] ml-1">
                ({kpis.agentsOnline.available}♦{kpis.agentsOnline.busy}♦{kpis.agentsOnline.break})
              </div>
            </div>
            <span className="text-[#2a2a2a]">|</span>
            <div className="flex items-center space-x-1">
              <Activity className="w-4 h-4 text-[#a0a0a0]" />
              <span className="text-[#a0a0a0]">{kpis.activeConversations.value} conversations actives</span>
            </div>
            <span className="text-[#2a2a2a]">|</span>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4 text-[#a0a0a0]" />
              <span className="text-[#a0a0a0]">{kpis.avgResponseTime.value} temps moyen</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-xs text-[#888888]">
            Dernière MAJ: {lastUpdate.toLocaleTimeString()}
          </div>
          
          <select 
            value={timeFilter} 
            onChange={(e) => setTimeFilter(e.target.value)}
            className="bg-[#202020] border border-[#333333] text-[#ffffff] rounded px-3 py-2 text-sm focus:border-[#00d084] focus:ring-2 focus:ring-[#00d084]/20 transition-all duration-200"
          >
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
            <option value="custom">Personnalisé</option>
          </select>

          <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualiser
          </Button>
          
          <div className="relative">
            <Bell className="w-5 h-5 cursor-pointer text-[#a0a0a0] hover:text-[#00d084] transition-colors duration-200" />
            {alertsCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-[#ef4444] text-[#ffffff] text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                {alertsCount}
              </span>
            )}
          </div>

          <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
            <Settings className="w-4 h-4 mr-2" />
            Config
          </Button>
          
          <Button 
            onClick={() => window.location.href = '/'}
            variant="outline"
            size="sm"
            className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200"
          >
            Déconnexion
          </Button>
        </div>
      </div>
    </header>
  );
};

export default SupervisorHeader;
