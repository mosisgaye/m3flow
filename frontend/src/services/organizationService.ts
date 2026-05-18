import { apiService } from './apiService';
import { API_CONFIG } from '@/config/api';

export interface OrganizationUser {
  id: string;
  email: string;
  role: 'admin' | 'supervisor' | 'agent' | 'user';
  profile?: {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    jobTitle: string | null;
    department: string | null;
    preferences: any;
    createdAt: string;
    updatedAt: string;
  };
}

export interface BackendOrganization {
  id: string;
  name: string;
  description?: string | null;
  apiKey?: string;
  createdAt: string;
  updatedAt: string;
  users?: OrganizationUser[]; // Ajout de la propriété users
}

class OrganizationService {
  async getOrganizations(): Promise<BackendOrganization[]> {
    console.log('🏢 Fetching organizations from backend...');
    return apiService.get<BackendOrganization[]>(API_CONFIG.ENDPOINTS.ORGANIZATIONS);
  }

  async createOrganization(data: Omit<BackendOrganization, 'id' | 'createdAt' | 'updatedAt' | 'users'>): Promise<BackendOrganization> {
    console.log('➕ Creating organization:', data.name);
    return apiService.post<BackendOrganization>(API_CONFIG.ENDPOINTS.ORGANIZATIONS, data);
  }

  async updateOrganization(id: string, data: Partial<BackendOrganization>): Promise<BackendOrganization> {
    console.log('✏️ Updating organization:', id);
    return apiService.put<BackendOrganization>(`${API_CONFIG.ENDPOINTS.ORGANIZATIONS}/${id}`, data);
  }

  async deleteOrganization(id: string): Promise<void> {
    console.log('🗑️ Deleting organization:', id);
    return apiService.delete(`${API_CONFIG.ENDPOINTS.ORGANIZATIONS}/${id}`);
  }
}

export const organizationService = new OrganizationService();