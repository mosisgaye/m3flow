
export interface KPIData {
  activeConversations: { value: number; trend: number; comparison: string };
  agentsOnline: { available: number; busy: number; break: number; total: number };
  avgResponseTime: { value: string; trend: number; target: string };
  customerSatisfaction: { value: number; trend: number; reviews: number };
  resolutionRate: { value: number; trend: number; firstContact: number; multiple: number };
  escalationRate: { value: number; target: number; trend: number };
  aiAutomation: { value: number; usage: number; accuracy: number };
  queueWaiting: { value: number; avgWait: string; maxWait: string };
}

export interface Agent {
  id: number;
  name: string;
  avatar: string;
  status: 'available' | 'busy' | 'break';
  specialty: string;
  activeConversations: number;
  todayResolutions: number;
  dailyTarget: number;
  avgRating: number;
  totalReviews: number;
  responseTime: string;
  workload: number;
  lastActivity: string;
  performance: { efficiency: number; satisfaction: number; quality: number };
}

export interface Conversation {
  id: number;
  client: string;
  clientType: string;
  agent: string;
  channel: 'phone' | 'chat' | 'email';
  priority: 'urgent' | 'high' | 'normal';
  duration: string;
  status: string;
  subject: string;
  lastActivity: string;
  slaRemaining: string;
  tier: string;
}

export interface Alert {
  id: number;
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'info';
  message: string;
  agent?: string;
  client?: string;
  time: string;
  action: string;
  autoAction: boolean;
}

export interface Campaign {
  id: number;
  name: string;
  status: 'active' | 'paused' | 'completed';
  totalContacts: number;
  completed: number;
  connected?: number;
  interested?: number;
  satisfied?: number;
  appointments?: number;
  conversionRate: number;
  assignedAgents: string[] | string;
  schedule: string;
  type: string;
}

export interface KnowledgeBaseData {
  totalArticles: number;
  dailyQueries: number;
  aiAccuracy: number;
  popularArticles: Array<{
    title: string;
    usage: number;
    category: string;
  }>;
}
