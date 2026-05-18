
import React from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import AdminTabContent from '@/components/admin/AdminTabContent';
import { useAdminDashboardState } from '@/hooks/useAdminDashboardState';

const AdminDashboard = () => {
  const {
    activeTab,
    setActiveTab,
    lastUpdate,
    systemStatus,
    systemMetrics,
    resourceMetrics
  } = useAdminDashboardState();

  return (
    <AdminLayout
      systemMetrics={systemMetrics}
      resourceMetrics={resourceMetrics}
      systemStatus={systemStatus}
      lastUpdate={lastUpdate}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
    >
      <AdminTabContent
        activeTab={activeTab}
        systemMetrics={systemMetrics}
        resourceMetrics={resourceMetrics}
      />
    </AdminLayout>
  );
};

export default AdminDashboard;
