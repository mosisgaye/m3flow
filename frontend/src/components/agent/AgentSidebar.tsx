
import React, { useState } from 'react';
import { 
  MessageCircle, 
  Users, 
  BookOpen, 
  Phone,
  Activity,
  Settings,
  Search,
  Filter,
  ChevronRight,
  Headphones
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface AgentSidebarProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  conversationsCount?: number;
  contactsCount?: number;
  knowledgeCount?: number;
}

const AgentSidebar: React.FC<AgentSidebarProps> = ({
  activeTab = 'conversations',
  onTabChange,
  conversationsCount = 8,
  contactsCount = 247,
  knowledgeCount = 156
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const navigationItems = [
    { id: 'conversations', label: 'Conversations', icon: MessageCircle, count: conversationsCount },
    { id: 'contacts', label: 'Contacts', icon: Users, count: contactsCount },
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen, count: knowledgeCount },
  ];

  const toolsItems = [
    { id: 'softphone', label: 'Softphone', icon: Phone, count: null },
    { id: 'autodialer', label: 'Auto-Dialer', icon: Activity, count: null },
    { id: 'settings', label: 'Paramètres', icon: Settings, count: null },
  ];

  const SidebarItem = ({ item, isActive = false }: { item: any; isActive?: boolean }) => (
    <button
      onClick={() => onTabChange?.(item.id)}
      className={`
        w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm
        transition-all duration-200 ease-out group
        ${isActive 
          ? 'bg-[#00d084]/10 border-l-2 border-l-[#00d084] text-[#00d084]' 
          : 'hover:bg-[#202020] text-[#a0a0a0] hover:text-white'
        }
      `}
    >
      <item.icon className={`
        w-4 h-4 flex-shrink-0
        ${isActive ? 'text-[#00d084]' : 'group-hover:text-white'}
      `} />
      
      <span className={`
        truncate transition-opacity duration-200
        ${isHovered ? 'opacity-100' : 'opacity-0 w-0'}
        ${isActive ? 'font-medium' : ''}
      `}>
        {item.label}
      </span>
      
      {item.count && isHovered && (
        <Badge 
          variant="secondary" 
          className="ml-auto bg-[#00d084]/10 text-[#00d084] text-xs px-1.5 py-0.5 border-none"
        >
          {item.count}
        </Badge>
      )}
      
      {!isHovered && item.count && (
        <div className="ml-auto w-2 h-2 bg-[#00d084] rounded-full" />
      )}
    </button>
  );

  return (
    <div
      className={`
        fixed left-0 top-16 h-[calc(100vh-64px)] bg-[#1a1a1a] border-r border-[#2a2a2a]
        flex flex-col transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
        z-40 overflow-hidden
        ${isHovered ? 'w-[280px]' : 'w-16'}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-[#2a2a2a]">
        <div className="w-8 h-8 bg-[#00d084] rounded-md flex items-center justify-center flex-shrink-0">
          <Headphones className="w-5 h-5 text-black" />
        </div>
        <div className={`
          transition-opacity duration-200
          ${isHovered ? 'opacity-100' : 'opacity-0 w-0'}
        `}>
          <h2 className="text-lg font-semibold text-white">Agent Dashboard</h2>
          <p className="text-xs text-[#888888]">Centre de support</p>
        </div>
      </div>

      {/* Navigation Section */}
      <div className="flex-1 px-3 py-4 space-y-6">
        {/* Main Navigation */}
        <div>
          <div className={`
            px-3 py-1 mb-2 transition-opacity duration-200
            ${isHovered ? 'opacity-100' : 'opacity-0 h-0 mb-0'}
          `}>
            <h3 className="text-xs font-medium text-[#666666] uppercase tracking-wide">
              Principal
            </h3>
          </div>
          <div className="space-y-1">
            {navigationItems.map((item) => (
              <SidebarItem
                key={item.id}
                item={item}
                isActive={activeTab === item.id}
              />
            ))}
          </div>
        </div>

        {/* Tools Section */}
        <div>
          <div className={`
            px-3 py-1 mb-2 transition-opacity duration-200
            ${isHovered ? 'opacity-100' : 'opacity-0 h-0 mb-0'}
          `}>
            <h3 className="text-xs font-medium text-[#666666] uppercase tracking-wide">
              Outils
            </h3>
          </div>
          <div className="space-y-1">
            {toolsItems.map((item) => (
              <SidebarItem
                key={item.id}
                item={item}
                isActive={activeTab === item.id}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Status Section */}
      <div className="p-3 border-t border-[#2a2a2a]">
        <div className="flex items-center gap-3 p-2 rounded-md hover:bg-[#202020] transition-colors">
          <div className="w-8 h-8 bg-[#00d084] rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-medium text-black">AG</span>
          </div>
          <div className={`
            transition-opacity duration-200
            ${isHovered ? 'opacity-100' : 'opacity-0 w-0'}
          `}>
            <p className="text-sm font-medium text-white">Agent Actif</p>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-[#00d084] rounded-full"></div>
              <p className="text-xs text-[#888888]">En ligne</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentSidebar;
