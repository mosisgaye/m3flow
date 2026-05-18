
import { apiService } from './apiService';
import { 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  User, 
  ForgotPasswordRequest,
  ResetPasswordRequest 
} from '@/types/auth';

class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    console.log('🔐 Attempting login...');
    const response = await apiService.post<AuthResponse>('/auth/login', credentials);
    
    if (response.accessToken && response.refreshToken) {
      apiService.setTokens(response.accessToken, response.refreshToken);
      console.log('✅ Login successful');
    }
    
    return response;
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    console.log('📝 Attempting registration...');
    const response = await apiService.post<AuthResponse>('/auth/register', userData);
    
    if (response.accessToken && response.refreshToken) {
      apiService.setTokens(response.accessToken, response.refreshToken);
      console.log('✅ Registration successful');
    }
    
    return response;
  }

  async getCurrentUser(): Promise<User> {
    console.log('👤 Fetching current user...');
    return apiService.get<User>('/auth/me');
  }

  async logout(): Promise<void> {
    console.log('🚪 Logging out...');
    try {
      await apiService.post('/auth/logout');
    } catch (error) {
      console.warn('⚠️ Logout API call failed, clearing tokens anyway');
    } finally {
      apiService.clearTokens();
      console.log('✅ Logout completed');
    }
  }

  async forgotPassword(email: ForgotPasswordRequest): Promise<void> {
    console.log('🔑 Requesting password reset...');
    await apiService.post('/auth/forgot-password', email);
    console.log('✅ Password reset email sent');
  }

  async resetPassword(data: ResetPasswordRequest): Promise<void> {
    console.log('🔄 Resetting password...');
    await apiService.post('/auth/reset-password', data);
    console.log('✅ Password reset successful');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken');
  }
}

export const authService = new AuthService();
