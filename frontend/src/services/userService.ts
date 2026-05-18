import { apiService } from './apiService';
import { organizationService, OrganizationUser } from './organizationService';
import { authService } from './authService';

export interface BackendUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'admin' | 'supervisor' | 'agent' | 'user';
  organizationId?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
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

class UserService {
  async getUsers(): Promise<BackendUser[]> {
    console.log('👥 Fetching users from organizations...');
    try {
      // Récupérer les utilisateurs via les organisations
      const organizations = await organizationService.getOrganizations();
      
      // Extraire tous les utilisateurs de toutes les organisations
      const allUsers: BackendUser[] = [];
      organizations.forEach(org => {
        if (org.users && Array.isArray(org.users)) {
          org.users.forEach((user: OrganizationUser) => {
            // Adapter la structure si nécessaire
            allUsers.push({
              id: user.id,
              email: user.email,
              firstName: user.profile?.firstName || '',
              lastName: user.profile?.lastName || '',
              role: user.role || 'user',
              organizationId: org.id,
              isActive: true, // Par défaut si non fourni
              createdAt: user.profile?.createdAt || '',
              updatedAt: user.profile?.updatedAt || '',
              profile: user.profile
            });
          });
        }
      });
      
      console.log(`✅ Found ${allUsers.length} users across all organizations`);
      return allUsers;
    } catch (error) {
      console.error('❌ Failed to fetch users:', error);
      throw error;
    }
  }

  async getUser(id: string): Promise<BackendUser> {
    console.log(`👤 Fetching user ${id}...`);
    // Obtenir l'utilisateur depuis la liste
    const users = await this.getUsers();
    const user = users.find(u => u.id === id);
    
    if (!user) {
      throw new Error(`User ${id} not found`);
    }
    
    return user;
  }

  async getCurrentUser(): Promise<BackendUser> {
    console.log('👤 Fetching current user...');
    const authUser = await authService.getCurrentUser();
    
    // Adapter la structure depuis le type User de auth
    return {
      id: authUser.id,
      email: authUser.email,
      firstName: authUser.firstName || '',
      lastName: authUser.lastName || '',
      role: (authUser.role || 'user') as BackendUser['role'],
      organizationId: authUser.organizationId,
      isActive: true,
      createdAt: authUser.createdAt || '',
      updatedAt: authUser.updatedAt || ''
    };
  }

  async createUser(data: Omit<BackendUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<BackendUser> {
    console.log('➕ Creating new user via auth/register...');
    
    try {
      // Utiliser auth/register pour créer l'utilisateur
      // Note: Le endpoint register n'accepte pas le champ 'role'
      const { role, isActive, ...registerData } = data;
      
      const response = await apiService.post<any>('/auth/register', {
        email: data.email,
        password: 'TempPassword123!', // Mot de passe temporaire
        firstName: data.firstName,
        lastName: data.lastName,
        organizationId: data.organizationId
      });
      
      console.log('✅ User created successfully via auth/register');
      
      // Retourner l'utilisateur créé avec la structure attendue
      const createdUser = response.user;
      return {
        id: createdUser.id,
        email: createdUser.email,
        firstName: createdUser.profile?.firstName || data.firstName,
        lastName: createdUser.profile?.lastName || data.lastName,
        role: createdUser.role || 'user', // Par défaut 'user'
        organizationId: createdUser.organizationId,
        isActive: true,
        createdAt: createdUser.createdAt,
        updatedAt: createdUser.updatedAt,
        profile: createdUser.profile
      };
      
    } catch (error) {
      console.error('❌ Failed to create user:', error);
      throw error;
    }
  }

  async updateUser(id: string, data: Partial<BackendUser>): Promise<BackendUser> {
    console.log(`✏️ Updating user ${id}...`);
    // Note: Cette fonctionnalité nécessite un endpoint backend
    // Pour l'instant, on simule la mise à jour
    console.warn('⚠️ User update endpoint not available in backend');
    
    const user = await this.getUser(id);
    return { ...user, ...data };
  }

  async deleteUser(id: string): Promise<void> {
    console.log(`🗑️ Deleting user ${id}...`);
    // Note: Cette fonctionnalité nécessite un endpoint backend
    console.warn('⚠️ User delete endpoint not available in backend');
    
    // Pour l'instant, on ne fait rien
    throw new Error('User deletion not implemented in backend');
  }

  async activateUser(id: string): Promise<BackendUser> {
    console.log(`✅ Activating user ${id}...`);
    // Note: Cette fonctionnalité nécessite un endpoint backend
    return this.updateUser(id, { isActive: true });
  }

  async deactivateUser(id: string): Promise<BackendUser> {
    console.log(`❌ Deactivating user ${id}...`);
    // Note: Cette fonctionnalité nécessite un endpoint backend
    return this.updateUser(id, { isActive: false });
  }
}

export const userService = new UserService();