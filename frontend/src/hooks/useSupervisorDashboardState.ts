
import { useState, useEffect } from 'react';
import { KPIData, Agent, Conversation, Alert, Campaign } from '@/types/supervisor';

export const useSupervisorDashboardState = () => {
  const [timeFilter, setTimeFilter] = useState('today');
  const [selectedAgent, setSelectedAgent] = useState<number | null>(null);
  const [alertsCount, setAlertsCount] = useState(7);
  const [activeTab, setActiveTab] = useState('overview');
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // KPIs conformes au type KPIData
  const [kpis] = useState<KPIData>({
    agentsOnline: { available: 8, busy: 12, break: 3, total: 23 },
    activeConversations: { value: 47, trend: 12, comparison: 'vs hier' },
    avgResponseTime: { value: '2m 34s', trend: -15, target: '< 2min' },
    customerSatisfaction: { value: 4.7, trend: 0.2, reviews: 156 },
    resolutionRate: { value: 87, trend: 5, firstContact: 67, multiple: 22 },
    escalationRate: { value: 8, target: 10, trend: -2 },
    aiAutomation: { value: 67, usage: 89, accuracy: 94 },
    queueWaiting: { value: 3, avgWait: '45s', maxWait: '2m 15s' }
  });

  // Agents conformes au type Agent
  const [agents] = useState<Agent[]>([
    { 
      id: 1, 
      name: 'Sarah Dubois',
      avatar: '👩‍💼',
      status: 'available',
      specialty: 'Facturation',
      activeConversations: 5,
      todayResolutions: 23,
      dailyTarget: 25,
      avgRating: 4.8,
      totalReviews: 12,
      responseTime: '1m 45s',
      workload: 85,
      lastActivity: 'Active',
      performance: { efficiency: 95, satisfaction: 96, quality: 89 }
    },
    { 
      id: 2, 
      name: 'Marc Laurent',
      avatar: '👨‍💻',
      status: 'busy',
      specialty: 'Technique',
      activeConversations: 8,
      todayResolutions: 18,
      dailyTarget: 20,
      avgRating: 4.6,
      totalReviews: 8,
      responseTime: '2m 12s',
      workload: 95,
      lastActivity: '2 min',
      performance: { efficiency: 89, satisfaction: 91, quality: 94 }
    },
    { 
      id: 3, 
      name: 'Emma Martin',
      avatar: '👩',
      status: 'break',
      specialty: 'Support VIP',
      activeConversations: 3,
      todayResolutions: 31,
      dailyTarget: 30,
      avgRating: 4.9,
      totalReviews: 15,
      responseTime: '1m 30s',
      workload: 45,
      lastActivity: '8 min',
      performance: { efficiency: 92, satisfaction: 94, quality: 91 }
    }
  ]);

  // Conversations conformes au type Conversation
  const [conversations] = useState<Conversation[]>([
    {
      id: 1,
      client: 'TechCorp Solutions',
      clientType: 'Enterprise',
      agent: 'Sarah Dubois',
      channel: 'chat',
      priority: 'urgent',
      duration: '12m 34s',
      status: 'En cours',
      subject: 'Problème critique de facturation',
      lastActivity: 'il y a 2 min',
      slaRemaining: '18 min',
      tier: 'Premium'
    },
    {
      id: 2,
      client: 'StartupX Innovation',
      clientType: 'Prospect',
      agent: 'Marc Laurent',
      channel: 'phone',
      priority: 'high',
      duration: '8m 15s',
      status: 'En attente',
      subject: 'Demande de démonstration API',
      lastActivity: 'il y a 5 min',
      slaRemaining: '25 min',
      tier: 'Standard'
    }
  ]);

  // Alertes conformes au type Alert
  const [alerts] = useState<Alert[]>([
    {
      id: 1,
      type: 'performance',
      severity: 'high',
      message: 'Temps de réponse élevé détecté',
      agent: 'Marc Laurent',
      time: 'il y a 5 min',
      action: 'Vérifier',
      autoAction: false
    },
    {
      id: 2,
      type: 'escalation',
      severity: 'critical',
      message: 'Escalation automatique requise',
      client: 'TechCorp Solutions',
      time: 'il y a 2 min',
      action: 'Traiter',
      autoAction: true
    }
  ]);

  // Campagnes conformes au type Campaign
  const [campaigns] = useState<Campaign[]>([
    {
      id: 1,
      name: 'Prospects Q2 2024',
      status: 'active',
      totalContacts: 156,
      completed: 114,
      conversionRate: 18.5,
      assignedAgents: ['Sarah Dubois', 'Marc Laurent'],
      schedule: '09:00 - 18:00',
      type: 'prospection'
    },
    {
      id: 2,
      name: 'Rappels Premium',
      status: 'active',
      totalContacts: 89,
      completed: 40,
      conversionRate: 24.7,
      assignedAgents: ['Emma Martin'],
      schedule: '14:00 - 17:00',
      type: 'follow-up'
    }
  ]);

  // Base de connaissances simplifiée
  const [knowledgeBase] = useState({
    totalArticles: 2847,
    dailyQueries: 1247,
    aiAccuracy: 94,
    popularArticles: [
      { title: 'Guide facturation', usage: 156, category: 'Facturation' },
      { title: 'Configuration API', usage: 142, category: 'Technique' },
      { title: 'Résolution erreurs', usage: 128, category: 'Support' }
    ]
  });

  // Fonction pour gérer la sélection d'agent
  const handleAgentSelection = (id: number) => {
    setSelectedAgent(id);
  };

  // Mises à jour temps réel
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      // Simuler des changements d'alertes
      if (Math.random() > 0.9) {
        setAlertsCount(prev => prev + 1);
      }
    }, 10000); // Mise à jour toutes les 10 secondes

    return () => clearInterval(interval);
  }, []);

  return {
    timeFilter,
    setTimeFilter,
    selectedAgent,
    setSelectedAgent: handleAgentSelection,
    alertsCount,
    activeTab,
    setActiveTab,
    lastUpdate,
    kpis,
    agents,
    conversations,
    alerts,
    campaigns,
    knowledgeBase
  };
};
