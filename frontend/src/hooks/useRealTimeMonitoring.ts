
import { useState, useEffect, useCallback } from 'react';
import { monitoringService, SystemHealthMetrics, SystemAlert } from '@/services/monitoringService';

export const useRealTimeMonitoring = () => {
  const [systemMetrics, setSystemMetrics] = useState<SystemHealthMetrics | null>(null);
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Gérer les mises à jour de métriques en temps réel
  const handleMetricsUpdate = useCallback((metrics: SystemHealthMetrics) => {
    setSystemMetrics(metrics);
    setLastUpdate(new Date());
    setIsConnected(true);
    setConnectionError(null);
  }, []);

  // Gérer les erreurs de connexion
  const handleConnectionError = useCallback((error: Event) => {
    setIsConnected(false);
    setConnectionError('Connexion au monitoring interrompue');
    console.error('Real-time monitoring connection error:', error);
  }, []);

  // Charger les alertes actives
  const loadActiveAlerts = useCallback(async () => {
    try {
      const activeAlerts = await monitoringService.getActiveAlerts();
      setAlerts(activeAlerts);
    } catch (error) {
      console.error('Error loading active alerts:', error);
    }
  }, []);

  // Résoudre une alerte
  const resolveAlert = useCallback(async (alertId: string, resolvedBy: string) => {
    try {
      await monitoringService.resolveAlert(alertId, resolvedBy);
      await loadActiveAlerts(); // Recharger les alertes
    } catch (error) {
      console.error('Error resolving alert:', error);
      throw error;
    }
  }, [loadActiveAlerts]);

  // Établir la connexion temps réel
  const connect = useCallback(() => {
    monitoringService.connectRealTimeMetrics(handleMetricsUpdate, handleConnectionError);
    loadActiveAlerts();
  }, [handleMetricsUpdate, handleConnectionError, loadActiveAlerts]);

  // Fermer la connexion
  const disconnect = useCallback(() => {
    monitoringService.disconnectRealTimeMetrics();
    setIsConnected(false);
  }, []);

  // Effet pour gérer la connexion/déconnexion automatique
  useEffect(() => {
    connect();

    // Cleanup lors du démontage du composant
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  // Calculer les statistiques dérivées
  const getSystemStatus = useCallback(() => {
    if (!systemMetrics) return 'unknown';
    
    const cpuCritical = systemMetrics.cpu.usage > 90;
    const memoryCritical = systemMetrics.memory.usage > 90;
    const diskCritical = systemMetrics.disk.usage > 85;
    
    if (cpuCritical || memoryCritical || diskCritical) {
      return 'critical';
    }
    
    const cpuWarning = systemMetrics.cpu.usage > 75;
    const memoryWarning = systemMetrics.memory.usage > 75;
    const diskWarning = systemMetrics.disk.usage > 70;
    
    if (cpuWarning || memoryWarning || diskWarning) {
      return 'warning';
    }
    
    return 'healthy';
  }, [systemMetrics]);

  const getCriticalAlerts = useCallback(() => {
    return alerts.filter(alert => alert.severity === 'critical' && !alert.resolved);
  }, [alerts]);

  const getWarningAlerts = useCallback(() => {
    return alerts.filter(alert => alert.severity === 'warning' && !alert.resolved);
  }, [alerts]);

  return {
    // État des données
    systemMetrics,
    alerts,
    isConnected,
    connectionError,
    lastUpdate,
    
    // Actions
    connect,
    disconnect,
    loadActiveAlerts,
    resolveAlert,
    
    // Statistiques calculées
    systemStatus: getSystemStatus(),
    criticalAlerts: getCriticalAlerts(),
    warningAlerts: getWarningAlerts(),
    totalActiveAlerts: alerts.filter(alert => !alert.resolved).length,
  };
};
