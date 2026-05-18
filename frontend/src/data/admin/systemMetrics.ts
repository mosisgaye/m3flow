
import { SystemMetrics, ResourceMetrics } from '@/types/admin';

export const mockSystemMetrics: SystemMetrics = {
  totalUsers: { value: 1247, trend: 12, active: 1156, inactive: 91 },
  activeOrganizations: { value: 23, newThisMonth: 3, active: 18, trial: 3, suspended: 2 },
  totalConversations: { value: 89432, trend: 8, byChannel: { chat: 45000, phone: 25000, email: 19432 } },
  apiCalls24h: { value: 2847593, load: 67, byService: { auth: 500000, conversations: 1200000, ai: 800000 } }
};

export const mockResourceMetrics: ResourceMetrics = {
  cpu: { usage: 67, status: 'healthy', trend: [45, 52, 48, 67, 71, 65, 67] },
  memory: { usage: 72, status: 'healthy', distribution: { app: 45, cache: 15, system: 12 } },
  disk: { usage: 45, projected: 52, status: 'healthy' }
};
