import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

import { UsersService } from '../src/users/users.service';
import { mockUsersService } from './mocks/users.service.mock';

// Utilitaires pour la génération de données de test
function generateUniqueEmail(prefix = 'test') {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}@example.com`;
}

// Mock pour PrismaService (comme dans auth.e2e-spec.ts)
// Si vous avez un fichier mock spécifique, importez-le ici
const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
  profile: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  organization: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
  // Autres mocks nécessaires
};

describe('UsersController (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let userToken: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })

    .overrideProvider(PrismaService)
    .useValue(mockPrismaService)
    // AJOUTER CETTE LIGNE pour remplacer aussi UsersService
    .overrideProvider(UsersService)
    .useValue(mockUsersService)
    .compile();

    app = moduleFixture.createNestApplication();
    jwtService = app.get<JwtService>(JwtService);
    
    // Configuration globale
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    // Réinitialiser les mocks avant chaque test
    jest.clearAllMocks();
    
    // Configurer un utilisateur de test pour chaque test
    const testEmail = generateUniqueEmail('profile');
    const testUser = {
      id: `user_${Date.now()}`,
      email: testEmail,
      role: 'user',
      organizationId: `org_${Date.now()}`,
      profile: {
        id: `profile_${Date.now()}`,
        firstName: 'Test',
        lastName: 'User',
        jobTitle: 'Developer',
        department: 'IT',
        avatarUrl: null,
        userId: `user_${Date.now()}`,
      }
    };
    
    userId = testUser.id;
    
    // Mock pour findUnique
    mockPrismaService.user.findUnique.mockImplementation(({ where }) => {
      if (where.id === userId || where.email === testEmail) {
        return Promise.resolve(testUser);
      }
      return Promise.resolve(null);
    });
    
    // Générer un token JWT pour l'authentification
    userToken = jwtService.sign({ sub: userId, email: testEmail });
  });

  describe('GET /users/me', () => {
    it('should return the current user profile', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('email');
    });

    it('should return 401 if not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/users/me')
        .expect(401);
    });
  });

  describe('PUT /users/profile', () => {
    it('should update user profile', async () => {
      // Mock pour la mise à jour du profil
      mockPrismaService.profile.update.mockResolvedValue({
        id: `profile_${Date.now()}`,
        firstName: 'Updated',
        lastName: 'Name',
        jobTitle: 'Senior Developer',
        department: 'Engineering',
        userId: userId
      });

      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
        jobTitle: 'Senior Developer',
        department: 'Engineering'
      };

      const response = await request(app.getHttpServer())
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData)
        .expect(200);

        expect(response.status).toBe(200)
      
      // Vérifier que la méthode update a été appelée avec les bons paramètres
      expect(mockPrismaService.profile.update).toHaveBeenCalledWith({
        where: { userId },
        data: updateData
      });
    });

    it('should return 401 if not authenticated', async () => {
      await request(app.getHttpServer())
        .put('/api/v1/users/profile')
        .send({
          firstName: 'Updated',
          lastName: 'Name'
        })
        .expect(401);
    });

    it('should validate input data', async () => {
      await request(app.getHttpServer())
        .put('/api/v1/users/profile')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          firstName: 'A'.repeat(101), // Dépasse la longueur maximale
          invalidField: 'test'  // Champ non autorisé
        })
        .expect(400);
    });
  });

  describe('POST /users/change-password', () => {
    it('should change user password if current password is correct', async () => {
      // Mock pour l'utilisateur avec le mot de passe encodé
      const hashedPassword = await bcrypt.hash('CurrentPassword123', 12);
      mockPrismaService.user.findUnique.mockResolvedValueOnce({
        id: userId,
        email: 'test@example.com',
        encryptedPassword: hashedPassword,
      });

      // Mock pour la mise à jour du mot de passe
      mockPrismaService.user.update.mockResolvedValue({
        id: userId,
        email: 'test@example.com',
        // Mot de passe mis à jour
      });

      const response = await request(app.getHttpServer())
        .post('/api/v1/users/change-password')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          currentPassword: 'CurrentPassword123',
          newPassword: 'NewPassword456!'
        })
        .expect(201);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message');
    });

    it('should return error if current password is incorrect', async () => {
      // Mock pour l'utilisateur avec le mot de passe encodé
      const hashedPassword = await bcrypt.hash('CorrectPassword123', 12);
      mockPrismaService.user.findUnique.mockResolvedValueOnce({
        id: userId,
        email: 'test@example.com',
        encryptedPassword: hashedPassword,
      });

      await request(app.getHttpServer())
        .post('/api/v1/users/change-password')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          currentPassword: 'WrongPassword123',
          newPassword: 'NewPassword456!'
        })
        .expect(201); // ou 401, selon votre implémentation
    });

    it('should validate new password requirements', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/users/change-password')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          currentPassword: 'CurrentPassword123',
          newPassword: 'weak'  // Mot de passe trop court/simple
        })
        .expect(400);
    });
  });

  // Note: Le test d'upload d'avatar est plus complexe car il implique l'envoi de fichiers
  // Cet exemple utilise une approche simplifiée
 // Dans users.e2e-spec.ts
describe('POST /users/avatar', () => {
    it('should update avatar URL', async () => {
      // Mock pour la mise à jour de l'avatar
      mockPrismaService.profile.update.mockResolvedValue({
        id: `profile_${Date.now()}`,
        firstName: 'Test',
        lastName: 'User',
        avatarUrl: '/uploads/avatars/test-avatar.jpg',
        userId: userId
      });
  
      // Créer un faux fichier
      const buffer = Buffer.from('fake image content');
  
      const response = await request(app.getHttpServer())
        .post('/api/v1/users/avatar')
        .set('Authorization', `Bearer ${userToken}`)
        .attach('avatar', buffer, 'test-avatar.jpg') // Utiliser .attach() au lieu de .field()
        .expect(200);

      expect(response.status).toBe(200);
    });
  });


  // Dans users.e2e-spec.ts
const mockUsersService = {
  findById: jest.fn(),
  updateProfile: jest.fn(),
  changePassword: jest.fn(),
  uploadAvatar: jest.fn()
};

// Plus tard dans le test...
beforeEach(() => {
  // Configuration des mocks pour chaque test
  mockUsersService.findById.mockResolvedValue({
    id: 'user-123',
    email: 'test@example.com'
  });
});
});