
import React from 'react';
import { BarChart3, PhoneCall, Download, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SupervisorNavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const SupervisorNavigation: React.FC<SupervisorNavigationProps> = ({
  activeTab,
  setActiveTab
}) => {
  return (
    <div className="bg-[#1a1a1a] border-b border-[#2a2a2a] px-6 py-3">
      <div className="flex justify-between items-center">
        <div className="flex space-x-6">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded flex items-center space-x-2 transition-all duration-200 ${
              activeTab === 'overview' 
                ? 'bg-[#00d084] text-[#000000] font-medium' 
                : 'hover:bg-[#202020] text-[#a0a0a0] hover:text-[#ffffff]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Vue d'ensemble</span>
          </button>
          <button
            onClick={() => setActiveTab('campaigns')}
            className={`px-4 py-2 rounded flex items-center space-x-2 transition-all duration-200 ${
              activeTab === 'campaigns' 
                ? 'bg-[#00d084] text-[#000000] font-medium' 
                : 'hover:bg-[#202020] text-[#a0a0a0] hover:text-[#ffffff]'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
            <span>Campagnes d'appels</span>
          </button>
        </div>

        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
            <Download className="w-4 h-4 mr-2" />
            Rapport quotidien
          </Button>
          <Button variant="outline" size="sm" className="bg-transparent border-[#333333] text-[#a0a0a0] hover:bg-[#202020] hover:text-[#ffffff] hover:border-[#00d084] transition-all duration-200">
            <Calendar className="w-4 h-4 mr-2" />
            Planifier équipe
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SupervisorNavigation;
