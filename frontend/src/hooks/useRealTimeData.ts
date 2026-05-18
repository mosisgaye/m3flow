import { useState, useEffect } from 'react';
import { conversationService } from '@/services/conversationService';
import { userService } from '@/services/userService';
import { knowledgeService } from '@/services/knowledgeService';
import { toast } from '@/hooks/use-toast';

// Fallback vers les mocks si les APIs ne sont pas disponibles
import { conversations as mockConversations } from '@/data/agentMockData';
import { kbDocuments as mockKbDocuments } from '@/data/knowledgeMockData';

export const useRealTimeData = () => {
  const [conversations, setConversations] = useState([]);
  const [knowledgeDocuments, setKnowledgeDocuments] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingMockData, setIsUsingMockData] = useState(false);

  // Configuration depuis l'environnement
  const enableMockData = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true';

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      
      try {
        // Essayer d'abord les vraies APIs
        if (!enableMockData) {
          console.log('🚀 Loading real data from APIs...');
          
          const [conversationsData, kbData, userData] = await Promise.all([
            conversationService.getConversations().catch(() => null),
            knowledgeService.getDocuments().catch(() => null),
            userService.getCurrentUser().catch(() => null)
          ]);

          if (conversationsData && kbData) {
            setConversations(conversationsData);
            setKnowledgeDocuments(kbData);
            setCurrentUser(userData);
            setIsUsingMockData(false);
            console.log('✅ Real data loaded successfully');
            return;
          }
        }

        // Fallback vers les mocks
        console.log('🎭 Using mock data as fallback...');
        setConversations(mockConversations);
        setKnowledgeDocuments(mockKbDocuments);
        setIsUsingMockData(true);
        
        if (enableMockData) {
          toast({
            title: "Mode développement",
            description: "Utilisation des données de démonstration",
          });
        }

      } catch (error) {
        console.error('❌ Error loading data:', error);
        // En cas d'erreur, utiliser les mocks
        setConversations(mockConversations);
        setKnowledgeDocuments(mockKbDocuments);
        setIsUsingMockData(true);
        
        toast({
          title: "Connexion limitée",
          description: "Utilisation des données de démonstration",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [enableMockData]);

  const refreshData = async () => {
    if (!isUsingMockData) {
      try {
        const [conversationsData, kbData] = await Promise.all([
          conversationService.getConversations(),
          knowledgeService.getDocuments()
        ]);
        
        setConversations(conversationsData);
        setKnowledgeDocuments(kbData);
      } catch (error) {
        console.error('❌ Error refreshing data:', error);
      }
    }
  };

  return {
    conversations,
    knowledgeDocuments,
    currentUser,
    isLoading,
    isUsingMockData,
    refreshData,
  };
};