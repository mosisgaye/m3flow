
import React from 'react';
import { MessageCircle, Phone, Mail, Eye, GitBranch, Share, Filter, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface Conversation {
  id: number;
  client: string;
  clientType: string;
  agent: string;
  channel: 'phone' | 'chat' | 'email';
  priority: 'urgent' | 'high' | 'normal';
  duration: string;
  status: string;
  subject: string;
  lastActivity: string;
  slaRemaining: string;
  tier: string;
}

interface ActiveConversationsProps {
  conversations: Conversation[];
}

const ActiveConversations: React.FC<ActiveConversationsProps> = ({ conversations }) => {
  const getPriorityStyles = (priority: string) => {
    switch(priority) {
      case 'urgent': return 'bg-[#ef4444] text-[#ffffff]';
      case 'high': return 'bg-[#f59e0b] text-[#000000]';
      case 'normal': return 'bg-[#00d084] text-[#000000]';
      default: return 'bg-[#666666] text-[#ffffff]';
    }
  };

  const getChannelIcon = (channel: string) => {
    const iconProps = { className: "w-4 h-4" };
    switch(channel) {
      case 'phone': return <Phone {...iconProps} className="w-4 h-4 text-[#00d084]" />;
      case 'chat': return <MessageCircle {...iconProps} className="w-4 h-4 text-[#3b82f6]" />;
      case 'email': return <Mail {...iconProps} className="w-4 h-4 text-[#8b5cf6]" />;
      default: return <MessageCircle {...iconProps} className="w-4 h-4 text-[#888888]" />;
    }
  };

  return (
    <Card className="bg-[#1a1a1a] border-[#2a2a2a]">
      <CardHeader>
        <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center">
            <MessageCircle className="w-4 h-4 lg:w-5 lg:h-5 mr-2 flex-shrink-0 text-[#00d084]" />
            <span className="truncate text-[#ffffff]">Conversations en Cours ({conversations.length})</span>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
              <Filter className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Filtrer</span>
            </Button>
            <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {conversations.map((conv) => (
            <div key={conv.id} className="p-3 bg-[#202020] rounded-lg border border-[#2a2a2a] hover:border-[#00d084] hover:transform hover:-translate-y-0.5 transition-all duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                <div className="flex items-center space-x-2 min-w-0 flex-1">
                  <h4 className="font-medium truncate text-[#ffffff]">{conv.client}</h4>
                  <Badge variant="outline" className="text-xs whitespace-nowrap bg-[#333333] border-[#333333] text-[#a0a0a0]">
                    {conv.clientType}
                  </Badge>
                  <Badge 
                    className={`text-xs whitespace-nowrap font-medium ${getPriorityStyles(conv.priority)}`}
                  >
                    {conv.priority}
                  </Badge>
                </div>
                <div className="flex items-center space-x-1 flex-shrink-0">
                  {getChannelIcon(conv.channel)}
                </div>
              </div>
              
              <p className="text-sm text-[#a0a0a0] mb-2 line-clamp-2">{conv.subject}</p>
              
              <div className="flex flex-col sm:flex-row justify-between text-xs text-[#888888] gap-1">
                <span className="truncate">Agent: <span className="text-[#a0a0a0]">{conv.agent}</span></span>
                <span className="whitespace-nowrap">Durée: <span className="text-[#a0a0a0]">{conv.duration}</span></span>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-between text-xs text-[#888888] mt-1 gap-1">
                <span className="whitespace-nowrap">SLA: <span className="text-[#f59e0b]">{conv.slaRemaining}</span></span>
                <span className="truncate">Activité: <span className="text-[#a0a0a0]">{conv.lastActivity}</span></span>
              </div>
              
              <div className="flex flex-wrap gap-1 mt-2">
                <Button variant="outline" size="sm" className="text-xs flex-1 sm:flex-initial bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#00d084] hover:text-[#000000] hover:border-[#00d084] transition-all duration-200">
                  <Eye className="w-3 h-3 mr-1" />
                  Voir
                </Button>
                <Button variant="outline" size="sm" className="text-xs flex-1 sm:flex-initial bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#00d084] hover:text-[#000000] hover:border-[#00d084] transition-all duration-200">
                  <GitBranch className="w-3 h-3 mr-1" />
                  Intervenir
                </Button>
                <Button variant="outline" size="sm" className="text-xs flex-1 sm:flex-initial bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#00d084] hover:text-[#000000] hover:border-[#00d084] transition-all duration-200">
                  <Share className="w-3 h-3 mr-1" />
                  Transférer
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ActiveConversations;
