import { useState, useEffect, useCallback } from 'react';
import { webSocketService, ConversationMessage, WebSocketEvents } from '@/services/websocketService';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

export const useWebSocketConnection = () => {
  const { isAuthenticated, user } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionState, setConnectionState] = useState<'connected' | 'connecting' | 'disconnected'>('disconnected');
  const [lastMessage, setLastMessage] = useState<ConversationMessage | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<string, string[]>>({});

  // Connexion automatique quand l'utilisateur est authentifié
  useEffect(() => {
    const connectWebSocket = async () => {
      if (isAuthenticated && user) {
        try {
          console.log('🔌 Connecting WebSocket for user:', user.email);
          await webSocketService.connect();
        } catch (error) {
          console.error('❌ Failed to connect WebSocket:', error);
          toast({
            title: "Connexion temps réel",
            description: "Impossible de se connecter au service temps réel",
            variant: "destructive",
          });
        }
      } else if (!isAuthenticated) {
        webSocketService.disconnect();
      }
    };

    connectWebSocket();
  }, [isAuthenticated, user]);

  // Gestionnaires d'événements
  useEffect(() => {
    const handleConnect = () => {
      setIsConnected(true);
      setConnectionState('connected');
      console.log('✅ WebSocket connected');
      
      toast({
        title: "Connexion établie",
        description: "Service temps réel activé",
      });
    };

    const handleDisconnect = () => {
      setIsConnected(false);
      setConnectionState('disconnected');
      console.log('🔌 WebSocket disconnected');
    };

    const handleError = (error: any) => {
      setConnectionState('disconnected');
      console.error('❌ WebSocket error:', error);
    };

    const handleMessageReceived = (message: ConversationMessage) => {
      setLastMessage(message);
      console.log('📨 Message received:', message);
      
      // Afficher une notification pour les nouveaux messages
      if (message.senderType !== 'user') {
        toast({
          title: "Nouveau message",
          description: message.content.substring(0, 100) + (message.content.length > 100 ? '...' : ''),
        });
      }
    };

    const handleUserTyping = (data: { userId: string; conversationId: string; isTyping: boolean }) => {
      setTypingUsers(prev => {
        const conversationTypers = prev[data.conversationId] || [];
        
        if (data.isTyping) {
          // Ajouter l'utilisateur à la liste des personnes qui tapent
          if (!conversationTypers.includes(data.userId)) {
            return {
              ...prev,
              [data.conversationId]: [...conversationTypers, data.userId]
            };
          }
        } else {
          // Retirer l'utilisateur de la liste
          return {
            ...prev,
            [data.conversationId]: conversationTypers.filter(id => id !== data.userId)
          };
        }
        
        return prev;
      });
    };

    const handleUserJoined = (data: { userId: string; conversationId: string }) => {
      console.log('👋 User joined:', data);
    };

    const handleUserLeft = (data: { userId: string; conversationId: string }) => {
      console.log('👋 User left:', data);
    };

    const handleAgentStatus = (data: { agentId: string; conversationId: string; status: string }) => {
      console.log('🤖 Agent status:', data);
    };

    const handleConversationUpdated = (data: any) => {
      console.log('🔄 Conversation updated:', data);
    };

    // Enregistrer les listeners
    webSocketService.on('connect', handleConnect);
    webSocketService.on('disconnect', handleDisconnect);
    webSocketService.on('error', handleError);
    webSocketService.on('messageReceived', handleMessageReceived);
    webSocketService.on('userTyping', handleUserTyping);
    webSocketService.on('userJoined', handleUserJoined);
    webSocketService.on('userLeft', handleUserLeft);
    webSocketService.on('agentStatus', handleAgentStatus);
    webSocketService.on('conversationUpdated', handleConversationUpdated);

    // Cleanup
    return () => {
      webSocketService.off('connect', handleConnect);
      webSocketService.off('disconnect', handleDisconnect);
      webSocketService.off('error', handleError);
      webSocketService.off('messageReceived', handleMessageReceived);
      webSocketService.off('userTyping', handleUserTyping);
      webSocketService.off('userJoined', handleUserJoined);
      webSocketService.off('userLeft', handleUserLeft);
      webSocketService.off('agentStatus', handleAgentStatus);
      webSocketService.off('conversationUpdated', handleConversationUpdated);
    };
  }, []);

  // Actions
  const joinConversation = useCallback((conversationId: string) => {
    webSocketService.joinConversation(conversationId);
  }, []);

  const leaveConversation = useCallback((conversationId: string) => {
    webSocketService.leaveConversation(conversationId);
  }, []);

  const sendMessage = useCallback((conversationId: string, content: string, contentType: string = 'text', metadata?: Record<string, any>) => {
    webSocketService.sendMessage(conversationId, content, contentType, metadata);
  }, []);

  const sendTyping = useCallback((conversationId: string, isTyping: boolean) => {
    webSocketService.sendTyping(conversationId, isTyping);
  }, []);

  const reconnect = useCallback(async () => {
    try {
      setConnectionState('connecting');
      await webSocketService.connect();
    } catch (error) {
      console.error('❌ Failed to reconnect:', error);
      setConnectionState('disconnected');
    }
  }, []);

  return {
    // État
    isConnected,
    connectionState,
    lastMessage,
    typingUsers,
    
    // Actions
    joinConversation,
    leaveConversation,
    sendMessage,
    sendTyping,
    reconnect,
    
    // Service direct (pour usage avancé)
    webSocketService,
  };
};