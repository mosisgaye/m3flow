
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Users, Building2, Phone, Activity, Calendar, Database } from 'lucide-react';
import { SystemMetrics } from '@/types/admin';

interface SystemMetricsKPIsProps {
  metrics: SystemMetrics;
}

const SystemMetricsKPIs = ({ metrics }: SystemMetricsKPIsProps) => {
  const getTrendIcon = (trend: number) => {
    return trend > 0 ? TrendingUp : TrendingDown;
  };

  const getTrendColor = (trend: number) => {
    return trend > 0 ? 'text-green-400' : 'text-red-400';
  };

  const kpiCards = [
    {
      title: 'Utilisateurs Totaux',
      value: metrics.totalUsers.value.toLocaleString(),
      trend: metrics.totalUsers.trend,
      change: `+${metrics.totalUsers.trend}%`,
      icon: Users,
      description: 'Utilisateurs actifs sur la plateforme'
    },
    {
      title: 'Organisations Actives',
      value: metrics.activeOrganizations.value.toString(),
      trend: metrics.activeOrganizations.newThisMonth,
      change: `+${metrics.activeOrganizations.newThisMonth}`,
      icon: Building2,
      description: 'Organisations avec activité récente'
    },
    {
      title: 'Appels API 24h',
      value: (metrics.apiCalls24h.value / 1000).toFixed(1) + 'K',
      trend: metrics.apiCalls24h.load,
      change: `${metrics.apiCalls24h.load}%`,
      icon: Activity,
      description: 'Requêtes API dernières 24h'
    },
    {
      title: 'Conversations Totales',
      value: metrics.totalConversations.value.toString(),
      trend: metrics.totalConversations.trend,
      change: `+${metrics.totalConversations.trend}%`,
      icon: Phone,
      description: 'Conversations gérées actuellement'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Métriques Système</h2>
        <div className="flex items-center space-x-2 text-sm text-[#888888]">
          <Calendar className="w-4 h-4" />
          <span>Dernière mise à jour: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, index) => {
          const TrendIcon = getTrendIcon(kpi.trend);
          const Icon = kpi.icon;
          
          return (
            <Card 
              key={index} 
              className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-green-400 transition-all duration-300 hover:shadow-xl hover:shadow-green-400/10 hover:-translate-y-1"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-[#888888]">
                    {kpi.title}
                  </CardTitle>
                  <Icon className="w-5 h-5 text-green-400" />
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex items-baseline space-x-2">
                    <span className="text-3xl font-bold text-white">
                      {kpi.value}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1">
                      <TrendIcon className={`w-4 h-4 ${getTrendColor(kpi.trend)}`} />
                      <span className={`text-sm font-medium ${getTrendColor(kpi.trend)}`}>
                        {kpi.change}
                      </span>
                    </div>
                    <span className="text-xs text-[#666666]">vs hier</span>
                  </div>
                  
                  <p className="text-xs text-[#888888] leading-relaxed">
                    {kpi.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detailed Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#333333] transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <Database className="w-5 h-5 text-green-400" />
              <span>Répartition par Canal</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-[#a0a0a0]">Appels Téléphoniques</span>
                </div>
                <div className="text-right">
                  <div className="text-white font-semibold">2,840</div>
                  <div className="text-xs text-green-400">+12%</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                  <span className="text-[#a0a0a0]">Chat en Ligne</span>
                </div>
                <div className="text-right">
                  <div className="text-white font-semibold">1,256</div>
                  <div className="text-xs text-green-400">+8%</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-[#a0a0a0]">Email Support</span>
                </div>
                <div className="text-right">
                  <div className="text-white font-semibold">892</div>
                  <div className="text-xs text-red-400">-3%</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#333333] transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              <span>Performance Globale</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Temps de Réponse Moyen</span>
                <span className="text-green-400 font-semibold">2.3s</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Taux de Satisfaction</span>
                <span className="text-green-400 font-semibold">94.7%</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Disponibilité Système</span>
                <span className="text-green-400 font-semibold">99.98%</span>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Résolution Premier Contact</span>
                <span className="text-green-400 font-semibold">87.2%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SystemMetricsKPIs;
