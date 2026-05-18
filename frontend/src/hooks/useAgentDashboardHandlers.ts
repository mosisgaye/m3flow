import { AISuggestion, Conversation, CurrentCall } from '@/types/agent';

interface UseAgentDashboardHandlersProps {
  messageInput: string;
  setMessageInput: (input: string) => void;
  currentCampaign: string | null;
  setIsAutoDialerActive: (active: boolean) => void;
  setCurrentCall: (call: CurrentCall | null) => void;
  setCallDuration: (duration: number) => void;
  selectedConversation: Conversation | null;
  setShowTransferModal: (show: boolean) => void;
  campaigns: any[];
}

export const useAgentDashboardHandlers = ({
  messageInput,
  setMessageInput,
  currentCampaign,
  setIsAutoDialerActive,
  setCurrentCall,
  setCallDuration,
  selectedConversation,
  setShowTransferModal,
  campaigns
}: UseAgentDashboardHandlersProps) => {
  
  const handleSendMessage = () => {
    if (messageInput.trim()) {
      setMessageInput('');
      // Here would be actual message sending logic
    }
  };

  const handleStartAutoDialer = () => {
    if (currentCampaign) {
      setIsAutoDialerActive(true);
      setCurrentCall({
        contact: 'Marie Dubois',
        company: 'TechStart SARL',
        phone: '+33 1 23 45 67 89',
        objective: campaigns.find(c => c.name === currentCampaign)?.objective || 'Qualification'
      });
      setCallDuration(0);
    }
  };

  const handleStopAutoDialer = () => {
    setIsAutoDialerActive(false);
    setCurrentCall(null);
    setCallDuration(0);
  };

  const handleResolveConversation = () => {
    if (selectedConversation) {
      // Logic to resolve conversation
      console.log('Resolving conversation:', selectedConversation.id);
    }
  };

  const handleEscalateConversation = () => {
    setShowTransferModal(true);
  };

  const handleStartNewConversation = () => {
    console.log('Starting new conversation');
    // Logic to start a new conversation
  };

  const handleUseSuggestion = (suggestion: AISuggestion) => {
    if (suggestion.type === 'response') {
      setMessageInput(suggestion.text);
    }
    // Other suggestion types would trigger different actions
  };

  return {
    handleSendMessage,
    handleStartAutoDialer,
    handleStopAutoDialer,
    handleResolveConversation,
    handleEscalateConversation,
    handleStartNewConversation,
    handleUseSuggestion
  };
};
