
import { apiService } from './apiService';
import { API_CONFIG } from '@/config/api';
import { GlobalSettings, SettingsCategory, SystemConfiguration } from '@/types/settings';

export class SettingsService {
  // Récupérer tous les paramètres par catégorie
  async getSettingsByCategory(): Promise<SettingsCategory[]> {
    console.log('📋 Fetching settings by category...');
    return apiService.get<SettingsCategory[]>(`${API_CONFIG.ENDPOINTS.SETTINGS}/categories`);
  }

  // Récupérer un paramètre spécifique
  async getSetting(key: string): Promise<GlobalSettings> {
    console.log(`🔍 Fetching setting: ${key}`);
    return apiService.get<GlobalSettings>(`${API_CONFIG.ENDPOINTS.SETTINGS}/${key}`);
  }

  // Mettre à jour un paramètre
  async updateSetting(key: string, value: any): Promise<GlobalSettings> {
    console.log(`✏️ Updating setting ${key}:`, value);
    return apiService.put<GlobalSettings>(`${API_CONFIG.ENDPOINTS.SETTINGS}/${key}`, { value });
  }

  // Mettre à jour plusieurs paramètres
  async updateMultipleSettings(settings: Record<string, any>): Promise<GlobalSettings[]> {
    console.log('📝 Updating multiple settings:', Object.keys(settings));
    return apiService.put<GlobalSettings[]>(`${API_CONFIG.ENDPOINTS.SETTINGS}/bulk`, { settings });
  }

  // Récupérer la configuration système complète
  async getSystemConfiguration(): Promise<SystemConfiguration> {
    console.log('⚙️ Fetching system configuration...');
    return apiService.get<SystemConfiguration>(`${API_CONFIG.ENDPOINTS.SETTINGS}/config`);
  }

  // Réinitialiser aux valeurs par défaut
  async resetToDefaults(category?: string): Promise<void> {
    console.log(`🔄 Resetting settings${category ? ` for category: ${category}` : ' (all)'}`);
    const endpoint = category 
      ? `${API_CONFIG.ENDPOINTS.SETTINGS}/reset/${category}`
      : `${API_CONFIG.ENDPOINTS.SETTINGS}/reset`;
    return apiService.post(endpoint, {});
  }

  // Exporter la configuration
  async exportConfiguration(): Promise<Blob> {
    console.log('📤 Exporting configuration...');
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.API_VERSION}${API_CONFIG.ENDPOINTS.SETTINGS}/export`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.blob();
  }

  // Importer la configuration
  async importConfiguration(file: File): Promise<void> {
    console.log('📥 Importing configuration...');
    const formData = new FormData();
    formData.append('config', file);
    
    return apiService.post(`${API_CONFIG.ENDPOINTS.SETTINGS}/import`, formData);
  }

  // Valider la configuration
  async validateConfiguration(): Promise<{ valid: boolean; errors: string[] }> {
    console.log('✅ Validating configuration...');
    return apiService.get(`${API_CONFIG.ENDPOINTS.SETTINGS}/validate`);
  }
}

export const settingsService = new SettingsService();
