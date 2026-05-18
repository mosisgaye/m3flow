
// Configuration dynamique selon l'environnement
const getBaseUrl = () => {
  // Utiliser les variables d'environnement avec fallback pour développement
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  
  if (envUrl) {
    return envUrl;
  }
  
  // Fallback pour développement local
  if (import.meta.env.DEV) {
    return 'http://localhost:3001/api/v1';
  }
  
  // Production - à configurer avec votre domaine
  return 'https://api.m3flow.com';
};

export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  API_VERSION: '',  // NestJS utilise directement les routes sans /api/v1
  ENDPOINTS: {
    // Auth - Endpoints d'authentification backend
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    
    // Health check
    HEALTH: '/health',
    
    // Users
    USERS: '/users',
    
    // Organizations
    ORGANIZATIONS: '/organizations',
    
    // Documents
    DOCUMENTS: '/documents',
    
    // Conversations
    CONVERSATIONS: '/conversations',
    
    // Workflows
    WORKFLOWS: '/workflows',
    
    // Voice Calls - Enhanced with complete management
    CALLS: '/calls',
    VOICE: '/voice',
    VONAGE_CALLS: '/calls/vonage',
    WEBRTC_CALLS: '/calls/webrtc',
    CALL_HISTORY: '/calls/history',
    CALL_STATISTICS: '/calls/statistics',
    CALL_TRANSFER: '/calls/transfer',
    
    // Agents
    AGENTS: '/agents',
    
    // Context
    CONTEXT: '/context',
    
    // Campaigns
    CAMPAIGNS: '/campaigns',
    
    // Webhooks
    WEBHOOKS: '/webhooks',
    
    // Monitoring & Surveillance
    MONITORING: '/monitoring',
    
    // Global Settings
    SETTINGS: '/settings'
  }
};

export const getApiUrl = (endpoint: string) => {
  return `${API_CONFIG.BASE_URL}${API_CONFIG.API_VERSION}${endpoint}`;
};

console.log('🌐 API Configuration:', {
  baseUrl: API_CONFIG.BASE_URL,
  version: API_CONFIG.API_VERSION,
  backend: 'NestJS via ngrok (Auth + Knowledge + Conversations + Campaigns + Calls + Settings)',
  authMode: 'Backend JWT Authentication',
  integrations: ['Vonage', 'WebRTC', 'Webhooks', 'Global Settings']
});
