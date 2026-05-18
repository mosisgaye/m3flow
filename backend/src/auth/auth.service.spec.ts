// src/auth/auth.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { PrismaService } from '../database/prisma.service';
import { UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

// Mock PrismaService
const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  organization: {
    create: jest.fn(),
  },
  session: {
    create: jest.fn(),
  },
};

// Mock JwtService
const mockJwtService = {
  sign: jest.fn(() => 'mock-jwt-token'),
};

// Mock bcrypt
jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn(() => 'hashed-password'),
}));

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    it('should return user if credentials are valid', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        encryptedPassword: 'hashed-password',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      };
      
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      
      const result = await service.validateUser('test@example.com', 'password');
      
      expect(result).toEqual({
        id: 'user-id',
        email: 'test@example.com',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
        },
      });
      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
        include: { profile: true },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith('password', 'hashed-password');
    });

    it('should return null if user is not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      
      const result = await service.validateUser('nonexistent@example.com', 'password');
      
      expect(result).toBeNull();
    });

    it('should return null if password is invalid', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        encryptedPassword: 'hashed-password',
      };
      
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);
      
      const result = await service.validateUser('test@example.com', 'wrong-password');
      
      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return user and token on successful login', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
        role: 'user',
        organizationId: 'org-id',
      };
      
      // Mock the validateUser method to return a user
      jest.spyOn(service, 'validateUser').mockResolvedValue(mockUser);
      
      const result = await service.login({
        email: 'test@example.com',
        password: 'password',
      });
      
      expect(result).toEqual({
        user: mockUser,
        token: 'mock-jwt-token',
      });
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'user-id' },
        data: { lastSignInAt: expect.any(Date) },
      });
    });

    it('should throw UnauthorizedException if credentials are invalid', async () => {
      // Mock the validateUser method to return null
      jest.spyOn(service, 'validateUser').mockResolvedValue(null);
      
      await expect(
        service.login({
          email: 'test@example.com',
          password: 'wrong-password',
        })
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('register', () => {
    it('should create a new user with organization and return user and token', async () => {
      // Mock user findUnique to return null (user doesn't exist)
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      
      // Mock organization creation
      mockPrismaService.organization.create.mockResolvedValue({
        id: 'new-org-id',
        name: 'Test Organization',
      });
      
      // Mock user creation
      const mockCreatedUser = {
        id: 'new-user-id',
        email: 'new@example.com',
        encryptedPassword: 'hashed-password',
        role: 'user',
        organizationId: 'new-org-id',
        profile: {
          firstName: 'New',
          lastName: 'User',
        },
      };
      mockPrismaService.user.create.mockResolvedValue(mockCreatedUser);
      
      const result = await service.register({
        email: 'new@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
        organizationName: 'Test Organization',
      });
      
      // Verify organization was created
      expect(mockPrismaService.organization.create).toHaveBeenCalledWith({
        data: {
          name: 'Test Organization',
        },
      });
      
      // Verify user was created with correct data
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          email: 'new@example.com',
          encryptedPassword: 'hashed-password',
          organizationId: 'new-org-id',
          role: 'user',
          emailConfirmedAt: expect.any(Date),
          profile: {
            create: {
              firstName: 'New',
              lastName: 'User',
            },
          },
        },
        include: {
          profile: true,
        },
      });
      
      // Verify session was created
      expect(mockPrismaService.session.create).toHaveBeenCalledWith({
        data: {
          userId: 'new-user-id',
        },
      });
      
      // Verify correct response
      expect(result).toEqual({
        user: {
          id: 'new-user-id',
          email: 'new@example.com',
          role: 'user',
          organizationId: 'new-org-id',
          profile: {
            firstName: 'New',
            lastName: 'User',
          },
        },
        token: 'mock-jwt-token',
      });
    });

    it('should throw ConflictException if user already exists', async () => {
      // Mock user findUnique to return a user (user exists)
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'existing-user-id',
        email: 'existing@example.com',
      });
      
      await expect(
        service.register({
          email: 'existing@example.com',
          password: 'password123',
          firstName: 'Existing',
          lastName: 'User',
          organizationName: 'Test Organization',
        })
      ).rejects.toThrow(ConflictException);
    });

    it('should throw BadRequestException if organization information is missing', async () => {
      // Mock user findUnique to return null (user doesn't exist)
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      
      await expect(
        service.register({
          email: 'new@example.com',
          password: 'password123',
          firstName: 'New',
          lastName: 'User',
          // No organizationId or organizationName
        })
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('forgotPassword', () => {
    it('should update user with recovery token when user exists', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
      };
      
      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
      
      const result = await service.forgotPassword({
        email: 'test@example.com',
      });
      
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'user-id' },
        data: {
          recoveryToken: expect.any(String),
          recoverySentAt: expect.any(Date),
        },
      });
      
      expect(result).toEqual({
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    });

    it('should return success message even if user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      
      const result = await service.forgotPassword({
        email: 'nonexistent@example.com',
      });
      
      // Verify user.update was not called
      expect(mockPrismaService.user.update).not.toHaveBeenCalled();
      
      // Verify the same success message is returned (prevents email enumeration)
      expect(result).toEqual({
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    });
  });

  describe('resetPassword', () => {
    it('should update user password when token is valid', async () => {
      const mockUser = {
        id: 'user-id',
        email: 'test@example.com',
      };
      
      // Mock findFirst to return a user (token is valid)
      mockPrismaService.user.findFirst.mockResolvedValue(mockUser);
      
      const result = await service.resetPassword({
        password: 'new-password',
        token: 'valid-token',
      });
      
      // Verify password was updated and token was cleared
      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'user-id' },
        data: {
          encryptedPassword: 'hashed-password',
          recoveryToken: null,
          recoverySentAt: null,
        },
      });
      
      expect(result).toEqual({
        message: 'Password has been reset successfully',
      });
    });

    it('should throw BadRequestException if token is invalid', async () => {
      // Mock findFirst to return null (token is invalid)
      mockPrismaService.user.findFirst.mockResolvedValue(null);
      
      await expect(
        service.resetPassword({
          password: 'new-password',
          token: 'invalid-token',
        })
      ).rejects.toThrow(BadRequestException);
    });
  });
});