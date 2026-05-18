
export interface SystemMetrics {
  totalUsers: { value: number; trend: number; active: number; inactive: number };
  activeOrganizations: { value: number; newThisMonth: number; active: number; trial: number; suspended: number };
  totalConversations: { value: number; trend: number; byChannel: Record<string, number> };
  apiCalls24h: { value: number; load: number; byService: Record<string, number> };
}

export interface ResourceMetrics {
  cpu: { usage: number; status: 'healthy' | 'warning' | 'critical'; trend: number[] };
  memory: { usage: number; status: 'healthy' | 'warning' | 'critical'; distribution: Record<string, number> };
  disk: { usage: number; projected: number; status: 'healthy' | 'warning' | 'critical' };
}

export interface AdminOrganization {
  id: number;
  name: string;
  displayName?: string;
  logo?: string;
  domain: string;
  secondaryDomains?: string[];
  contactPerson: string;
  email: string;
  phone?: string;
  plan: 'Starter' | 'Professional' | 'Enterprise' | 'Custom';
  monthlyPrice: number;
  billingStatus: 'current' | 'overdue' | 'suspended' | 'trial';
  trialEndDate?: string;
  users: { current: number; limit: number };
  conversations: { used: number; included: number };
  storage: { used: number; allocated: number };
  status: 'active' | 'suspended' | 'maintenance';
  region: string;
  integrations: string[];
  customization: { colors?: string; logo?: string; domain?: string };
  createdAt: string;
  lastActivity: string;
}

export interface AdminUser {
  id: number;
  avatar?: string;
  fullName: string;
  email: string;
  organization: string;
  organizationId: number;
  role: 'Super Admin' | 'Org Admin' | 'Supervisor' | 'Agent';
  permissions: string[];
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  lastLogin: string;
  lastLoginIP: string;
  conversationsHandled: number;
  averageRating: number;
  responseTime: string;
  createdAt: string;
  authMethod: 'local' | 'sso' | '2fa';
  preferences: { language: string; timezone: string; notifications: boolean };
}

export interface CampaignTemplate {
  id: number;
  name: string;
  icon: string;
  color: string;
  description: string;
  type: 'prospection' | 'satisfaction' | 'callback' | 'onboarding';
  parameters: Record<string, any>;
  conversionRate: string;
  duration: string;
}

export interface TwilioConfig {
  accountSid: string;
  authToken: string;
  numbers: Array<{
    number: string;
    type: 'primary' | 'backup' | 'dedicated';
    country: string;
    status: 'active' | 'inactive' | 'suspended';
  }>;
  webhookUrls: Record<string, string>;
}

export interface SecurityEvent {
  id: number;
  type: 'failed_login' | 'admin_action' | 'api_suspicious' | 'anomaly';
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  user?: string;
  ip: string;
  details: string;
  action: string;
  automated: boolean;
}

export interface SystemAlert {
  id: number;
  type: 'system' | 'security' | 'performance' | 'business';
  severity: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  timestamp: string;
  affected?: string;
  action?: string;
  resolved: boolean;
}
