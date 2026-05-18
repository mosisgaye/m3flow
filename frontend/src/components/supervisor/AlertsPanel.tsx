
import React from 'react';
import { AlertTriangle, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface Alert {
  id: number;
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'info';
  message: string;
  agent?: string;
  client?: string;
  time: string;
  action: string;
  autoAction: boolean;
}

interface AlertsPanelProps {
  alerts: Alert[];
}

const AlertsPanel: React.FC<AlertsPanelProps> = ({ alerts }) => {
  const getSeverityStyles = (severity: string) => {
    switch(severity) {
      case 'critical': return {
        bg: 'bg-[#ef4444]/10',
        border: 'border-l-[#ef4444]',
        badge: 'bg-[#ef4444] text-[#ffffff]',
        icon: 'text-[#ef4444]'
      };
      case 'high': return {
        bg: 'bg-[#f59e0b]/10',
        border: 'border-l-[#f59e0b]',
        badge: 'bg-[#f59e0b] text-[#000000]',
        icon: 'text-[#f59e0b]'
      };
      case 'medium': return {
        bg: 'bg-[#f59e0b]/10',
        border: 'border-l-[#f59e0b]',
        badge: 'bg-[#f59e0b] text-[#000000]',
        icon: 'text-[#f59e0b]'
      };
      case 'info': return {
        bg: 'bg-[#3b82f6]/10',
        border: 'border-l-[#3b82f6]',
        badge: 'bg-[#3b82f6] text-[#ffffff]',
        icon: 'text-[#3b82f6]'
      };
      default: return {
        bg: 'bg-[#888888]/10',
        border: 'border-l-[#888888]',
        badge: 'bg-[#888888] text-[#ffffff]',
        icon: 'text-[#888888]'
      };
    }
  };

  return (
    <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-[#f59e0b]" />
            <span className="text-[#ffffff]">Alertes Critiques ({alerts.length})</span>
          </div>
          <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#888888] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
            <Settings className="w-3 h-3" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.map((alert) => {
            const styles = getSeverityStyles(alert.severity);
            return (
              <div 
                key={alert.id} 
                className={`p-3 rounded-lg border-l-4 transition-all duration-200 hover:transform hover:-translate-y-0.5 ${styles.bg} ${styles.border} border border-[#2a2a2a]`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className={`w-4 h-4 mt-0.5 ${styles.icon}`} />
                    <p className="text-sm font-medium text-[#ffffff]">{alert.message}</p>
                  </div>
                  <Badge 
                    className={`text-xs font-medium ${styles.badge} border-none`}
                  >
                    {alert.severity}
                  </Badge>
                </div>
                
                {alert.agent && (
                  <p className="text-xs text-[#a0a0a0] mb-1 ml-6">
                    Agent: {alert.agent}
                  </p>
                )}
                
                <div className="flex justify-between items-center text-xs ml-6">
                  <span className="text-[#888888]">{alert.time}</span>
                  <div className="flex space-x-1">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className={`text-xs py-1 px-2 font-medium transition-all duration-200 ${
                        alert.severity === 'critical' 
                          ? 'bg-[#ef4444] text-[#ffffff] border-[#ef4444] hover:bg-[#dc2626] hover:border-[#dc2626]'
                          : 'bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#00d084] hover:text-[#000000] hover:border-[#00d084]'
                      }`}
                    >
                      {alert.action}
                    </Button>
                    {alert.autoAction && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-xs py-1 px-2 bg-transparent border-[#333333] text-[#3b82f6] hover:bg-[#3b82f6]/20 hover:border-[#3b82f6] transition-all duration-200"
                      >
                        Auto
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default AlertsPanel;
