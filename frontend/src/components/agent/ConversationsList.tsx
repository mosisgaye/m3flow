
import React from 'react';
import { Search, Filter, MessageCircle, MoreVertical } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Conversation } from '@/types/agent';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ConversationsListProps {
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  setSelectedConversation: (conv: Conversation) => void;
  conversationSearchTerm: string;
  setConversationSearchTerm: (term: string) => void;
  conversationFilter: string;
  setConversationFilter: (filter: string) => void;
  channelFilter: string;
  setChannelFilter: (filter: string) => void;
  getChannelIcon: (channel: string) => JSX.Element;
  getChannelColor: (channel: string) => string;
  getPriorityColor: (priority: string) => string;
  getTierColor: (tier: string) => string;
}

const ConversationsList: React.FC<ConversationsListProps> = ({
  conversations,
  selectedConversation,
  setSelectedConversation,
  conversationSearchTerm,
  setConversationSearchTerm,
  conversationFilter,
  setConversationFilter,
  channelFilter,
  setChannelFilter,
  getChannelIcon,
  getChannelColor,
  getPriorityColor,
  getTierColor
}) => {
  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.client.toLowerCase().includes(conversationSearchTerm.toLowerCase()) ||
                         conv.lastMessage.toLowerCase().includes(conversationSearchTerm.toLowerCase()) ||
                         conv.company.toLowerCase().includes(conversationSearchTerm.toLowerCase());
    
    const matchesFilter = conversationFilter === 'all' || 
                         (conversationFilter === 'active' && conv.status === 'active') ||
                         (conversationFilter === 'waiting' && conv.status === 'waiting') ||
                         (conversationFilter === 'resolved' && conv.status === 'resolved') ||
                         (conversationFilter === 'mine' && conv.assignedAgent === 'current-agent');
    
    const matchesChannel = channelFilter === 'all' || conv.channel === channelFilter;
    
    return matchesSearch && matchesFilter && matchesChannel;
  });

  return (
    <>
      {/* Simplified Header with Chat Icon + More Menu */}
      <div className="p-4 border-b border-border space-y-3 bg-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <MessageCircle className="w-5 h-5 text-modern-green" />
            <h2 className="text-body font-medium text-foreground">Conversations</h2>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="p-2">
                <MoreVertical className="w-4 h-4 text-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-card border-border">
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                📞 Appels
              </DropdownMenuItem>
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                📹 Vidéo
              </DropdownMenuItem>
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                📄 Documents
              </DropdownMenuItem>
              <DropdownMenuItem className="text-foreground hover:bg-muted">
                📁 Archives
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Rechercher conversations..." 
              value={conversationSearchTerm}
              onChange={(e) => setConversationSearchTerm(e.target.value)}
              className="bg-input border-border text-foreground pl-10 text-small focus-ring-green"
            />
          </div>
          <Button variant="outline" size="sm" className="px-3 border-border text-foreground hover:bg-muted">
            <Filter className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Status Filters */}
        <div className="flex space-x-1 text-micro">
          {[
            { id: 'all', label: 'Tous', count: filteredConversations.length },
            { id: 'active', label: 'Actifs', count: 3 },
            { id: 'waiting', label: 'En attente', count: 2 },
            { id: 'mine', label: 'Mes conv.', count: 5 }
          ].map(filter => (
            <button
              key={filter.id}
              onClick={() => setConversationFilter(filter.id)}
              className={`px-2 py-1 rounded text-micro font-medium transition-colors ${
                conversationFilter === filter.id
                  ? 'bg-modern-green text-black'
                  : 'bg-muted hover:bg-muted-foreground/10 text-muted-foreground'
              }`}
            >
              {filter.label} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* Simplified Conversations List - Limited to 3 with scroll */}
      <div className="flex-1 overflow-y-auto bg-background max-h-[400px]">
        {filteredConversations.slice(0, 3).map((conv) => (
          <div
            key={conv.id}
            onClick={() => setSelectedConversation(conv)}
            className={`p-4 border-b border-border cursor-pointer hover:bg-card/50 transition-colors ${
              selectedConversation?.id === conv.id ? 'bg-card border-l-4 border-l-modern-green' : ''
            }`}
          >
            <div className="flex items-start space-x-3">
              <div className="relative">
                <div className="text-2xl">{conv.avatar}</div>
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white text-micro ${getChannelColor(conv.channel)}`}>
                  {getChannelIcon(conv.channel)}
                </div>
                {conv.isOnline && (
                  <div className="absolute -top-1 -left-1 w-2 h-2 bg-modern-green rounded-full"></div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-body font-medium truncate text-foreground">{conv.client}</h3>
                  <div className="flex items-center space-x-1">
                    {/* Only show unread badge if critical */}
                    {conv.unread > 0 && (
                      <Badge className="bg-modern-green text-black text-micro rounded-full min-w-[16px] h-4 flex items-center justify-center">
                        {conv.unread}
                      </Badge>
                    )}
                    <span className="text-micro text-muted-foreground">{conv.time}</span>
                  </div>
                </div>
                
                {/* Simplified message display */}
                <p className="text-small text-foreground truncate mb-2">{conv.lastMessage}</p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${getPriorityColor(conv.priority)}`}></div>
                    <span className="text-micro text-muted-foreground">Vu {conv.lastActivity}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {/* Show scroll indicator if more conversations */}
        {filteredConversations.length > 3 && (
          <div className="p-2 text-center">
            <span className="text-micro text-muted-foreground">
              +{filteredConversations.length - 3} autres conversations
            </span>
          </div>
        )}
      </div>
    </>
  );
};

export default ConversationsList;
