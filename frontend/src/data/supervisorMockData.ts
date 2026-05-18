
import { KPIData, Agent, Conversation, Alert, Campaign, KnowledgeBaseData } from '@/types/supervisor';

export const mockKPIs: KPIData = {
  activeConversations: { value: 47, trend: 12, comparison: 'vs hier' },
  agentsOnline: { available: 8, busy: 3, break: 1, total: 12 },
  avgResponseTime: { value: '1m 45s', trend: -8, target: '< 2min' },
  customerSatisfaction: { value: 4.8, trend: 0.3, reviews: 156 },
  resolutionRate: { value: 89, trend: 5, firstContact: 67, multiple: 22 },
  escalationRate: { value: 8, target: 10, trend: -2 },
  aiAutomation: { value: 67, usage: 89, accuracy: 94 },
  queueWaiting: { value: 3, avgWait: '45s', maxWait: '2m 15s' }
};

export const mockAgents: Agent[] = [
  {
    id: 1,
    name: 'Sarah Dubois',
    avatar: '👩‍💼',
    status: 'available',
    specialty: 'Facturation',
    activeConversations: 4,
    todayResolutions: 23,
    dailyTarget: 25,
    avgRating: 4.9,
    totalReviews: 12,
    responseTime: '1m 20s',
    workload: 85,
    lastActivity: 'Active',
    performance: { efficiency: 92, satisfaction: 96, quality: 89 }
  },
  {
    id: 2,
    name: 'Marc Laurent',
    avatar: '👨‍💻',
    status: 'busy',
    specialty: 'Technique',
    activeConversations: 6,
    todayResolutions: 18,
    dailyTarget: 20,
    avgRating: 4.7,
    totalReviews: 8,
    responseTime: '2m 10s',
    workload: 95,
    lastActivity: '2 min',
    performance: { efficiency: 88, satisfaction: 91, quality: 94 }
  },
  {
    id: 3,
    name: 'Emma Martin',
    avatar: '👩',
    status: 'available',
    specialty: 'Support VIP',
    activeConversations: 2,
    todayResolutions: 31,
    dailyTarget: 30,
    avgRating: 4.8,
    totalReviews: 15,
    responseTime: '58s',
    workload: 45,
    lastActivity: 'Active',
    performance: { efficiency: 95, satisfaction: 94, quality: 91 }
  },
  {
    id: 4,
    name: 'Thomas Chen',
    avatar: '👨‍🔧',
    status: 'break',
    specialty: 'Technique',
    activeConversations: 0,
    todayResolutions: 15,
    dailyTarget: 20,
    avgRating: 4.6,
    totalReviews: 6,
    responseTime: '1m 45s',
    workload: 0,
    lastActivity: '8 min',
    performance: { efficiency: 85, satisfaction: 88, quality: 92 }
  }
];

export const mockConversations: Conversation[] = [
  {
    id: 1247,
    client: 'TechCorp Solutions',
    clientType: 'Entreprise',
    agent: 'Marc Laurent',
    channel: 'phone',
    priority: 'urgent',
    duration: '12m 30s',
    status: 'active',
    subject: 'Panne système critique',
    lastActivity: '30s',
    slaRemaining: '3m 15s',
    tier: 'Premium'
  },
  {
    id: 1248,
    client: 'Sarah Martinez',
    clientType: 'Particulier',
    agent: 'Sarah Dubois',
    channel: 'chat',
    priority: 'high',
    duration: '8m 15s',
    status: 'active',
    subject: 'Problème paiement récurrent',
    lastActivity: '1m 20s',
    slaRemaining: '6m 45s',
    tier: 'Standard'
  },
  {
    id: 1249,
    client: 'Innovation Labs',
    clientType: 'Startup',
    agent: 'Emma Martin',
    channel: 'email',
    priority: 'normal',
    duration: '25m 10s',
    status: 'pending',
    subject: 'Intégration API v2.0',
    lastActivity: '5m 12s',
    slaRemaining: '1h 34m',
    tier: 'Business'
  }
];

export const mockAlerts: Alert[] = [
  {
    id: 1,
    type: 'sla_breach',
    severity: 'critical',
    message: 'SLA critique - Conversation #1247 expire dans 3min',
    agent: 'Marc Laurent',
    client: 'TechCorp Solutions',
    time: '2 min',
    action: 'Escalader ou réaffecter',
    autoAction: true
  },
  {
    id: 2,
    type: 'queue_overload',
    severity: 'high',
    message: '7 conversations en attente - Temps max: 2m 15s',
    time: '5 min',
    action: 'Affecter plus d\'agents',
    autoAction: false
  },
  {
    id: 3,
    type: 'satisfaction_low',
    severity: 'medium',
    message: 'Note 2/5 - Client insatisfait (Conv. #1243)',
    agent: 'Thomas Chen',
    client: 'DataFlow Inc.',
    time: '12 min',
    action: 'Supervision directe requise',
    autoAction: false
  },
  {
    id: 4,
    type: 'system_update',
    severity: 'info',
    message: 'Mise à jour Knowledge Base disponible',
    time: '1h',
    action: 'Programmer mise à jour',
    autoAction: true
  }
];

export const mockCampaigns: Campaign[] = [
  {
    id: 1,
    name: 'Prospects Q2 2024',
    status: 'active',
    totalContacts: 127,
    completed: 89,
    connected: 23,
    interested: 8,
    appointments: 3,
    conversionRate: 12.8,
    assignedAgents: ['Sarah Dubois', 'Marc Laurent'],
    schedule: '09:00 - 18:00',
    type: 'prospection'
  },
  {
    id: 2,
    name: 'Rappels Clients',
    status: 'paused',
    totalContacts: 45,
    completed: 31,
    connected: 18,
    interested: 12,
    appointments: 5,
    conversionRate: 27.8,
    assignedAgents: ['Emma Martin'],
    schedule: '14:00 - 17:00',
    type: 'follow-up'
  },
  {
    id: 3,
    name: 'Satisfaction Post-vente',
    status: 'completed',
    totalContacts: 89,
    completed: 89,
    connected: 67,
    satisfied: 45,
    conversionRate: 67.4,
    assignedAgents: ['Sophie Moreau', 'Thomas Chen'],
    schedule: 'Terminé',
    type: 'satisfaction'
  }
];

export const mockKnowledgeBase: KnowledgeBaseData = {
  totalArticles: 247,
  dailyQueries: 1456,
  aiAccuracy: 94,
  popularArticles: [
    { title: 'Résolution erreurs paiement', usage: 89, category: 'Facturation' },
    { title: 'Configuration API v2.0', usage: 67, category: 'Technique' },
    { title: 'FAQ Support Client', usage: 54, category: 'Support' }
  ]
};
