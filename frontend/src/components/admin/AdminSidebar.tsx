import React, { useState } from 'react';
import { 
  BarChart3, Building2, Users, Phone, BookOpen, 
  Settings, Shield, TrendingUp, Cog, Menu, X,
  Database, AlertCircle, Globe, Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const AdminSidebar = ({ activeTab, setActiveTab }: AdminSidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { 
      id: 'overview', 
      label: 'Vue d\'ensemble', 
      icon: BarChart3,
      description: 'Tableau de bord principal'
    },
    { 
      id: 'organizations', 
      label: 'Organisations', 
      icon: Building2,
      description: 'Gestion des organisations'
    },
    { 
      id: 'users', 
      label: 'Utilisateurs', 
      icon: Users,
      description: 'Gestion des utilisateurs'
    },
    { 
      id: 'campaigns', 
      label: 'Campagnes', 
      icon: Phone,
      description: 'Campagnes d\'appels'
    },
    { 
      id: 'metrics', 
      label: 'Métriques', 
      icon: BarChart3,
      description: 'KPIs système'
    },
    { 
      id: 'monitoring', 
      label: 'Surveillance', 
      icon: Activity,
      description: 'Surveillance système'
    },
    { 
      id: 'settings', 
      label: 'Paramètres Globaux', 
      icon: Settings,
      description: 'Configuration système'
    },
    { 
      id: 'security', 
      label: 'Sécurité', 
      icon: Shield,
      description: 'Logs et sécurité'
    }
  ];

  const getItemCount = (itemId: string) => {
    switch (itemId) {
      case 'users': return 1247;
      case 'organizations': return 31;
      case 'campaigns': return 12;
      case 'security': return 3;
      default: return null;
    }
  };

  const getItemStatus = (itemId: string) => {
    switch (itemId) {
      case 'system': return 'warning';
      case 'security': return 'alert';
      default: return null;
    }
  };

  return (
    <div className={`sidebar-premium h-screen transition-all duration-300 flex flex-col ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Header */}
      <div className="p-4 border-b border-muted">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-primary-foreground" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-premium-primary">Admin Panel</h2>
                <p className="text-xs text-premium-tertiary">Contrôle total</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-premium-tertiary hover:text-premium-primary hover:bg-secondary"
          >
            {isCollapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 p-3 overflow-y-auto">
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const count = getItemCount(item.id);
            const status = getItemStatus(item.id);
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full group relative flex items-center sidebar-item ${
                  isCollapsed ? 'justify-center px-2' : 'justify-start px-3'
                } py-3 rounded-lg text-left transition-all duration-200 ${
                  isActive ? 'active' : ''
                }`}
                title={isCollapsed ? item.label : ''}
              >
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <div className="relative flex-shrink-0">
                    <Icon className={`w-5 h-5 ${
                      isActive ? 'text-premium-accent' : 'text-premium-tertiary group-hover:text-premium-primary'
                    }`} />
                    {status && (
                      <div className={`absolute -top-1 -right-1 status-dot ${
                        status === 'alert' ? 'error' : 'warning'
                      } animate-pulse`}></div>
                    )}
                  </div>
                  
                  {!isCollapsed && (
                    <>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-medium truncate ${
                            isActive ? 'text-premium-accent' : 'text-premium-secondary group-hover:text-premium-primary'
                          }`}>
                            {item.label}
                          </span>
                          {count && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              isActive 
                                ? 'badge-premium-success' 
                                : 'bg-muted text-premium-tertiary group-hover:bg-secondary'
                            }`}>
                              {count > 1000 ? `${(count/1000).toFixed(1)}k` : count}
                            </span>
                          )}
                        </div>
                        <p className={`text-xs mt-0.5 truncate ${
                          isActive ? 'text-premium-accent/70' : 'text-premium-disabled group-hover:text-premium-tertiary'
                        }`}>
                          {item.description}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-muted">
        {!isCollapsed ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-premium-tertiary">Status Système:</span>
              <div className="flex items-center space-x-1">
                <div className="status-dot online"></div>
                <span className="text-premium-accent">Opérationnel</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-premium-tertiary">Charge:</span>
              <span className="text-premium-warning">67%</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="status-dot online"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSidebar;
