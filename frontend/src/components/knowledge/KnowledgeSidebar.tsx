
import React, { useState } from 'react';
import { 
  Search, 
  Star, 
  TrendingUp, 
  Plus, 
  BarChart3,
  FileText,
  Brain,
  Calendar,
  MessageCircle,
  Settings,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface KnowledgeSidebarProps {
  activeSection?: string;
  onSectionChange?: (section: string) => void;
}

const KnowledgeSidebar: React.FC<KnowledgeSidebarProps> = ({
  activeSection = 'documents',
  onSectionChange
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const navigationItems = [
    { id: 'search', label: 'Recherche', icon: Search, count: null },
    { id: 'favorites', label: 'Favoris', icon: Star, count: 12 },
    { id: 'popular', label: 'Populaires', icon: TrendingUp, count: null },
  ];

  const categoryItems = [
    { id: 'documents', label: 'Documents', icon: FileText, count: 247 },
    { id: 'faq', label: 'FAQ', icon: MessageCircle, count: 89 },
    { id: 'procedures', label: 'Procédures', icon: Calendar, count: 156 },
    { id: 'ai-knowledge', label: 'IA Knowledge', icon: Brain, count: 34 },
  ];

  const adminItems = [
    { id: 'add', label: 'Ajouter', icon: Plus, count: null },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, count: null },
    { id: 'settings', label: 'Paramètres', icon: Settings, count: null },
  ];

  const SidebarItem = ({ item, isActive = false }: { item: any; isActive?: boolean }) => (
    <button
      onClick={() => onSectionChange?.(item.id)}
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
        fixed left-0 top-0 h-screen bg-[#1a1a1a] border-r border-[#2a2a2a]
        flex flex-col transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
        z-50 overflow-hidden
        ${isHovered ? 'w-[280px]' : 'w-16'}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header Logo */}
      <div className="flex items-center gap-3 p-4 border-b border-[#2a2a2a]">
        <div className="w-8 h-8 bg-[#00d084] rounded-md flex items-center justify-center flex-shrink-0">
          <Brain className="w-5 h-5 text-black" />
        </div>
        <div className={`
          transition-opacity duration-200
          ${isHovered ? 'opacity-100' : 'opacity-0 w-0'}
        `}>
          <h2 className="text-lg font-semibold text-white">Knowledge Base</h2>
          <p className="text-xs text-[#888888]">Documentation & Support</p>
        </div>
      </div>

      {/* Navigation Section */}
      <div className="flex-1 px-3 py-4 space-y-6">
        {/* Quick Navigation */}
        <div>
          <div className={`
            px-3 py-1 mb-2 transition-opacity duration-200
            ${isHovered ? 'opacity-100' : 'opacity-0 h-0 mb-0'}
          `}>
            <h3 className="text-xs font-medium text-[#666666] uppercase tracking-wide">
              Navigation
            </h3>
          </div>
          <div className="space-y-1">
            {navigationItems.map((item) => (
              <SidebarItem
                key={item.id}
                item={item}
                isActive={activeSection === item.id}
              />
            ))}
          </div>
        </div>

        {/* Categories Section */}
        <div>
          <div className={`
            px-3 py-1 mb-2 transition-opacity duration-200
            ${isHovered ? 'opacity-100' : 'opacity-0 h-0 mb-0'}
          `}>
            <h3 className="text-xs font-medium text-[#666666] uppercase tracking-wide">
              Catégories
            </h3>
          </div>
          <div className="space-y-1">
            {categoryItems.map((item) => (
              <SidebarItem
                key={item.id}
                item={item}
                isActive={activeSection === item.id}
              />
            ))}
          </div>
        </div>

        {/* Admin Section */}
        <div>
          <div className={`
            px-3 py-1 mb-2 transition-opacity duration-200
            ${isHovered ? 'opacity-100' : 'opacity-0 h-0 mb-0'}
          `}>
            <h3 className="text-xs font-medium text-[#666666] uppercase tracking-wide">
              Administration
            </h3>
          </div>
          <div className="space-y-1">
            {adminItems.map((item) => (
              <SidebarItem
                key={item.id}
                item={item}
                isActive={activeSection === item.id}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom User Section */}
      <div className="p-3 border-t border-[#2a2a2a]">
        <div className="flex items-center gap-3 p-2 rounded-md hover:bg-[#202020] transition-colors">
          <div className="w-8 h-8 bg-[#00d084] rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-medium text-black">KB</span>
          </div>
          <div className={`
            transition-opacity duration-200
            ${isHovered ? 'opacity-100' : 'opacity-0 w-0'}
          `}>
            <p className="text-sm font-medium text-white">Knowledge Admin</p>
            <p className="text-xs text-[#888888]">Expert Mode</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeSidebar;
