
import React from 'react';
import { Phone, History, Settings } from 'lucide-react';

interface SoftphoneTabsProps {
  activeTab: 'dialer' | 'history' | 'settings';
  onSetActiveTab: (tab: 'dialer' | 'history' | 'settings') => void;
}

const SoftphoneTabs: React.FC<SoftphoneTabsProps> = ({
  activeTab,
  onSetActiveTab
}) => {
  const tabs = [
    { id: 'dialer', label: 'Numéroteur', icon: Phone },
    { id: 'history', label: 'Historique', icon: History },
    { id: 'settings', label: 'Paramètres', icon: Settings }
  ] as const;

  return (
    <div className="flex space-x-1 mb-4">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onSetActiveTab(tab.id)}
          className={`flex-1 px-3 py-2 text-sm rounded-lg font-medium transition-colors ${
            activeTab === tab.id 
              ? 'text-black' 
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          }`}
          style={activeTab === tab.id ? { backgroundColor: '#00d084', color: '#000000' } : {}}
        >
          <tab.icon className="w-4 h-4 mx-auto mb-1" />
          <div className="text-xs">{tab.label}</div>
        </button>
      ))}
    </div>
  );
};

export default SoftphoneTabs;
