
import { getApiUrl } from '@/config/api';

class ApiService {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    // Récupérer les tokens du localStorage au démarrage
    this.accessToken = localStorage.getItem('accessToken');
    this.refreshToken = localStorage.getItem('refreshToken');
    
    // Vérifier la connectivité au démarrage
    this.checkConnectivity();
  }

  async checkConnectivity(): Promise<boolean> {
    try {
      console.log('🔍 Checking backend connectivity...');
      const response = await fetch(getApiUrl('/health'), {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'any'
        },
        signal: AbortSignal.timeout(10000) // 10 secondes timeout
      });
      
      console.log(`📊 Health Check Response Status: ${response.status} ${response.statusText}`);
      console.log(`📄 Content-Type: ${response.headers.get('content-type')}`);
      
      const isOnline = response.ok;
      console.log(`🌐 Backend Status: ${isOnline ? 'Online ✅' : 'Offline ❌'}`);
      
      if (isOnline) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await response.json();
          console.log('📡 Health Check Response:', data);
        } else {
          console.warn('⚠️ Backend returned non-JSON response (possibly ngrok warning page)');
          const text = await response.text();
          console.log('📄 Response text preview:', text.substring(0, 200));
        }
      } else {
        console.error('❌ Health check failed with status:', response.status);
      }
      
      return isOnline;
    } catch (error) {
      console.error('❌ Backend connectivity check failed:', error);
      return false;
    }
  }

  setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    console.log('🔐 Tokens saved successfully');
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    console.log('🗑️ Tokens cleared');
  }

  getAuthHeaders() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'ngrok-skip-browser-warning': 'any',
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    return headers;
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = getApiUrl(endpoint);
    const config: RequestInit = {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers,
      },
    };

    console.log(`🚀 Backend Request: ${config.method || 'GET'} ${url}`);
    console.log('📋 Request Headers:', config.headers);

    try {
      let response = await fetch(url, {
        ...config,
        signal: AbortSignal.timeout(15000) // 15 secondes timeout
      });

      console.log(`📊 Response Status: ${response.status} ${response.statusText}`);
      console.log(`📄 Response Content-Type: ${response.headers.get('content-type')}`);

      // Si token expiré, essayer de le rafraîchir
      if (response.status === 401 && this.refreshToken) {
        console.log('🔄 Token expired, attempting refresh...');
        const refreshed = await this.refreshAccessToken();
        
        if (refreshed) {
          // Retry la requête avec le nouveau token
          response = await fetch(url, {
            ...config,
            headers: {
              ...this.getAuthHeaders(),
              ...options.headers,
            },
          });
        }
      }

      if (!response.ok) {
        const contentType = response.headers.get('content-type');
        let errorData;
        
        if (contentType && contentType.includes('application/json')) {
          try {
            errorData = await response.json();
          } catch {
            const errorText = await response.text();
            errorData = { message: errorText };
          }
        } else {
          // Probablement une page d'erreur HTML de ngrok
          const errorText = await response.text();
          console.error('❌ Non-JSON error response (HTML):', errorText.substring(0, 300));
          errorData = { message: 'Backend returned HTML instead of JSON. Check ngrok configuration.' };
        }
        
        console.error('❌ Backend Error:', {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
          url: url
        });
        
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.warn('⚠️ Backend returned non-JSON response');
        const text = await response.text();
        console.log('📄 Response text:', text.substring(0, 300));
        throw new Error('Backend returned non-JSON response');
      }

      const data = await response.json();
      console.log('✅ Backend Response received successfully');
      return data;

    } catch (error) {
      console.error('❌ Backend Request failed:', {
        error: error,
        url: url,
        method: config.method || 'GET'
      });
      throw error;
    }
  }

  async refreshAccessToken(): Promise<boolean> {
    if (!this.refreshToken) return false;

    try {
      const response = await fetch(getApiUrl('/auth/refresh'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'any',
        },
        body: JSON.stringify({
          refreshToken: this.refreshToken,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        this.setTokens(data.accessToken, data.refreshToken);
        console.log('✅ Token refreshed successfully');
        return true;
      }
    } catch (error) {
      console.error('❌ Failed to refresh token:', error);
    }

    this.clearTokens();
    return false;
  }

  // Méthodes raccourcies
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiService = new ApiService();
