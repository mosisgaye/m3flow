
import { useState, useEffect } from 'react';
import { Conversation, Contact, KnowledgeBase, Campaign, AISuggestion, AutoDialerStats, CurrentCall } from '@/types/agent';

export const useAgentDashboard = () => {
  // Core state management
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [agentStatus, setAgentStatus] = useState('available');
  const [notifications, setNotifications] = useState(3);
  const [activeRightTab, setActiveRightTab] = useState('context');
  const [activeMainTab, setActiveMainTab] = useState('conversations');
  
  // Search and filter states
  const [conversationSearchTerm, setConversationSearchTerm] = useState('');
  const [conversationFilter, setConversationFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [contactSearchTerm, setContactSearchTerm] = useState('');
  const [selectedContactCategory, setSelectedContactCategory] = useState('all');
  const [kbSearchTerm, setKbSearchTerm] = useState('');
  const [selectedKbCategory, setSelectedKbCategory] = useState('all');
  
  // Auto-dialer states
  const [isAutoDialerActive, setIsAutoDialerActive] = useState(false);
  const [currentCampaign, setCurrentCampaign] = useState<string | null>(null);
  const [currentCall, setCurrentCall] = useState<CurrentCall | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  
  // Modal states
  const [showCallModal, setShowCallModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Auto-dialer stats
  const [autoDialerStats] = useState<AutoDialerStats>({
    callsToday: 23,
    connected: 8,
    voicemail: 7,
    busy: 5,
    noAnswer: 3,
    appointments: 2,
    sales: 1,
    remaining: 45
  });

  // Real-time updates simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications(prev => prev + (Math.random() > 0.8 ? 1 : 0));
      if (currentCall && isAutoDialerActive) {
        setCallDuration(prev => prev + 1);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [currentCall, isAutoDialerActive]);

  return {
    // Core state
    selectedConversation,
    setSelectedConversation,
    messageInput,
    setMessageInput,
    agentStatus,
    setAgentStatus,
    notifications,
    setNotifications,
    activeRightTab,
    setActiveRightTab,
    activeMainTab,
    setActiveMainTab,
    
    // Search and filter states
    conversationSearchTerm,
    setConversationSearchTerm,
    conversationFilter,
    setConversationFilter,
    channelFilter,
    setChannelFilter,
    priorityFilter,
    setPriorityFilter,
    contactSearchTerm,
    setContactSearchTerm,
    selectedContactCategory,
    setSelectedContactCategory,
    kbSearchTerm,
    setKbSearchTerm,
    selectedKbCategory,
    setSelectedKbCategory,
    
    // Auto-dialer states
    isAutoDialerActive,
    setIsAutoDialerActive,
    currentCampaign,
    setCurrentCampaign,
    currentCall,
    setCurrentCall,
    callDuration,
    setCallDuration,
    autoDialerStats,
    
    // Modal states
    showCallModal,
    setShowCallModal,
    showEmailModal,
    setShowEmailModal,
    showTransferModal,
    setShowTransferModal,
    selectedContact,
    setSelectedContact
  };
};
