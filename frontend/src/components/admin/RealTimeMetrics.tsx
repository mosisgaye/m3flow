
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Cpu, 
  MemoryStick, 
  HardDrive, 
  Wifi, 
  Activity,
  Clock,
  Thermometer,
  Zap
} from 'lucide-react';
import { SystemHealthMetrics } from '@/services/monitoringService';

interface RealTimeMetricsProps {
  metrics: SystemHealthMetrics | null;
  isConnected: boolean;
  lastUpdate: Date | null;
  className?: string;
}

const RealTimeMetrics = ({ metrics, isConnected, lastUpdate, className }: RealTimeMetricsProps) => {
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

  const formatBytes = (bytes: number) => {
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatNetworkSpeed = (bytesPerSecond: number) => {
    return formatBytes(bytesPerSecond) + '/s';
  };

  if (!metrics) {
    return (
      <Card className={`bg-[#1a1a1a] border-[#2a2a2a] ${className}`}>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Activity className="w-8 h-8 text-[#666666] mx-auto mb-3 animate-pulse" />
            <p className="text-[#888888]">Chargement des métriques...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Status Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Métriques Temps Réel</h3>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
            <span className={`text-sm ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
              {isConnected ? 'Connecté' : 'Déconnecté'}
            </span>
          </div>
          {lastUpdate && (
            <div className="flex items-center space-x-1 text-xs text-[#888888]">
              <Clock className="w-3 h-3" />
              <span>{lastUpdate.toLocaleTimeString()}</span>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU Metrics */}
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-green-400/50 transition-all duration-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-green-400" />
                <span>Processeur</span>
              </div>
              <span className={`text-lg font-bold ${getUsageColor(metrics.cpu.usage)}`}>
                {metrics.cpu.usage.toFixed(1)}%
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="w-full bg-[#333333] rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(metrics.cpu.usage)}`}
                  style={{ width: `${metrics.cpu.usage}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#888888]">Cœurs</span>
                  <div className="text-white font-semibold">{metrics.cpu.cores}</div>
                </div>
                <div>
                  <span className="text-[#888888]">Fréq.</span>
                  <div className="text-white font-semibold">{(metrics.cpu.frequency / 1000).toFixed(1)}GHz</div>
                </div>
              </div>
              {metrics.cpu.temperature && (
                <div className="flex items-center space-x-1 text-xs">
                  <Thermometer className="w-3 h-3 text-orange-400" />
                  <span className="text-[#a0a0a0]">{metrics.cpu.temperature}°C</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Memory Metrics */}
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-green-400/50 transition-all duration-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <MemoryStick className="w-4 h-4 text-green-400" />
                <span>Mémoire</span>
              </div>
              <span className={`text-lg font-bold ${getUsageColor(metrics.memory.usage)}`}>
                {metrics.memory.usage.toFixed(1)}%
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="w-full bg-[#333333] rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(metrics.memory.usage)}`}
                  style={{ width: `${metrics.memory.usage}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#888888]">Utilisée</span>
                  <div className="text-white font-semibold">{formatBytes(metrics.memory.used)}</div>
                </div>
                <div>
                  <span className="text-[#888888]">Total</span>
                  <div className="text-white font-semibold">{formatBytes(metrics.memory.total)}</div>
                </div>
              </div>
              <div className="text-xs">
                <span className="text-[#888888]">Cache: </span>
                <span className="text-[#a0a0a0]">{formatBytes(metrics.memory.cached)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Disk Metrics */}
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-green-400/50 transition-all duration-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <HardDrive className="w-4 h-4 text-green-400" />
                <span>Stockage</span>
              </div>
              <span className={`text-lg font-bold ${getUsageColor(metrics.disk.usage)}`}>
                {metrics.disk.usage.toFixed(1)}%
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="w-full bg-[#333333] rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(metrics.disk.usage)}`}
                  style={{ width: `${metrics.disk.usage}%` }}
                ></div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#888888]">Utilisé</span>
                  <div className="text-white font-semibold">{formatBytes(metrics.disk.used)}</div>
                </div>
                <div>
                  <span className="text-[#888888]">Total</span>
                  <div className="text-white font-semibold">{formatBytes(metrics.disk.total)}</div>
                </div>
              </div>
              <div className="flex items-center space-x-1 text-xs">
                <Zap className="w-3 h-3 text-blue-400" />
                <span className="text-[#a0a0a0]">{metrics.disk.iops} IOPS</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Network Metrics */}
        <Card className="bg-[#1a1a1a] border-[#2a2a2a] hover:border-green-400/50 transition-all duration-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-white flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Wifi className="w-4 h-4 text-green-400" />
                <span>Réseau</span>
              </div>
              <Badge className="bg-green-500/20 text-green-400 text-xs">
                {metrics.network.latency}ms
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[#888888]">↓ Entrant</span>
                  <span className="text-green-400 font-semibold">{formatNetworkSpeed(metrics.network.bytesIn)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#888888]">↑ Sortant</span>
                  <span className="text-blue-400 font-semibold">{formatNetworkSpeed(metrics.network.bytesOut)}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#888888]">Paquets ↓</span>
                  <div className="text-white font-semibold">{metrics.network.packetsIn.toLocaleString()}</div>
                </div>
                <div>
                  <span className="text-[#888888]">Paquets ↑</span>
                  <div className="text-white font-semibold">{metrics.network.packetsOut.toLocaleString()}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Services Status */}
      <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
        <CardHeader>
          <CardTitle className="text-white text-sm">État des Services</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(metrics.services).map(([service, status]) => (
              <div key={service} className="flex items-center justify-between p-3 rounded-lg bg-[#202020] border border-[#333333]">
                <span className="text-[#a0a0a0] capitalize">{service}</span>
                <Badge className={`text-xs ${
                  status === 'healthy' ? 'bg-green-500/20 text-green-400' :
                  status === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {status === 'healthy' ? 'OK' : status === 'warning' ? 'WARN' : 'CRIT'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RealTimeMetrics;
