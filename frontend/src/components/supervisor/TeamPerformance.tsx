
import React from 'react';
import { Users, Star, Eye, MessageSquare, MoreVertical, Filter, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface Agent {
  id: number;
  name: string;
  avatar: string;
  status: 'available' | 'busy' | 'break';
  specialty: string;
  activeConversations: number;
  todayResolutions: number;
  dailyTarget: number;
  avgRating: number;
  totalReviews: number;
  responseTime: string;
  workload: number;
  lastActivity: string;
  performance: { efficiency: number; satisfaction: number; quality: number };
}

interface TeamPerformanceProps {
  agents: Agent[];
  selectedAgent: number | null;
  setSelectedAgent: (id: number) => void;
}

const TeamPerformance: React.FC<TeamPerformanceProps> = ({
  agents,
  selectedAgent,
  setSelectedAgent
}) => {
  const getStatusColor = (status: string) => {
    switch(status) {
      case 'available': return 'text-[#00d084]';
      case 'busy': return 'text-[#f59e0b]';
      case 'break': return 'text-[#888888]';
      default: return 'text-[#888888]';
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'available': return 'bg-[#00d084]';
      case 'busy': return 'bg-[#f59e0b]';
      case 'break': return 'bg-[#888888]';
      default: return 'bg-[#888888]';
    }
  };

  const getWorkloadColor = (workload: number) => {
    if (workload >= 90) return 'bg-[#ef4444]';
    if (workload >= 70) return 'bg-[#f59e0b]';
    return 'bg-[#00d084]';
  };

  return (
    <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Users className="w-5 h-5 mr-2 text-[#00d084]" />
            <span className="text-[#ffffff]">Performance Équipe Détaillée</span>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
              <Filter className="w-4 h-4 mr-1" />
              Filtrer
            </Button>
            <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
              <Download className="w-4 h-4 mr-1" />
              Export
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {agents.map((agent) => (
            <div 
              key={agent.id} 
              className="flex items-center justify-between p-4 rounded-lg bg-[#202020] border border-[#2a2a2a] hover:border-[#00d084] hover:transform hover:-translate-y-0.5 cursor-pointer transition-all duration-200"
              onClick={() => setSelectedAgent(agent.id)}
            >
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <span className="text-2xl">{agent.avatar}</span>
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full ${getStatusBadge(agent.status)} shadow-sm`}></div>
                </div>
                <div>
                  <h3 className="font-medium text-[#ffffff]">{agent.name}</h3>
                  <div className="flex items-center space-x-3 text-sm">
                    <Badge variant="outline" className="text-xs bg-[#333333] text-[#a0a0a0] border-[#333333]">
                      {agent.specialty}
                    </Badge>
                    <span className={getStatusColor(agent.status)}>
                      {agent.status === 'available' ? 'Disponible' : 
                       agent.status === 'busy' ? 'Occupé' : 'Pause'}
                    </span>
                    <span className="text-[#888888]">
                      {agent.lastActivity}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <div className="font-medium text-[#3b82f6]">
                    {agent.activeConversations}
                  </div>
                  <div className="text-xs text-[#888888]">Actives</div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-[#00d084]">
                    {agent.todayResolutions}/{agent.dailyTarget}
                  </div>
                  <div className="text-xs text-[#888888]">Résolues</div>
                </div>
                <div className="text-center">
                  <div className="font-medium flex items-center text-[#f59e0b]">
                    <Star className="w-3 h-3 mr-1" />
                    {agent.avgRating}
                  </div>
                  <div className="text-xs text-[#888888]">
                    ({agent.totalReviews} avis)
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-medium text-[#f59e0b]">
                    {agent.responseTime}
                  </div>
                  <div className="text-xs text-[#888888]">Réponse</div>
                </div>
                <div className="w-20">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#888888]">Charge</span>
                    <span className="text-[#ffffff]">{agent.workload}%</span>
                  </div>
                  <div className="w-full bg-[#333333] rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${getWorkloadColor(agent.workload)}`}
                      style={{ width: `${agent.workload}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#888888] hover:bg-[#00d084] hover:text-[#000000] hover:border-[#00d084] transition-all duration-200">
                    <Eye className="w-3 h-3" />
                  </Button>
                  <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#888888] hover:bg-[#00d084] hover:text-[#000000] hover:border-[#00d084] transition-all duration-200">
                    <MessageSquare className="w-3 h-3" />
                  </Button>
                  <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#888888] hover:bg-[#00d084] hover:text-[#000000] hover:border-[#00d084] transition-all duration-200">
                    <MoreVertical className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamPerformance;
