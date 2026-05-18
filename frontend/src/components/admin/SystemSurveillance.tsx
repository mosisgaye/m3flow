
import React from 'react';
import { useRealTimeMonitoring } from '@/hooks/useRealTimeMonitoring';
import RealTimeMetrics from './RealTimeMetrics';
import RealTimeAlerts from './RealTimeAlerts';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Wifi, WifiOff } from 'lucide-react';

const SystemSurveillance = () => {
  const {
    systemMetrics,
    alerts,
    isConnected,
    connectionError,
    lastUpdate,
    resolveAlert,
    systemStatus,
    totalActiveAlerts
  } = useRealTimeMonitoring();

  return (
    <div className="space-y-6">
      {/* Connection Status Alert */}
      {connectionError && (
        <Alert className="border-l-4 border-red-500 bg-red-500/10">
          <WifiOff className="h-4 w-4" />
          <AlertDescription className="text-white">
            {connectionError} - Tentative de reconnexion en cours...
          </AlertDescription>
        </Alert>
      )}

      {/* System Status Overview */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Surveillance Système</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {isConnected ? (
              <Wifi className="w-5 h-5 text-green-400" />
            ) : (
              <WifiOff className="w-5 h-5 text-red-400" />
            )}
            <span className={`text-sm font-medium ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
              {isConnected ? 'Temps Réel' : 'Hors Ligne'}
            </span>
          </div>
          
          {systemStatus !== 'healthy' && (
            <div className="flex items-center space-x-2">
              <AlertTriangle className={`w-5 h-5 ${
                systemStatus === 'critical' ? 'text-red-400 animate-pulse' : 'text-yellow-400'
              }`} />
              <span className={`text-sm font-medium ${
                systemStatus === 'critical' ? 'text-red-400' : 'text-yellow-400'
              }`}>
                {systemStatus === 'critical' ? 'État Critique' : 'Attention Requise'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Real-time Metrics */}
      <RealTimeMetrics 
        metrics={systemMetrics}
        isConnected={isConnected}
        lastUpdate={lastUpdate}
      />

      {/* Real-time Alerts */}
      {totalActiveAlerts > 0 && (
        <RealTimeAlerts 
          alerts={alerts}
          onResolveAlert={resolveAlert}
        />
      )}

      {/* Additional Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
          <h4 className="text-white font-semibold mb-3">Surveillance Active</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#888888]">Métriques collectées</span>
              <span className="text-green-400">✓ Activé</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#888888]">Alertes temps réel</span>
              <span className="text-green-400">✓ Activé</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#888888]">Fréquence collecte</span>
              <span className="text-white">5 secondes</span>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
          <h4 className="text-white font-semibold mb-3">Seuils d'Alerte</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[#888888]">CPU Critique</span>
              <span className="text-red-400">&gt; 90%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#888888]">Mémoire Critique</span>
              <span className="text-red-400">&gt; 90%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#888888]">Disque Attention</span>
              <span className="text-yellow-400">&gt; 70%</span>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-6">
          <h4 className="text-white font-semibold mb-3">Actions Disponibles</h4>
          <div className="space-y-2 text-sm">
            <div className="text-[#888888]">• Export métriques</div>
            <div className="text-[#888888]">• Configuration alertes</div>
            <div className="text-[#888888]">• Historique système</div>
            <div className="text-[#888888]">• Rapports automatiques</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemSurveillance;
