
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Cpu, HardDrive, MemoryStick, Activity, 
  AlertTriangle, TrendingUp, Server, Zap 
} from 'lucide-react';
import { ResourceMetrics } from '@/types/admin';

interface ResourceMonitoringProps {
  metrics: ResourceMetrics;
}

const ResourceMonitoring = ({ metrics }: ResourceMonitoringProps) => {
  const getUsageColor = (usage: number) => {
    if (usage > 85) return 'text-red-400';
    if (usage > 70) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getProgressColor = (usage: number) => {
    if (usage > 85) return 'bg-red-500';
    if (usage > 70) return 'bg-yellow-500';
    return 'bg-green-400';
  };

  const getAlertLevel = () => {
    const maxUsage = Math.max(metrics.cpu.usage, metrics.memory.usage, metrics.disk.usage);
    if (maxUsage > 85) return 'critical';
    if (maxUsage > 70) return 'warning';
    return 'normal';
  };

  const alertLevel = getAlertLevel();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Surveillance des Ressources</h2>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            alertLevel === 'critical' ? 'bg-red-500 animate-pulse' : 
            alertLevel === 'warning' ? 'bg-yellow-500 animate-pulse' : 'bg-green-400'
          }`}></div>
          <span className={`text-sm font-medium ${
            alertLevel === 'critical' ? 'text-red-400' : 
            alertLevel === 'warning' ? 'text-yellow-400' : 'text-green-400'
          }`}>
            {alertLevel === 'critical' ? 'Critique' : alertLevel === 'warning' ? 'Attention' : 'Normal'}
          </span>
        </div>
      </div>

      {/* Alerts */}
      {alertLevel !== 'normal' && (
        <Alert className={`border-l-4 ${
          alertLevel === 'critical' ? 'border-red-500 bg-red-500/10' : 'border-yellow-500 bg-yellow-500/10'
        }`}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-white">
            {alertLevel === 'critical' 
              ? 'Ressources système en état critique. Intervention immédiate requise.'
              : 'Utilisation des ressources élevée. Surveillance recommandée.'
            }
          </AlertDescription>
        </Alert>
      )}

      {/* Resource Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* CPU Card */}
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#333333] transition-all duration-300 hover:shadow-xl hover:shadow-green-400/10">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center space-x-2">
                <Cpu className="w-5 h-5 text-green-400" />
                <span>Processeur</span>
              </CardTitle>
              <span className={`text-2xl font-bold ${getUsageColor(metrics.cpu.usage)}`}>
                {metrics.cpu.usage}%
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="w-full bg-[#333333] rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(metrics.cpu.usage)}`}
                  style={{ width: `${metrics.cpu.usage}%` }}
                ></div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-[#888888]">Cores Actifs</div>
                  <div className="text-white font-semibold">6/8</div>
                </div>
                <div>
                  <div className="text-[#888888]">Fréquence</div>
                  <div className="text-white font-semibold">2.4 GHz</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 text-xs">
                <TrendingUp className={`w-3 h-3 ${getUsageColor(metrics.cpu.usage)}`} />
                <span className="text-[#a0a0a0]">Charge moyenne sur 15min</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Memory Card */}
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#333333] transition-all duration-300 hover:shadow-xl hover:shadow-green-400/10">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center space-x-2">
                <MemoryStick className="w-5 h-5 text-green-400" />
                <span>Mémoire</span>
              </CardTitle>
              <span className={`text-2xl font-bold ${getUsageColor(metrics.memory.usage)}`}>
                {metrics.memory.usage}%
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="w-full bg-[#333333] rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(metrics.memory.usage)}`}
                  style={{ width: `${metrics.memory.usage}%` }}
                ></div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-[#888888]">Utilisée</div>
                  <div className="text-white font-semibold">11.8 GB</div>
                </div>
                <div>
                  <div className="text-[#888888]">Disponible</div>
                  <div className="text-white font-semibold">16 GB</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 text-xs">
                <Activity className={`w-3 h-3 ${getUsageColor(metrics.memory.usage)}`} />
                <span className="text-[#a0a0a0]">Cache système inclus</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Disk Card */}
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#333333] transition-all duration-300 hover:shadow-xl hover:shadow-green-400/10">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center space-x-2">
                <HardDrive className="w-5 h-5 text-green-400" />
                <span>Stockage</span>
              </CardTitle>
              <span className={`text-2xl font-bold ${getUsageColor(metrics.disk.usage)}`}>
                {metrics.disk.usage}%
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="w-full bg-[#333333] rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(metrics.disk.usage)}`}
                  style={{ width: `${metrics.disk.usage}%` }}
                ></div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-[#888888]">Utilisé</div>
                  <div className="text-white font-semibold">450 GB</div>
                </div>
                <div>
                  <div className="text-[#888888]">Total</div>
                  <div className="text-white font-semibold">1 TB</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 text-xs">
                <Server className={`w-3 h-3 ${getUsageColor(metrics.disk.usage)}`} />
                <span className="text-[#a0a0a0]">SSD NVMe haute performance</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Network & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#333333] transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <Zap className="w-5 h-5 text-green-400" />
              <span>Performance Réseau</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Bande Passante Entrante</span>
                <div className="text-right">
                  <div className="text-white font-semibold">1.2 GB/s</div>
                  <div className="text-xs text-green-400">↗ +15%</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Bande Passante Sortante</span>
                <div className="text-right">
                  <div className="text-white font-semibold">890 MB/s</div>
                  <div className="text-xs text-green-400">↗ +8%</div>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Latence Moyenne</span>
                <div className="text-right">
                  <div className="text-white font-semibold">12ms</div>
                  <div className="text-xs text-green-400">Excellent</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-[#333333] transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-white flex items-center space-x-2">
              <Activity className="w-5 h-5 text-green-400" />
              <span>Métriques Système</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Processus Actifs</span>
                <div className="text-white font-semibold">342</div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Connexions Ouvertes</span>
                <div className="text-white font-semibold">1,847</div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Load Average</span>
                <div className="text-white font-semibold">2.1</div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0]">Uptime</span>
                <div className="text-white font-semibold">47j 12h</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResourceMonitoring;
