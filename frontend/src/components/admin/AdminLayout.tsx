
import React from 'react';
import AdminHeader from './AdminHeader';
import AdminSidebar from './AdminSidebar';

interface AdminLayoutProps {
  children: React.ReactNode;
  systemMetrics: any;
  resourceMetrics: any;
  systemStatus: 'operational' | 'degraded' | 'down';
  lastUpdate: Date;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const AdminLayout = ({ 
  children, 
  systemMetrics, 
  resourceMetrics, 
  systemStatus, 
  lastUpdate,
  activeTab,
  setActiveTab 
}: AdminLayoutProps) => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col lg:flex-row animate-premium-fade-in">
      {/* Sidebar - Hidden on mobile, overlay on tablet, sidebar on desktop */}
      <div className="lg:w-64 lg:flex-shrink-0">
        <AdminSidebar 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
      </div>
      
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          systemMetrics={systemMetrics}
          resourceMetrics={resourceMetrics}
          systemStatus={systemStatus}
          lastUpdate={lastUpdate}
        />
        
        <div className="flex-1 p-3 sm:p-4 lg:p-6 overflow-x-auto">
          <div className="animate-premium-slide-up">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
