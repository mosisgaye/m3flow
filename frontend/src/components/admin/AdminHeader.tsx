
import React from 'react';
import { Crown, BarChart3, RefreshCw, Settings, HelpCircle, LogOut, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SystemMetrics, ResourceMetrics } from '@/types/admin';

interface AdminHeaderProps {
  systemMetrics: SystemMetrics;
  resourceMetrics: ResourceMetrics;
  systemStatus: 'operational' | 'degraded' | 'down';
  lastUpdate: Date;
}

const AdminHeader = ({ systemMetrics, resourceMetrics, systemStatus, lastUpdate }: AdminHeaderProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'text-premium-accent';
      case 'degraded': return 'text-premium-warning';
      case 'down': return 'text-premium-danger';
      default: return 'text-premium-tertiary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'operational': return 'Système Opérationnel';
      case 'degraded': return 'Système Dégradé';
      case 'down': return 'Système Hors Service';
      default: return 'Statut Inconnu';
    }
  };

  const hasAlerts = resourceMetrics.cpu.usage > 80 || resourceMetrics.memory.usage > 80 || resourceMetrics.disk.usage > 80;

  return (
    <header className="admin-header px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <h1 className="text-xl font-bold flex items-center text-premium-primary">
                <Crown className="w-6 h-6 mr-2 text-premium-accent" />
                Administration
              </h1>
              {hasAlerts && (
                <div className="absolute -top-1 -right-1">
                  <AlertTriangle className="w-4 h-4 text-premium-danger animate-pulse" />
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Badge className="badge-premium-admin border text-xs px-3 py-1">
                ADMIN
              </Badge>
              <Badge className="badge-premium-info border text-xs">
                PROD
              </Badge>
            </div>
          </div>
          
          {/* System Status Indicators */}
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg card-premium">
              <div className={`status-dot ${systemStatus === 'operational' ? 'online' : 
                systemStatus === 'degraded' ? 'warning' : 'error'}`}></div>
              <span className={getStatusColor(systemStatus)}>
                {getStatusText(systemStatus)}
              </span>
            </div>
            
            <div className="flex items-center space-x-4 text-xs text-premium-tertiary">
              <div className="flex items-center space-x-1">
                <span>Utilisateurs:</span>
                <span className="text-premium-accent font-medium">{systemMetrics.totalUsers.value.toLocaleString()}</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <span>Orgs:</span>
                <span className="text-premium-accent font-medium">{systemMetrics.activeOrganizations.value}</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <span>API 24h:</span>
                <span className="text-premium-accent font-medium">{(systemMetrics.apiCalls24h.value / 1000).toFixed(1)}K</span>
              </div>
              
              <div className="flex items-center space-x-1">
                <span>Uptime:</span>
                <span className="text-premium-accent font-medium">99.9%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Resource Metrics & Actions */}
        <div className="flex items-center space-x-6">
          {/* Quick Resource Status */}
          <div className="flex items-center space-x-4 text-sm">
            <div className="text-premium-tertiary flex items-center space-x-2">
              <span>Charge:</span>
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  <span className="text-xs">CPU</span>
                  <span className={`font-medium ${
                    resourceMetrics.cpu.usage > 85 ? 'text-premium-danger' : 
                    resourceMetrics.cpu.usage > 70 ? 'text-premium-warning' : 'text-premium-accent'
                  }`}>
                    {resourceMetrics.cpu.usage}%
                  </span>
                </div>
                
                <div className="flex items-center space-x-1">
                  <span className="text-xs">RAM</span>
                  <span className={`font-medium ${
                    resourceMetrics.memory.usage > 85 ? 'text-premium-danger' : 
                    resourceMetrics.memory.usage > 70 ? 'text-premium-warning' : 'text-premium-accent'
                  }`}>
                    {resourceMetrics.memory.usage}%
                  </span>
                </div>
                
                <div className="flex items-center space-x-1">
                  <span className="text-xs">DISK</span>
                  <span className={`font-medium ${
                    resourceMetrics.disk.usage > 85 ? 'text-premium-danger' : 
                    resourceMetrics.disk.usage > 70 ? 'text-premium-warning' : 'text-premium-accent'
                  }`}>
                    {resourceMetrics.disk.usage}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <Button 
              size="sm" 
              variant="outline" 
              className="btn-premium-secondary animate-premium-scale"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualiser
            </Button>
            
            <Button 
              size="sm" 
              variant="outline" 
              className="btn-premium-secondary animate-premium-scale"
            >
              <Settings className="w-4 h-4 mr-2" />
              Paramètres
            </Button>
            
            <Button 
              size="sm" 
              variant="outline" 
              className="btn-premium-secondary animate-premium-scale"
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Aide
            </Button>

            <div className="w-px h-6 bg-border mx-2"></div>

            <Button 
              onClick={() => window.location.href = '/'}
              variant="outline"
              size="sm"
              className="btn-premium-danger animate-premium-scale"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>

          {/* Last Update */}
          <div className="text-xs text-premium-disabled border-l border-border pl-4">
            <div>Dernière MAJ:</div>
            <div className="text-premium-tertiary font-mono">{lastUpdate.toLocaleTimeString()}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
