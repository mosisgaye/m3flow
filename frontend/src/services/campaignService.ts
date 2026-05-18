
import { apiService } from './apiService';
import { API_CONFIG } from '@/config/api';

export interface Campaign {
  id: string;
  name: string;
  description: string;
  type: 'outbound' | 'inbound' | 'mixed';
  status: 'draft' | 'active' | 'paused' | 'completed';
  startDate: string;
  endDate?: string;
  targetContacts: number;
  contactedContacts: number;
  objectif: string;
  script?: string;
  createdAt: string;
  updatedAt: string;
  organizationId: string;
}

export interface CampaignContact {
  id: string;
  campaignId: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  company?: string;
  status: 'pending' | 'called' | 'answered' | 'voicemail' | 'busy' | 'no_answer' | 'callback' | 'converted' | 'do_not_call';
  lastCallAt?: string;
  callAttempts: number;
  notes?: string;
}

export interface CampaignStats {
  totalContacts: number;
  contactedContacts: number;
  answeredCalls: number;
  voicemails: number;
  busySignals: number;
  noAnswers: number;
  conversions: number;
  conversionRate: number;
  averageCallDuration: number;
  totalCallTime: number;
}

class CampaignService {
  async getCampaigns(): Promise<Campaign[]> {
    console.log('📊 Fetching campaigns...');
    return apiService.get<Campaign[]>(API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns');
  }

  async getCampaign(id: string): Promise<Campaign> {
    console.log('📊 Fetching campaign:', id);
    return apiService.get<Campaign>(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${id}`);
  }

  async createCampaign(data: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<Campaign> {
    console.log('➕ Creating campaign:', data.name);
    return apiService.post<Campaign>(API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns', data);
  }

  async updateCampaign(id: string, data: Partial<Campaign>): Promise<Campaign> {
    console.log('✏️ Updating campaign:', id);
    return apiService.put<Campaign>(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${id}`, data);
  }

  async deleteCampaign(id: string): Promise<void> {
    console.log('🗑️ Deleting campaign:', id);
    return apiService.delete(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${id}`);
  }

  async startCampaign(id: string): Promise<Campaign> {
    console.log('▶️ Starting campaign:', id);
    return apiService.post<Campaign>(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${id}/start`);
  }

  async pauseCampaign(id: string): Promise<Campaign> {
    console.log('⏸️ Pausing campaign:', id);
    return apiService.post<Campaign>(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${id}/pause`);
  }

  async getCampaignContacts(campaignId: string): Promise<CampaignContact[]> {
    console.log('👥 Fetching campaign contacts:', campaignId);
    return apiService.get<CampaignContact[]>(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${campaignId}/contacts`);
  }

  async addContactsToCampaign(campaignId: string, contacts: Omit<CampaignContact, 'id' | 'campaignId'>[]): Promise<CampaignContact[]> {
    console.log('➕ Adding contacts to campaign:', campaignId, contacts.length);
    return apiService.post<CampaignContact[]>(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${campaignId}/contacts`, { contacts });
  }

  async updateContactStatus(campaignId: string, contactId: string, status: CampaignContact['status'], notes?: string): Promise<CampaignContact> {
    console.log('✏️ Updating contact status:', contactId, status);
    return apiService.patch<CampaignContact>(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${campaignId}/contacts/${contactId}`, { status, notes });
  }

  async getCampaignStats(campaignId: string): Promise<CampaignStats> {
    console.log('📈 Fetching campaign stats:', campaignId);
    return apiService.get<CampaignStats>(`${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${campaignId}/stats`);
  }

  async importContacts(campaignId: string, file: File): Promise<{ imported: number; errors: string[] }> {
    console.log('📤 Importing contacts for campaign:', campaignId);
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.API_VERSION}${API_CONFIG.ENDPOINTS.CAMPAIGNS || '/campaigns'}/${campaignId}/import`, {
      method: 'POST',
      body: formData,
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        'ngrok-skip-browser-warning': 'any'
      }
    });

    if (!response.ok) {
      throw new Error('Import failed');
    }

    return response.json();
  }
}

export const campaignService = new CampaignService();
