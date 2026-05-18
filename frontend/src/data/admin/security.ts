
import { SecurityEvent, SystemAlert } from '@/types/admin';

export const mockSecurityEvents: SecurityEvent[] = [
  {
    id: 1,
    type: 'failed_login',
    severity: 'medium',
    timestamp: '2024-06-14 10:30:15',
    user: 'unknown@suspicious.com',
    ip: '192.168.100.250',
    details: 'Multiple failed login attempts',
    action: 'IP temporarily blocked',
    automated: true
  },
  {
    id: 2,
    type: 'admin_action',
    severity: 'low',
    timestamp: '2024-06-14 09:45:22',
    user: 'sarah.martinez@techcorp.com',
    ip: '192.168.1.100',
    details: 'Created new user account',
    action: 'Logged for audit',
    automated: true
  },
  {
    id: 3,
    type: 'api_suspicious',
    severity: 'high',
    timestamp: '2024-06-14 08:20:33',
    ip: '203.0.113.45',
    details: 'Rate limit exceeded by 400%',
    action: 'API key suspended',
    automated: true
  }
];

export const mockSystemAlerts: SystemAlert[] = [
  {
    id: 1,
    type: 'system',
    severity: 'warning',
    message: 'Espace disque faible - 85% utilisé',
    timestamp: '10 min',
    affected: 'Stockage principal',
    action: 'Nettoyer logs anciens',
    resolved: false
  },
  {
    id: 2,
    type: 'system',
    severity: 'info',
    message: 'Mise à jour système programmée à 02:00',
    timestamp: '1h',
    action: 'Notification utilisateurs',
    resolved: false
  },
  {
    id: 3,
    type: 'security',
    severity: 'error',
    message: 'Tentatives de connexion suspectes détectées',
    timestamp: '2h',
    affected: 'Authentification',
    action: 'Surveillance renforcée',
    resolved: false
  }
];
