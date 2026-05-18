import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../src/database/prisma.service';
import * as bcrypt from 'bcrypt';

// Variable pour pouvoir accéder au mock en dehors de la fonction
const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn()
  },
  profile: {
    findUnique: jest.fn(),
    update: jest.fn()
  },
  $transaction: jest.fn(),
  $connect: jest.fn(),
  $disconnect: jest.fn()
};

describe('UsersController - Simple Tests (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let token: string;
  let hashedPassword: string;

  beforeAll(async () => {
    // Créer un vrai hash bcrypt pour le test
    hashedPassword = await bcrypt.hash('Password123', 12);

    // Configuration des mocks
    mockPrismaService.user.findUnique.mockImplementation(({ where }) => {
      return Promise.resolve({
        id: 'test-user-id',
        email: 'test@example.com',
        role: 'user',
        organizationId: 'org-123',
        encryptedPassword: hashedPassword, // Utiliser un vrai hash
        profile: { 
          id: 'profile-123',
          firstName: 'Test', 
          lastName: 'User',
          userId: 'test-user-id' 
        }
      });
    });

    mockPrismaService.user.update.mockResolvedValue({
      id: 'test-user-id',
      email: 'test@example.com'
    });

    mockPrismaService.profile.update.mockImplementation(({ data }) => {
      return Promise.resolve({
        id: 'profile-123',
        ...data,
        userId: 'test-user-id'
      });
    });

    mockPrismaService.$transaction.mockImplementation(operations => {
      if (typeof operations === 'function') {
        return operations(mockPrismaService);
      }
      return Promise.all(operations);
    });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideProvider(PrismaService)
    .useValue(mockPrismaService)
    .compile();

    app = moduleFixture.createNestApplication();
    
    // Configuration de base
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      transform: true,
    }));
    
    await app.init();

    // Obtenir JwtService
    jwtService = app.get<JwtService>(JwtService);
    
    // Générer un token valide
    token = jwtService.sign({ 
      sub: 'test-user-id', 
      email: 'test@example.com',
      role: 'user'
    });
  });

  afterAll(async () => {
    await app.close();
  });

  // TEST 1: Authentification requise
  it('GET /users/me - requires authentication', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .expect(401);
  });

  // TEST 2: Accès au profil
  it('GET /users/me - should return user data', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
      .expect((res) => {
        console.log('GET /users/me response:', res.body);
      });
    
    expect(response.body).toHaveProperty('email');
    expect(response.body).toHaveProperty('profile');
  });

  // TEST 3: Validation d'entrée
  it('PUT /users/profile - validates input', async () => {
    await request(app.getHttpServer())
      .put('/api/v1/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'A'.repeat(101), // trop long
        invalidField: 'test' // champ non autorisé
      })
      .expect(400);
  });

  // TEST 4: Mise à jour de profil
  it('PUT /users/profile - updates profile', async () => {
    const response = await request(app.getHttpServer())
      .put('/api/v1/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'TestFirstName',
        lastName: 'TestLastName'
      })
      .expect(200)
      .expect((res) => {
        console.log('PUT /users/profile response:', res.body);
      });
    
    expect(response.body).toHaveProperty('firstName', 'TestFirstName');
    expect(response.body).toHaveProperty('lastName', 'TestLastName');
  });

  // TEST 5: Changement de mot de passe
  it('POST /users/change-password - changes password', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/users/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'Password123', // Doit correspondre au hash créé plus haut
        newPassword: 'NewPassword456!'
      })
      .expect(response => {
        console.log('Change password status:', response.status);
        console.log('Change password body:', response.body);
      });
      
    // Vérifier que le service update a été appelé
    expect(mockPrismaService.user.update).toHaveBeenCalled();
  });
});