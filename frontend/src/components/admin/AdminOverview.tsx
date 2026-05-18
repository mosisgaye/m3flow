
import React from 'react';
import SystemMetricsKPIs from './SystemMetricsKPIs';
import ResourceMonitoring from './ResourceMonitoring';
import { SystemMetrics, ResourceMetrics } from '@/types/admin';

interface AdminOverviewProps {
  systemMetrics: SystemMetrics;
  resourceMetrics: ResourceMetrics;
}

const AdminOverview = ({ systemMetrics, resourceMetrics }: AdminOverviewProps) => {
  return (
    <>
      <SystemMetricsKPIs metrics={systemMetrics} />
      <ResourceMonitoring metrics={resourceMetrics} />
      
      <div className="text-center py-8 text-gray-400">
        <p>Additional admin overview features coming soon...</p>
        <p className="text-sm mt-2">Use the sidebar to navigate to other admin sections</p>
      </div>
    </>
  );
};

export default AdminOverview;
