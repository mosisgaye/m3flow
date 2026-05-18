
import { AdminUser } from '@/types/admin';

export const mockUsers: AdminUser[] = [
  {
    id: 1,
    fullName: 'Sarah Martinez',
    email: 'sarah.martinez@techcorp.com',
    organization: 'TechCorp Solutions',
    organizationId: 1,
    role: 'Org Admin',
    permissions: ['manage_users', 'view_analytics', 'configure_system'],
    status: 'active',
    lastLogin: '2024-06-14 14:30',
    lastLoginIP: '192.168.1.100',
    conversationsHandled: 0,
    averageRating: 0,
    responseTime: 'N/A',
    createdAt: '2024-01-15',
    authMethod: 'sso',
    preferences: { language: 'fr', timezone: 'Europe/Paris', notifications: true }
  },
  {
    id: 2,
    fullName: 'Marc Laurent',
    email: 'marc.laurent@techcorp.com',
    organization: 'TechCorp Solutions',
    organizationId: 1,
    role: 'Agent',
    permissions: ['handle_conversations', 'view_knowledge_base'],
    status: 'active',
    lastLogin: '2024-06-14 09:15',
    lastLoginIP: '192.168.1.101',
    conversationsHandled: 234,
    averageRating: 4.8,
    responseTime: '1m 23s',
    createdAt: '2024-02-01',
    authMethod: 'local',
    preferences: { language: 'fr', timezone: 'Europe/Paris', notifications: true }
  },
  {
    id: 3,
    fullName: 'Emma Martin',
    email: 'emma.martin@bigretail.com',
    organization: 'BigRetail Corp',
    organizationId: 3,
    role: 'Supervisor',
    permissions: ['manage_team', 'view_analytics', 'configure_campaigns'],
    status: 'active',
    lastLogin: '2024-06-14 11:45',
    lastLoginIP: '10.0.1.50',
    conversationsHandled: 89,
    averageRating: 4.9,
    responseTime: '2m 05s',
    createdAt: '2024-06-01',
    authMethod: '2fa',
    preferences: { language: 'en', timezone: 'America/New_York', notifications: false }
  }
];
