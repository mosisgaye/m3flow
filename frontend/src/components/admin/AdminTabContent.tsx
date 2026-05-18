
import React from 'react';
import AdminOverview from './AdminOverview';
import SystemMetricsKPIs from './SystemMetricsKPIs';
import ResourceMonitoring from './ResourceMonitoring';
import UsersManagement from './UsersManagement';
import OrganizationsManagement from './OrganizationsManagement';
import CampaignManagement from './CampaignManagement';
import SystemSurveillance from './SystemSurveillance';
import GlobalSettings from './GlobalSettings';
import { SystemMetrics, ResourceMetrics } from '@/types/admin';

interface AdminTabContentProps {
  activeTab: string;
  systemMetrics: SystemMetrics;
  resourceMetrics: ResourceMetrics;
}

const AdminTabContent = ({ activeTab, systemMetrics, resourceMetrics }: AdminTabContentProps) => {
  switch (activeTab) {
    case 'overview':
      return <AdminOverview systemMetrics={systemMetrics} resourceMetrics={resourceMetrics} />;
    case 'users':
      return <UsersManagement />;
    case 'organizations':
      return <OrganizationsManagement />;
    case 'campaigns':
      return <CampaignManagement />;
    case 'metrics':
      return <SystemMetricsKPIs metrics={systemMetrics} />;
    case 'monitoring':
      return <SystemSurveillance />;
    case 'settings':
      return <GlobalSettings />;
    case 'security':
      return (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Sécurité et Audit
          </h3>
          <p className="text-gray-500">
            Cette section sera implémentée dans la prochaine itération
          </p>
        </div>
      );
    default:
      return <AdminOverview systemMetrics={systemMetrics} resourceMetrics={resourceMetrics} />;
  }
};

export default AdminTabContent;
