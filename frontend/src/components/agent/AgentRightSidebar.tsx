
import React from 'react';
import { User, PhoneCall, FileText, Star, CheckCircle, ArrowUp, Clock, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AutoDialerPanel from '@/components/agent/AutoDialerPanel';
import KnowledgeBasePanel from '@/components/agent/KnowledgeBasePanel';
import { Conversation, KnowledgeBase, Campaign, AutoDialerStats, CurrentCall } from '@/types/agent';

interface AgentRightSidebarProps {
  selectedConversation: Conversation;
  activeRightTab: string;
  setActiveRightTab: (tab: string) => void;
  knowledgeBase: KnowledgeBase[];
  isAutoDialerActive: boolean;
  currentCampaign: string | null;
  setCurrentCampaign: (campaign: string | null) => void;
  autoDialerStats: AutoDialerStats;
  campaigns: Campaign[];
  currentCall: CurrentCall | null;
  callDuration: number;
  handleStartAutoDialer: () => void;
  handleStopAutoDialer: () => void;
  formatDuration: (seconds: number) => string;
  kbSearchTerm: string;
  setKbSearchTerm: (term: string) => void;
  selectedKbCategory: string;
  setSelectedKbCategory: (category: string) => void;
  handleResolveConversation: () => void;
  handleEscalateConversation: () => void;
  getTierColor: (tier: string) => string;
}

const AgentRightSidebar: React.FC<AgentRightSidebarProps> = ({
  selectedConversation,
  activeRightTab,
  setActiveRightTab,
  knowledgeBase,
  isAutoDialerActive,
  currentCampaign,
  setCurrentCampaign,
  autoDialerStats,
  campaigns,
  currentCall,
  callDuration,
  handleStartAutoDialer,
  handleStopAutoDialer,
  formatDuration,
  kbSearchTerm,
  setKbSearchTerm,
  selectedKbCategory,
  setSelectedKbCategory,
  handleResolveConversation,
  handleEscalateConversation,
  getTierColor
}) => {
  return (
    <div className="w-80 bg-card border-l border-border flex flex-col" style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}>
      {/* Tab Navigation */}
      <div className="border-b border-border p-4" style={{ borderColor: '#333333' }}>
        <div className="grid grid-cols-3 gap-1">
          {[
            { id: 'context', label: 'Client', icon: User },
            { id: 'dialer', label: 'Dialer', icon: PhoneCall },
            { id: 'knowledge', label: 'Knowledge', icon: FileText }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveRightTab(tab.id)}
              className={`px-2 py-2 text-small rounded-lg font-medium flex flex-col items-center space-y-1 transition-colors ${
                activeRightTab === tab.id 
                  ? 'text-black' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
              style={activeRightTab === tab.id ? { backgroundColor: '#00d084', color: '#000000' } : {}}
            >
              <tab.icon className="w-4 h-4" />
              <span className="text-micro">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Client Context Tab */}
        {activeRightTab === 'context' && (
          <div className="p-4 space-y-6">
            {/* Customer Information */}
            <div>
              <h3 className="text-h3 mb-3 flex items-center text-foreground">
                <User className="w-4 h-4 mr-2" />
                Informations Client
              </h3>
              <div className="card-premium p-4 space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">{selectedConversation.avatar}</div>
                  <div>
                    <h4 className="text-body font-medium text-foreground">{selectedConversation.client}</h4>
                    <p className="text-small text-muted-foreground">{selectedConversation.company}</p>
                    <Badge className={getTierColor(selectedConversation.tier)} variant="outline">
                      {selectedConversation.tier}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-small">
                  <div>
                    <span className="text-muted-foreground">Interactions:</span>
                    <div className="font-medium text-foreground">47 total</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Satisfaction:</span>
                    <div className="flex items-center">
                      <Star className="w-3 h-3 text-yellow-400 fill-current mr-1" />
                      <span className="font-medium text-foreground">4.8</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Client depuis:</span>
                    <div className="font-medium text-foreground">3 ans</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Valeur:</span>
                    <div className="font-medium" style={{ color: '#00d084' }}>€45,000</div>
                  </div>
                </div>

                <div className="pt-3 border-t" style={{ borderColor: '#333333' }}>
                  <div className="text-small">
                    <span className="text-muted-foreground">Préférences:</span>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="outline" className="text-micro">📧 Email préféré</Badge>
                      <Badge variant="outline" className="text-micro">🇫🇷 Français</Badge>
                      <Badge variant="outline" className="text-micro">🕘 9h-18h</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div>
              <h3 className="text-h3 mb-3 text-foreground">Actions Rapides</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: CheckCircle, label: 'Résolu', color: 'primary', action: handleResolveConversation },
                  { icon: ArrowUp, label: 'Escalader', color: 'secondary', action: handleEscalateConversation },
                  { icon: Clock, label: 'Programmer', color: 'secondary', action: () => console.log('Schedule') },
                  { icon: FileText, label: 'Ticket', color: 'secondary', action: () => console.log('Create ticket') }
                ].map((action, index) => (
                  <Button
                    key={index}
                    onClick={action.action}
                    variant={action.color === 'primary' ? 'default' : 'outline'}
                    className="h-auto p-3 flex flex-col items-center space-y-1 animate-button-hover"
                    style={action.color === 'primary' ? { backgroundColor: '#00d084', color: '#000000' } : {}}
                  >
                    <action.icon className="w-4 h-4" />
                    <span className="text-micro">{action.label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Suggested Articles */}
            <div>
              <h3 className="text-h3 mb-3 flex items-center text-foreground">
                <FileText className="w-4 h-4 mr-2" />
                Articles Suggérés
              </h3>
              <div className="space-y-2">
                {knowledgeBase.slice(0, 3).map((article) => (
                  <div key={article.id} className="card-premium p-3 cursor-pointer">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="text-small font-medium line-clamp-2 text-foreground">{article.title}</h4>
                      <Badge className="ml-2 text-micro" style={{ backgroundColor: 'rgba(0, 208, 132, 0.1)', color: '#00d084' }}>
                        {article.relevance}%
                      </Badge>
                    </div>
                    <p className="text-micro text-muted-foreground mb-2 line-clamp-2">{article.content}</p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-micro">{article.category}</Badge>
                      <div className="flex space-x-1 text-micro text-muted-foreground">
                        <Eye className="w-3 h-3" />
                        <span>{article.views}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Auto-Dialer Tab */}
        {activeRightTab === 'dialer' && (
          <AutoDialerPanel
            isAutoDialerActive={isAutoDialerActive}
            currentCampaign={currentCampaign}
            setCurrentCampaign={setCurrentCampaign}
            autoDialerStats={autoDialerStats}
            campaigns={campaigns}
            currentCall={currentCall}
            callDuration={callDuration}
            handleStartAutoDialer={handleStartAutoDialer}
            handleStopAutoDialer={handleStopAutoDialer}
            formatDuration={formatDuration}
          />
        )}

        {/* Knowledge Base Tab */}
        {activeRightTab === 'knowledge' && (
          <KnowledgeBasePanel
            kbSearchTerm={kbSearchTerm}
            setKbSearchTerm={setKbSearchTerm}
            selectedKbCategory={selectedKbCategory}
            setSelectedKbCategory={setSelectedKbCategory}
            knowledgeBase={knowledgeBase}
          />
        )}
      </div>
    </div>
  );
};

export default AgentRightSidebar;
