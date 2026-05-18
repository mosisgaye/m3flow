
import React from 'react';
import AgentHeader from './AgentHeader';
import AgentSidebar from './AgentSidebar';
import ConversationsList from './ConversationsList';
import ConversationArea from './ConversationArea';
import EmptyConversationArea from './EmptyConversationArea';
import ContactsList from './ContactsList';
import KnowledgeBasePanel from './KnowledgeBasePanel';
import AgentRightSidebar from './AgentRightSidebar';
import SoftphoneWidget from './SoftphoneWidget';
import AutoDialerPanel from './AutoDialerPanel';
import RecordingControls from './RecordingControls';
import SpeechControls from './SpeechControls';
import RecordingAnalytics from './RecordingAnalytics';
import CallManagementPanel from './CallManagementPanel';
import { useAgentDashboard } from '@/hooks/useAgentDashboard';
import { useAgentDashboardHandlers } from '@/hooks/useAgentDashboardHandlers';
import { conversations, contacts, knowledgeBase, campaigns } from '@/data/agentMockData';
import { 
  getChannelIcon, 
  getChannelColor, 
  getPriorityColor, 
  getTierColor, 
  formatDuration 
} from '@/utils/agentDashboardUtils';

const AgentDashboardLayout = () => {
  const dashboardState = useAgentDashboard();
  const handlers = useAgentDashboardHandlers({
    ...dashboardState,
    campaigns
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <AgentHeader 
        agentStatus={dashboardState.agentStatus}
        setAgentStatus={dashboardState.setAgentStatus}
        notifications={dashboardState.notifications}
      />

      <div className="flex h-[calc(100vh-64px)]">
        {/* Nouveau Sidebar Premium */}
        <AgentSidebar 
          activeTab={dashboardState.activeMainTab}
          onTabChange={dashboardState.setActiveMainTab}
          conversationsCount={conversations.length}
          contactsCount={contacts.length}
          knowledgeCount={knowledgeBase.length}
        />

        {/* Main Content Area - Ajusté pour le nouveau sidebar */}
        <div className="flex-1 flex ml-16 bg-[#0a0a0a] text-white">
          {/* Left Content Panel - Largeur réduite */}
          <div className="w-80 border-r border-border p-4 space-y-4 overflow-y-auto" style={{ borderColor: '#333333' }}>
            {dashboardState.activeMainTab === 'conversations' && (
              <ConversationsList 
                conversations={conversations}
                selectedConversation={dashboardState.selectedConversation}
                setSelectedConversation={dashboardState.setSelectedConversation}
                conversationSearchTerm={dashboardState.conversationSearchTerm}
                setConversationSearchTerm={dashboardState.setConversationSearchTerm}
                conversationFilter={dashboardState.conversationFilter}
                setConversationFilter={dashboardState.setConversationFilter}
                channelFilter={dashboardState.channelFilter}
                setChannelFilter={dashboardState.setChannelFilter}
                getChannelIcon={getChannelIcon}
                getChannelColor={getChannelColor}
                getPriorityColor={getPriorityColor}
                getTierColor={getTierColor}
              />
            )}
            
            {dashboardState.activeMainTab === 'contacts' && (
              <ContactsList 
                contacts={contacts}
                contactSearchTerm={dashboardState.contactSearchTerm}
                setContactSearchTerm={dashboardState.setContactSearchTerm}
                selectedContactCategory={dashboardState.selectedContactCategory}
                setSelectedContactCategory={dashboardState.setSelectedContactCategory}
                setSelectedContact={dashboardState.setSelectedContact}
                setShowCallModal={dashboardState.setShowCallModal}
                setShowEmailModal={dashboardState.setShowEmailModal}
                getTierColor={getTierColor}
              />
            )}
            
            {dashboardState.activeMainTab === 'knowledge' && (
              <KnowledgeBasePanel 
                kbSearchTerm={dashboardState.kbSearchTerm}
                setKbSearchTerm={dashboardState.setKbSearchTerm}
                selectedKbCategory={dashboardState.selectedKbCategory}
                setSelectedKbCategory={dashboardState.setSelectedKbCategory}
                knowledgeBase={knowledgeBase}
              />
            )}
          </div>

          {/* Center - Conversation Area */}
          <div className="flex-1 flex flex-col">
            {dashboardState.selectedConversation ? (
              <ConversationArea
                selectedConversation={dashboardState.selectedConversation}
                getChannelIcon={getChannelIcon}
                getChannelColor={getChannelColor}
                getPriorityColor={getPriorityColor}
                getTierColor={getTierColor}
              />
            ) : (
              <EmptyConversationArea 
                onNewConversation={handlers.handleStartNewConversation}
              />
            )}
          </div>
        </div>

        {/* Right Sidebar - Inchangé */}
        <AgentRightSidebar 
          selectedConversation={dashboardState.selectedConversation || conversations[0]}
          activeRightTab={dashboardState.activeRightTab}
          setActiveRightTab={dashboardState.setActiveRightTab}
          knowledgeBase={knowledgeBase}
          isAutoDialerActive={dashboardState.isAutoDialerActive}
          currentCampaign={dashboardState.currentCampaign}
          setCurrentCampaign={dashboardState.setCurrentCampaign}
          autoDialerStats={dashboardState.autoDialerStats}
          campaigns={campaigns}
          currentCall={dashboardState.currentCall}
          callDuration={dashboardState.callDuration}
          handleStartAutoDialer={handlers.handleStartAutoDialer}
          handleStopAutoDialer={handlers.handleStopAutoDialer}
          formatDuration={formatDuration}
          kbSearchTerm={dashboardState.kbSearchTerm}
          setKbSearchTerm={dashboardState.setKbSearchTerm}
          selectedKbCategory={dashboardState.selectedKbCategory}
          setSelectedKbCategory={dashboardState.setSelectedKbCategory}
          handleResolveConversation={handlers.handleResolveConversation}
          handleEscalateConversation={handlers.handleEscalateConversation}
          getTierColor={getTierColor}
        />
      </div>
    </div>
  );
};

export default AgentDashboardLayout;
