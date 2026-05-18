import { Conversation, Contact, KnowledgeBase, Campaign, AISuggestion } from '@/types/agent';

export const conversations: Conversation[] = [
  {
    id: 1,
    client: 'Sarah Martinez',
    company: 'TechCorp Solutions',
    channel: 'chat',
    priority: 'high',
    status: 'active',
    lastMessage: 'Mon paiement a été refusé, pouvez-vous m\'aider ?',
    time: '2 min',
    unread: 2,
    tag: 'VIP',
    avatar: '👩‍💼',
    tier: 'Premium',
    isOnline: true,
    lastActivity: '2 min',
    assignedAgent: 'current-agent'
  },
  {
    id: 2,
    client: 'TechCorp Solutions',
    company: 'TechCorp Solutions',
    channel: 'phone',
    priority: 'urgent',
    status: 'escalated',
    lastMessage: 'Panne système critique - serveur principal HS',
    time: '5 min',
    unread: 0,
    tag: 'URGENT',
    avatar: '🏢',
    tier: 'Enterprise',
    isOnline: false,
    lastActivity: '5 min'
  },
  {
    id: 3,
    client: 'Marie Dubois',
    company: 'StartupX Innovation',
    channel: 'email',
    priority: 'normal',
    status: 'new',
    lastMessage: 'Demande de démonstration pour notre équipe',
    time: '15 min',
    unread: 1,
    tag: 'NEW',
    avatar: '🚀',
    tier: 'Standard',
    isOnline: true,
    lastActivity: '10 min'
  },
  {
    id: 4,
    client: 'Client Bot',
    company: 'Auto Escalation',
    channel: 'whatsapp',
    priority: 'normal',
    status: 'bot_escalated',
    lastMessage: '[BOT→👤] Question complexe sur l\'API - escalation automatique',
    time: '23 min',
    unread: 1,
    tag: 'BOT→AGENT',
    avatar: '🤖',
    tier: 'Standard',
    isOnline: true,
    lastActivity: '23 min'
  },
  {
    id: 5,
    client: 'Marc Laurent',
    company: 'Local Business',
    channel: 'sms',
    priority: 'low',
    status: 'waiting',
    lastMessage: 'Merci pour votre aide ! Tout fonctionne parfaitement.',
    time: '1h',
    unread: 0,
    tag: 'RESOLVED',
    avatar: '👨',
    tier: 'Standard',
    isOnline: false,
    lastActivity: '1h'
  }
];

export const contacts: Contact[] = [
  {
    id: 1,
    name: 'Sarah Martinez',
    company: 'TechCorp Solutions',
    role: 'IT Director',
    email: 'sarah.martinez@techcorp.com',
    phone: '+33 1 42 34 56 78',
    mobile: '+33 6 12 34 56 78',
    address: '123 Avenue des Champs, 75008 Paris',
    category: 'VIP',
    tags: ['Premium', 'Facturation', 'IT'],
    preferredChannel: 'email',
    preferredHours: '9h-18h',
    language: 'français',
    lastContact: '2024-06-08',
    firstContact: '2021-03-15',
    interactions: 47,
    satisfaction: 4.8,
    notes: 'Cliente depuis 3 ans, préfère contact email. Très technique, décisionnaire IT.',
    tier: 'Premium',
    contractExpiry: '2024-12-31',
    revenue: '€45,000',
    products: ['API Pro', 'Support Premium']
  },
  {
    id: 2,
    name: 'Marc Laurent',
    company: 'StartupX Innovation',
    role: 'CTO',
    email: 'marc@startupx.io',
    phone: '+33 1 45 67 89 01',
    mobile: '+33 7 89 01 23 45',
    address: '456 Rue de Rivoli, 75001 Paris',
    category: 'Prospect',
    tags: ['API', 'Technique', 'Startup'],
    preferredChannel: 'chat',
    preferredHours: '10h-19h',
    language: 'français',
    lastContact: '2024-06-07',
    firstContact: '2024-05-20',
    interactions: 12,
    satisfaction: 4.2,
    notes: 'Intéressé par API v2.0, developer lead. Très réactif.',
    tier: 'Standard',
    contractExpiry: null,
    revenue: '€0',
    products: ['Trial API']
  }
];

export const knowledgeBase: KnowledgeBase[] = [
  {
    id: 1,
    title: 'Résolution erreurs paiement - Guide complet',
    category: 'Facturation',
    content: 'Guide détaillé pour résoudre tous les problèmes de paiement les plus courants incluant erreurs de carte, rejets bancaires, problèmes de facturation récurrente...',
    tags: ['paiement', 'erreur', 'facturation', 'carte bancaire'],
    relevance: 95,
    views: 1247,
    lastUpdated: '2024-06-07',
    isFavorite: true,
    canShare: true
  },
  {
    id: 2,
    title: 'Configuration API v2.0 - Documentation technique',
    category: 'Technique',
    content: 'Documentation complète pour configurer notre nouvelle API v2.0 avec exemples de code, authentification, webhooks et gestion des erreurs...',
    tags: ['api', 'configuration', 'développement', 'intégration'],
    relevance: 92,
    views: 892,
    lastUpdated: '2024-06-06',
    isFavorite: false,
    canShare: true
  }
];

export const campaigns: Campaign[] = [
  {
    id: 1,
    name: 'Prospects Q2 2024',
    totalContacts: 127,
    completed: 23,
    remaining: 104,
    type: 'qualification',
    script: 'Bonjour [NOM], je suis [AGENT] de [SOCIÉTÉ]. Je vous contacte concernant votre intérêt pour nos solutions...',
    objective: 'Qualifier les prospects et identifier les besoins',
    keyPoints: ['Présenter offre en 30s', 'Identifier besoins', 'Proposer démo si intéressé'],
    objections: ['Prix trop élevé: Expliquer ROI', 'Pas le bon moment: Programmer rappel']
  },
  {
    id: 2,
    name: 'Rappels clients Premium',
    totalContacts: 45,
    completed: 12,
    remaining: 33,
    type: 'satisfaction',
    script: 'Bonjour [NOM], dans le cadre de notre suivi Premium, je souhaitais prendre de vos nouvelles...',
    objective: 'Mesurer satisfaction et identifier besoins additionnels',
    keyPoints: ['Écouter retours', 'Proposer formations', 'Identifier upsell'],
    objections: ['Tout va bien: Creuser besoins futurs', 'Problèmes: Escalader support']
  }
];

// Keep legacy exports for backward compatibility
export const mockConversations = conversations;
export const mockContacts = contacts;
export const mockKnowledgeBase = knowledgeBase;
export const mockCampaigns = campaigns;

export const mockAISuggestions: AISuggestion[] = [
  {
    type: 'response',
    text: 'Je comprends votre frustration concernant ce problème de paiement. Laissez-moi vérifier votre compte immédiatement et vous proposer une solution...',
    confidence: 95,
    contextual: true
  },
  {
    type: 'action',
    text: 'Envoyer l\'article KB #247: "Résolution erreurs paiement"',
    confidence: 88,
    contextual: true
  },
  {
    type: 'escalation',
    text: 'Escalader vers Expert Facturation (Marie L.) - Spécialiste paiements internationaux',
    confidence: 76,
    contextual: false
  }
];
