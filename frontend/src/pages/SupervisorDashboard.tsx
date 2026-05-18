
import React from 'react';
import SupervisorHeader from '@/components/supervisor/SupervisorHeader';
import SupervisorNavigation from '@/components/supervisor/SupervisorNavigation';
import SupervisorKPIs from '@/components/supervisor/SupervisorKPIs';
import TeamPerformance from '@/components/supervisor/TeamPerformance';
import AlertsPanel from '@/components/supervisor/AlertsPanel';
import ActiveConversations from '@/components/supervisor/ActiveConversations';
import KnowledgeBaseAnalytics from '@/components/supervisor/KnowledgeBaseAnalytics';
import CampaignKPIs from '@/components/supervisor/CampaignKPIs';
import CampaignManagement from '@/components/supervisor/CampaignManagement';
import CampaignMonitoring from '@/components/supervisor/CampaignMonitoring';
import { useSupervisorDashboardState } from '@/hooks/useSupervisorDashboardState';

const SupervisorDashboard = () => {
  const {
    timeFilter,
    setTimeFilter,
    selectedAgent,
    setSelectedAgent,
    alertsCount,
    activeTab,
    setActiveTab,
    lastUpdate,
    kpis,
    agents,
    conversations,
    alerts,
    campaigns,
    knowledgeBase
  } = useSupervisorDashboardState();

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <SupervisorHeader
        timeFilter={timeFilter}
        setTimeFilter={setTimeFilter}
        alertsCount={alertsCount}
        lastUpdate={lastUpdate}
        kpis={kpis}
      />

      <SupervisorNavigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <div className="p-6">
        {activeTab === 'overview' && (
          <>
            <SupervisorKPIs kpis={kpis} />

            <div className="grid grid-cols-3 gap-6 mb-6">
              <div className="col-span-2">
                <TeamPerformance
                  agents={agents}
                  selectedAgent={selectedAgent}
                  setSelectedAgent={setSelectedAgent}
                />
              </div>

              <div>
                <AlertsPanel alerts={alerts} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <ActiveConversations conversations={conversations} />
              <KnowledgeBaseAnalytics knowledgeBase={knowledgeBase} />
            </div>
          </>
        )}

        {activeTab === 'campaigns' && (
          <div className="space-y-6">
            <CampaignKPIs />
            <CampaignManagement campaigns={campaigns} />
            <CampaignMonitoring />
          </div>
        )}
      </div>
    </div>
  );
};

export default SupervisorDashboard;
