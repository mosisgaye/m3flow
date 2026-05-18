
export interface Conversation {
  id: number;
  client: string;
  company: string;
  channel: string;
  priority: string;
  status: string;
  lastMessage: string;
  time: string;
  unread: number;
  tag: string;
  avatar: string;
  tier: string;
  isOnline: boolean;
  lastActivity: string;
  assignedAgent?: string;
}

export interface Contact {
  id: number;
  name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
  mobile: string;
  address: string;
  category: string;
  tags: string[];
  preferredChannel: string;
  preferredHours: string;
  language: string;
  lastContact: string;
  firstContact: string;
  interactions: number;
  satisfaction: number;
  notes: string;
  tier: string;
  contractExpiry: string | null;
  revenue: string;
  products: string[];
}

export interface KnowledgeBase {
  id: number;
  title: string;
  category: string;
  content: string;
  tags: string[];
  relevance: number;
  views: number;
  lastUpdated: string;
  isFavorite: boolean;
  canShare: boolean;
}

export interface Campaign {
  id: number;
  name: string;
  totalContacts: number;
  completed: number;
  remaining: number;
  type: string;
  script: string;
  objective: string;
  keyPoints: string[];
  objections: string[];
}

export interface AISuggestion {
  type: string;
  text: string;
  confidence: number;
  contextual: boolean;
}

export interface AutoDialerStats {
  callsToday: number;
  connected: number;
  voicemail: number;
  busy: number;
  noAnswer: number;
  appointments: number;
  sales: number;
  remaining: number;
}

export interface CurrentCall {
  contact: string;
  company: string;
  phone: string;
  objective: string;
}
