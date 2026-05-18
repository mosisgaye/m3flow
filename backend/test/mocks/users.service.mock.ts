// test/mocks/users.service.mock.ts
import { UpdateProfileDto } from '../../src/users/dto/update-profile.dto';
import { ChangePasswordDto } from '../../src/users/dto/change-password.dto';
import { User, Profile } from '@prisma/client';

// Interface pour garantir que le mock implémente toutes les méthodes nécessaires
interface UsersServiceInterface {
  findById(id: string): Promise<User & { profile?: Profile }>;
  updateProfile(userId: string, data: UpdateProfileDto): Promise<Profile>;
  changePassword(userId: string, data: ChangePasswordDto): Promise<{ message: string }>;
  uploadAvatar(userId: string, fileUrl: string): Promise<Profile>;
}

// Mock du service implémentant l'interface
export const mockUsersService: jest.Mocked<UsersServiceInterface> = {
  findById: jest.fn().mockImplementation(id => Promise.resolve({
    id,
    email: 'test@example.com',
    role: 'user',
    organizationId: 'org-123',
    createdAt: new Date(),
    updatedAt: new Date(),
    profile: {
      id: 'profile-123',
      firstName: 'Test',
      lastName: 'User',
      userId: id,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  })),
  
  updateProfile: jest.fn().mockImplementation((userId, data) => Promise.resolve({
    id: 'profile-123',
    firstName: data.firstName || 'Updated',
    lastName: data.lastName || 'Name',
    jobTitle: data.jobTitle || 'Senior Developer',
    department: data.department || 'Engineering',
    userId,
    createdAt: new Date(),
    updatedAt: new Date()
  })),
  
  changePassword: jest.fn().mockImplementation((userId, data) => {
    // Vérifier le mot de passe actuel pour simuler le cas d'erreur
    if (data.currentPassword === 'WrongPassword123') {
      return Promise.reject(new Error('Current password is incorrect'));
    }
    return Promise.resolve({ message: 'Password changed successfully' });
  }),
  
  uploadAvatar: jest.fn().mockImplementation((userId, fileUrl) => Promise.resolve({
    id: 'profile-123',
    firstName: 'Test',
    lastName: 'User',
    avatarUrl: fileUrl,
    userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }))
};

// Utilitaire pour réinitialiser les mocks
export const resetMockUsersService = () => {
  Object.values(mockUsersService).forEach(method => {
    if (jest.isMockFunction(method)) {
      method.mockReset();
    }
  });
};