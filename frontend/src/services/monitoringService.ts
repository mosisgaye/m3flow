
import { apiService } from './apiService';
import { API_CONFIG } from '@/config/api';

export interface SystemHealthMetrics {
  timestamp: string;
  cpu: {
    usage: number;
    cores: number;
    frequency: number;
    temperature?: number;
  };
  memory: {
    total: number;
    used: number;
    available: number;
    cached: number;
    usage: number;
  };
  disk: {
    total: number;
    used: number;
    available: number;
    usage: number;
    iops: number;
  };
  network: {
    bytesIn: number;
    bytesOut: number;
    packetsIn: number;
    packetsOut: number;
    latency: number;
  };
  services: {
    api: 'healthy' | 'warning' | 'critical';
    database: 'healthy' | 'warning' | 'critical';
    cache: 'healthy' | 'warning' | 'critical';
    queue: 'healthy' | 'warning' | 'critical';
  };
}

export interface ApplicationMetrics {
  timestamp: string;
  requests: {
    total: number;
    success: number;
    errors: number;
    averageResponseTime: number;
  };
  connections: {
    active: number;
    total: number;
    websockets: number;
  };
  cache: {
    hits: number;
    misses: number;
    hitRate: number;
  };
  queue: {
    pending: number;
    processing: number;
    failed: number;
  };
}

export interface SecurityMetrics {
  timestamp: string;
  authentication: {
    successfulLogins: number;
    failedAttempts: number;
    blockedIPs: number;
  };
  api: {
    rateLimitViolations: number;
    suspiciousRequests: number;
    blockedRequests: number;
  };
  threats: {
    detectedAttacks: number;
    blockedAttempts: number;
    alertLevel: 'low' | 'medium' | 'high' | 'critical';
  };
}

export interface SystemAlert {
  id: string;
  type: 'system' | 'security' | 'performance' | 'business';
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  timestamp: string;
  source: string;
  resolved: boolean;
  resolvedAt?: string;
  resolvedBy?: string;
  metadata?: Record<string, any>;
}

class MonitoringService {
  private eventSource: EventSource | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  // Récupérer les métriques système actuelles
  async getSystemMetrics(): Promise<SystemHealthMetrics> {
    console.log('📊 Fetching system health metrics...');
    return apiService.get<SystemHealthMetrics>(`${API_CONFIG.ENDPOINTS.MONITORING}/system/metrics`);
  }

  // Récupérer les métriques applicatives
  async getApplicationMetrics(): Promise<ApplicationMetrics> {
    console.log('📈 Fetching application metrics...');
    return apiService.get<ApplicationMetrics>(`${API_CONFIG.ENDPOINTS.MONITORING}/application/metrics`);
  }

  // Récupérer les métriques de sécurité
  async getSecurityMetrics(): Promise<SecurityMetrics> {
    console.log('🔒 Fetching security metrics...');
    return apiService.get<SecurityMetrics>(`${API_CONFIG.ENDPOINTS.MONITORING}/security/metrics`);
  }

  // Récupérer les alertes actives
  async getActiveAlerts(): Promise<SystemAlert[]> {
    console.log('🚨 Fetching active alerts...');
    return apiService.get<SystemAlert[]>(`${API_CONFIG.ENDPOINTS.MONITORING}/alerts/active`);
  }

  // Récupérer l'historique des alertes
  async getAlertsHistory(filters?: { 
    type?: string; 
    severity?: string; 
    startDate?: string; 
    endDate?: string; 
  }): Promise<SystemAlert[]> {
    console.log('📚 Fetching alerts history...');
    const queryParams = filters ? `?${new URLSearchParams(filters).toString()}` : '';
    return apiService.get<SystemAlert[]>(`${API_CONFIG.ENDPOINTS.MONITORING}/alerts/history${queryParams}`);
  }

  // Marquer une alerte comme résolue
  async resolveAlert(alertId: string, resolvedBy: string): Promise<void> {
    console.log('✅ Resolving alert:', alertId);
    return apiService.patch(`${API_CONFIG.ENDPOINTS.MONITORING}/alerts/${alertId}/resolve`, {
      resolvedBy,
      resolvedAt: new Date().toISOString()
    });
  }

  // Health check global du système
  async getSystemHealth(): Promise<{
    status: 'healthy' | 'degraded' | 'critical';
    services: Record<string, 'healthy' | 'warning' | 'critical'>;
    uptime: number;
    version: string;
  }> {
    console.log('💚 Checking system health...');
    return apiService.get(`${API_CONFIG.ENDPOINTS.MONITORING}/health`);
  }

  // Connexion en temps réel aux métriques via Server-Sent Events
  connectRealTimeMetrics(onMetricsUpdate: (metrics: SystemHealthMetrics) => void, onError?: (error: Event) => void) {
    if (this.eventSource) {
      this.eventSource.close();
    }

    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.API_VERSION}${API_CONFIG.ENDPOINTS.MONITORING}/realtime/metrics`;
    console.log('🔄 Connecting to real-time metrics:', url);

    this.eventSource = new EventSource(url, {
      withCredentials: true
    });

    this.eventSource.onmessage = (event) => {
      try {
        const metrics = JSON.parse(event.data) as SystemHealthMetrics;
        onMetricsUpdate(metrics);
        this.reconnectAttempts = 0; // Reset on successful connection
      } catch (error) {
        console.error('❌ Error parsing metrics data:', error);
      }
    };

    this.eventSource.onerror = (error) => {
      console.error('❌ Real-time metrics connection error:', error);
      
      if (onError) {
        onError(error);
      }

      // Tentative de reconnexion automatique
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
        
        console.log(`🔄 Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        
        setTimeout(() => {
          this.connectRealTimeMetrics(onMetricsUpdate, onError);
        }, delay);
      }
    };

    this.eventSource.onopen = () => {
      console.log('✅ Real-time metrics connection established');
      this.reconnectAttempts = 0;
    };
  }

  // Déconnecter le flux temps réel
  disconnectRealTimeMetrics() {
    if (this.eventSource) {
      console.log('🔌 Disconnecting real-time metrics...');
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  // Exporter les métriques
  async exportMetrics(format: 'json' | 'csv' | 'pdf', timeRange: string): Promise<Blob> {
    console.log(`📊 Exporting metrics as ${format} for period: ${timeRange}`);
    const response = await apiService.get(`${API_CONFIG.ENDPOINTS.MONITORING}/export/${format}?timeRange=${timeRange}`);
    return new Blob([JSON.stringify(response)], { type: `application/${format}` });
  }
}

export const monitoringService = new MonitoringService();
