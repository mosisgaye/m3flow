
import { useState, useEffect } from 'react';
import { SystemMetrics, ResourceMetrics } from '@/types/admin';

export const useAdminDashboardState = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [systemStatus, setSystemStatus] = useState<'operational' | 'degraded' | 'down'>('operational');

  const [systemMetrics] = useState<SystemMetrics>({
    totalUsers: { value: 1247, trend: 12, active: 892, inactive: 355 },
    activeOrganizations: { value: 31, newThisMonth: 2, active: 31, trial: 7, suspended: 3 },
    totalConversations: { value: 156, trend: 23, byChannel: { chat: 89, phone: 45, email: 22 } },
    apiCalls24h: { value: 12847, load: 67, byService: { auth: 3456, chat: 5678, analytics: 3713 } }
  });

  const [resourceMetrics] = useState<ResourceMetrics>({
    cpu: { usage: 67, status: 'healthy', trend: [45, 52, 61, 67] },
    memory: { usage: 74, status: 'warning', distribution: { used: 23.7, available: 8.3, cached: 2.0 } },
    disk: { usage: 43, projected: 48, status: 'healthy' }
  });

  // Simuler les mises à jour en temps réel
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000); // Mise à jour toutes les 30 secondes

    return () => clearInterval(interval);
  }, []);

  return {
    activeTab,
    setActiveTab,
    lastUpdate,
    systemStatus,
    systemMetrics,
    resourceMetrics
  };
};
