
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Shield, 
  Server, 
  Zap,
  X
} from 'lucide-react';
import { SystemAlert } from '@/services/monitoringService';

interface RealTimeAlertsProps {
  alerts: SystemAlert[];
  onResolveAlert: (alertId: string, resolvedBy: string) => Promise<void>;
  className?: string;
}

const RealTimeAlerts = ({ alerts, onResolveAlert, className }: RealTimeAlertsProps) => {
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'security': return Shield;
      case 'system': return Server;
      case 'performance': return Zap;
      default: return AlertTriangle;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500 text-white';
      case 'error': return 'bg-red-400 text-white';
      case 'warning': return 'bg-yellow-500 text-black';
      case 'info': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getSeverityBorderColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-red-500';
      case 'error': return 'border-red-400';
      case 'warning': return 'border-yellow-500';
      case 'info': return 'border-blue-500';
      default: return 'border-gray-500';
    }
  };

  const handleResolveAlert = async (alertId: string) => {
    try {
      await onResolveAlert(alertId, 'Administrateur'); // TODO: Utiliser l'utilisateur connecté
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - alertTime.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'À l\'instant';
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes}min`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `Il y a ${diffInHours}h`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `Il y a ${diffInDays}j`;
  };

  const activeAlerts = alerts.filter(alert => !alert.resolved);
  const criticalAlerts = activeAlerts.filter(alert => alert.severity === 'critical');
  const warningAlerts = activeAlerts.filter(alert => alert.severity === 'warning');

  return (
    <Card className={`bg-[#1a1a1a] border-[#2a2a2a] ${className}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
            <span>Alertes Système</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            {criticalAlerts.length > 0 && (
              <Badge className="bg-red-500 text-white animate-pulse">
                {criticalAlerts.length} Critique{criticalAlerts.length > 1 ? 's' : ''}
              </Badge>
            )}
            {warningAlerts.length > 0 && (
              <Badge className="bg-yellow-500 text-black">
                {warningAlerts.length} Attention
              </Badge>
            )}
            {activeAlerts.length === 0 && (
              <Badge className="bg-green-500 text-white">
                <CheckCircle className="w-3 h-3 mr-1" />
                Tout va bien
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {activeAlerts.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
              <p className="text-[#888888]">Aucune alerte active</p>
              <p className="text-xs text-[#666666] mt-1">Tous les systèmes fonctionnent normalement</p>
            </div>
          ) : (
            activeAlerts.map((alert) => {
              const AlertIcon = getAlertIcon(alert.type);
              
              return (
                <Alert 
                  key={alert.id}
                  className={`border-l-4 ${getSeverityBorderColor(alert.severity)} bg-[#202020] border-[#333333]`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <AlertIcon className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge className={`text-xs ${getSeverityColor(alert.severity)}`}>
                            {alert.severity.toUpperCase()}
                          </Badge>
                          <span className="text-xs text-[#888888]">{alert.source}</span>
                        </div>
                        <AlertDescription className="text-white text-sm">
                          {alert.message}
                        </AlertDescription>
                        <div className="flex items-center space-x-2 mt-2 text-xs text-[#888888]">
                          <Clock className="w-3 h-3" />
                          <span>{formatTimeAgo(alert.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleResolveAlert(alert.id)}
                      className="text-green-400 hover:text-green-300 hover:bg-green-400/10 ml-2"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </Alert>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RealTimeAlerts;
