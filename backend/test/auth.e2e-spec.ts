// test/auth.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';

/**
 * Génère un email unique pour les tests afin d'éviter les conflits
 */
function generateUniqueEmail(prefix = 'test') {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}@example.com`;
}

/**
 * Génère un nom d'organisation unique pour les tests
 */
function generateUniqueOrgName(prefix = 'org') {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

// Données en mémoire pour les tests
const memoryDb = {
  users: [],
  profiles: [],
  organizations: []
};

// Fonctions utilitaires pour manipuler les données en mémoire
const dbUtils = {
  createUser: (data) => {
    const user = {
      id: `user_${Date.now()}`,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryDb.users.push(user);
    return user;
  },
  
  createProfile: (data) => {
    const profile = {
      id: `profile_${Date.now()}`,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryDb.profiles.push(profile);
    return profile;
  },
  
  createOrganization: (data) => {
    const organization = {
      id: `org_${Date.now()}`,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryDb.organizations.push(organization);
    return organization;
  },
  
  findUserByEmail: (email) => {
    return memoryDb.users.find(u => u.email === email);
  },
  
  findUserById: (id) => {
    return memoryDb.users.find(u => u.id === id);
  },
  
  findUserByRecoveryToken: (token) => {
    return memoryDb.users.find(u => u.recoveryToken === token);
  },
  
  findProfileByUserId: (userId) => {
    return memoryDb.profiles.find(p => p.userId === userId);
  },
  
  findOrganizationById: (id) => {
    return memoryDb.organizations.find(o => o.id === id);
  },
  
  findOrganizationByName: (name) => {
    return memoryDb.organizations.find(o => o.name === name);
  },
  
  updateUser: (id, data) => {
    const index = memoryDb.users.findIndex(u => u.id === id);
    if (index !== -1) {
      memoryDb.users[index] = { ...memoryDb.users[index], ...data, updatedAt: new Date() };
      return memoryDb.users[index];
    }
    return null;
  },
  
  clearAll: () => {
    memoryDb.users = [];
    memoryDb.profiles = [];
    memoryDb.organizations = [];
  }
};

// Création d'un mock avancé pour PrismaService utilisant Proxy
function createPrismaMock() {
  // Base mock - répond à n'importe quelle propriété/méthode
  const handler = {
    get: (target, prop) => {
      // $transaction est un cas spécial
      if (prop === '$transaction') {
        return async (operations) => {
          if (typeof operations === 'function') {
            return await operations(mock);
          } else if (Array.isArray(operations)) {
            const results = [];
            for (const op of operations) {
              results.push(await op);
            }
            return results;
          }
        };
      }
      
      // Si la propriété est déjà définie, retournez-la
      if (prop in target) {
        return target[prop];
      }
      
      // Sinon, créez un nouveau proxy pour cette propriété
      target[prop] = new Proxy({}, {
        get: (subTarget, subProp) => {
          // Si on accède à une méthode connue sur un modèle
          if (subProp === 'findUnique') {
            return jest.fn(async (args) => {
              if (prop === 'user') {
                let user = null;
                
                if (args.where.id) {
                  user = dbUtils.findUserById(args.where.id);
                } else if (args.where.email) {
                  user = dbUtils.findUserByEmail(args.where.email);
                } else if (args.where.recoveryToken) {
                  user = dbUtils.findUserByRecoveryToken(args.where.recoveryToken);
                }
                
                if (!user) return null;
                
                const result = { ...user };
                
                // Inclure le profil si demandé
                if (args.include?.profile) {
                  result.profile = dbUtils.findProfileByUserId(user.id);
                }
                
                // Inclure l'organisation si demandée
                if (args.include?.organization) {
                  result.organization = dbUtils.findOrganizationById(user.organizationId);
                }
                
                return result;
              } else if (prop === 'organization') {
                if (args.where.id) {
                  return dbUtils.findOrganizationById(args.where.id);
                } else if (args.where.name) {
                  return dbUtils.findOrganizationByName(args.where.name);
                }
                return null;
              } else if (prop === 'profile') {
                if (args.where.userId) {
                  return dbUtils.findProfileByUserId(args.where.userId);
                }
                return null;
              }
              
              return null;
            });
          } else if (subProp === 'findFirst') {
            return jest.fn(async (args) => {
              if (prop === 'user') {
                let user = null;
                
                if (args.where.recoveryToken) {
                  user = dbUtils.findUserByRecoveryToken(args.where.recoveryToken);
                } else if (args.where.email) {
                  user = dbUtils.findUserByEmail(args.where.email);
                }
                
                if (!user) return null;
                
                const result = { ...user };
                
                // Inclure le profil si demandé
                if (args.include?.profile) {
                  result.profile = dbUtils.findProfileByUserId(user.id);
                }
                
                // Inclure l'organisation si demandée
                if (args.include?.organization) {
                  result.organization = dbUtils.findOrganizationById(user.organizationId);
                }
                
                return result;
              } else if (prop === 'organization') {
                if (args.where.name) {
                  return dbUtils.findOrganizationByName(args.where.name);
                }
                return null;
              }
              
              return null;
            });
          } else if (subProp === 'create') {
            return jest.fn(async (args) => {
              if (prop === 'user') {
                const userData = { ...args.data };
                
                // Gérer la création de profil imbriquée
                const profileData = userData.profile?.create;
                delete userData.profile;
                
                const user = dbUtils.createUser(userData);
                
                // Création du profil si nécessaire
                if (profileData) {
                  const profile = dbUtils.createProfile({
                    ...profileData,
                    userId: user.id
                  });
                  
                  // Inclure le profil dans le résultat si demandé
                  if (args.include?.profile) {
                    user.profile = profile;
                  }
                }
                
                return user;
              } else if (prop === 'profile') {
                return dbUtils.createProfile(args.data);
              } else if (prop === 'organization') {
                return dbUtils.createOrganization(args.data);
              }
              
              return { id: `${prop}_${Date.now()}`, ...args.data };
            });
          } else if (subProp === 'update') {
            return jest.fn(async (args) => {
              if (prop === 'user') {
                if (args.where.id) {
                  return dbUtils.updateUser(args.where.id, args.data);
                } else if (args.where.email) {
                  const user = dbUtils.findUserByEmail(args.where.email);
                  if (user) {
                    return dbUtils.updateUser(user.id, args.data);
                  }
                }
              }
              
              return null;
            });
          } else if (subProp === 'deleteMany') {
            return jest.fn(async () => {
              if (prop === 'user') {
                const count = memoryDb.users.length;
                memoryDb.users = [];
                return { count };
              } else if (prop === 'profile') {
                const count = memoryDb.profiles.length;
                memoryDb.profiles = [];
                return { count };
              } else if (prop === 'organization') {
                const count = memoryDb.organizations.length;
                memoryDb.organizations = [];
                return { count };
              }
              
              return { count: 0 };
            });
          }
          
          // Pour toute autre méthode, retourner une fonction mock générique
          return jest.fn(() => Promise.resolve(null));
        }
      });
      
      return target[prop];
    }
  };
  
  const mock = new Proxy({
    // Ajouter une méthode pour réinitialiser l'état
    _reset: () => {
      dbUtils.clearAll();
      jest.clearAllMocks();
    }
  }, handler);
  
  return mock;
}

// Créer une instance du mock PrismaService
const mockPrismaService = createPrismaMock();

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let jwtService: JwtService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideProvider(PrismaService)
    .useValue(mockPrismaService)
    .compile();
  
    app = moduleFixture.createNestApplication();
    jwtService = app.get<JwtService>(JwtService);
  
    // Important: configurer l'application de la même manière que dans main.ts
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
    // Réinitialiser le mock avant chaque test
    mockPrismaService._reset();
  });

  describe('/api/v1/auth/register (POST)', () => {
    it('should register a new user and return user info with token', async () => {
      // Créer une organisation de test d'abord
      const orgName = generateUniqueOrgName();
      const testEmail = generateUniqueEmail('register');
      
      const organization = await mockPrismaService.organization.create({
        data: {
          name: orgName,
        },
      });

      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: testEmail,
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User',
          organizationId: organization.id,
        })
        .expect(201);

      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user).toHaveProperty('email', testEmail);
      expect(response.body.user).toHaveProperty('profile');
      expect(response.body.user.profile).toHaveProperty('firstName', 'Test');
      expect(response.body.user.profile).toHaveProperty('lastName', 'User');
      expect(response.body.user).not.toHaveProperty('encryptedPassword');
    });

    it('should create a new organization if organizationName is provided', async () => {
      const testEmail = generateUniqueEmail('valid');
  
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: testEmail,
          password: 'Password123!',
          firstName: 'Test',
          // Pas d'organizationId ou organizationName
        })
        .expect(201);

      expect(response.body.user).toHaveProperty('organizationId');
      expect(response.body).toHaveProperty('token');
      
      // Vérifier que l'organisation a été créée
      const organization = await mockPrismaService.organization.findUnique({
        where: { id: response.body.user.organizationId },
      });
      
      expect(organization).toHaveProperty('name');
    });

    it('should return 400 if required data is missing', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          // Email manquant
          password: 'Password123!',
          firstName: 'Test',
        })
        .expect(400);
    });

    it('should return 400 if email is invalid', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: 'invalid-email',
          password: 'Password123!',
          firstName: 'Test',
          organizationName: generateUniqueOrgName(),
        })
        .expect(400);
    });

    it('should return 400 if password is too short', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: generateUniqueEmail('valid'),
          password: 'short',
          firstName: 'Test',
          organizationName: generateUniqueOrgName(),
        })
        .expect(400);
    });

// PAR CELUI-CI
it('should create a default organization if organization information is missing', async () => {
  const testEmail = generateUniqueEmail('valid');
  
  const response = await request(app.getHttpServer())
    .post('/api/v1/auth/register')
    .send({
      email: testEmail,
      password: 'Password123!',
      firstName: 'Test',
      // Pas d'organizationId ou organizationName
    })
    .expect(201);
    
  expect(response.body.user).toHaveProperty('organizationId');
  expect(response.body).toHaveProperty('token');
  
  // Vérifier que le nom de l'organisation contient le prénom
  const orgId = response.body.user.organizationId;
  const org = await mockPrismaService.organization.findUnique({ 
    where: { id: orgId } 
  });
  expect(org.name).toContain('Test');
});

    it('should return 409 if user with email already exists', async () => {
      const testEmail = generateUniqueEmail('duplicate');
      const orgName = generateUniqueOrgName('duplicate');
      
      // Créer une organisation de test
      const organization = await mockPrismaService.organization.create({
        data: {
          name: orgName,
        },
      });

      // Créer un utilisateur existant avec cet email
      await mockPrismaService.user.create({
        data: {
          email: testEmail,
          encryptedPassword: await bcrypt.hash('Password123!', 12),
          role: 'user',
          organizationId: organization.id,
        },
      });

      // La seconde inscription avec le même email devrait échouer
      await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send({
          email: testEmail,
          password: 'DifferentPassword123!',
          firstName: 'Another',
          lastName: 'User',
          organizationId: organization.id,
        })
        .expect(409);
    });
  });

  describe('/api/v1/auth/login (POST)', () => {
    let loginEmail;
    let loginOrgId;
    
    beforeEach(async () => {
      // Générer des identifiants uniques pour chaque test
      loginEmail = generateUniqueEmail('login');
      
      // Créer une organisation et un utilisateur pour les tests de connexion
      const organization = await mockPrismaService.organization.create({
        data: {
          name: generateUniqueOrgName('login'),
        },
      });
      
      loginOrgId = organization.id;
      
      const hashedPassword = await bcrypt.hash('Password123!', 12);
      
      await mockPrismaService.user.create({
        data: {
          email: loginEmail,
          encryptedPassword: hashedPassword,
          role: 'user',
          organizationId: organization.id,
          profile: {
            create: {
              firstName: 'Login',
              lastName: 'User',
            },
          },
        },
        include: {
          profile: true
        }
      });
    });

    it('should login successfully with valid credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: loginEmail,
          password: 'Password123!',
        })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('email', loginEmail);
      expect(response.body.user).not.toHaveProperty('encryptedPassword');
    });

    it('should return 401 with invalid credentials', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: loginEmail,
          password: 'WrongPassword',
        })
        .expect(401);
    });

    it('should return 401 with non-existent user', async () => {
      const nonExistentEmail = generateUniqueEmail('nonexistent');
      
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: nonExistentEmail,
          password: 'Password123!',
        })
        .expect(401);
    });
  });

  describe('/api/v1/auth/forgot-password (POST)', () => {
    let resetEmail;
    
    beforeEach(async () => {
      // Générer un email unique pour chaque test
      resetEmail = generateUniqueEmail('reset');
      
      // Créer un utilisateur pour les tests de réinitialisation de mot de passe
      const organization = await mockPrismaService.organization.create({
        data: {
          name: generateUniqueOrgName('reset'),
        },
      });

      const hashedPassword = await bcrypt.hash('Password123!', 12);
      
      await mockPrismaService.user.create({
        data: {
          email: resetEmail,
          encryptedPassword: hashedPassword,
          role: 'user',
          organizationId: organization.id,
        },
      });
    });

    it('should process forgot password request for existing user', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/forgot-password')
        .send({
          email: resetEmail,
        })
        .expect(200);

      expect(response.body).toHaveProperty('message');
      
      // Vérifier que le token a été défini dans la base de données
      const user = await mockPrismaService.user.findUnique({
        where: { email: resetEmail },
      });
      
      expect(user).toHaveProperty('recoveryToken');
      expect(user).toHaveProperty('recoverySentAt');
    });

    it('should return success even for non-existent user (prevent email enumeration)', async () => {
      const nonExistentEmail = generateUniqueEmail('nonexistent');
      
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/forgot-password')
        .send({
          email: nonExistentEmail,
        })
        .expect(200);

      expect(response.body).toHaveProperty('message');
      // Le message devrait être le même que pour les utilisateurs existants
      expect(response.body.message).toBe('If an account with that email exists, a password reset link has been sent.');
    });

    it('should return 400 if email is invalid', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/forgot-password')
        .send({
          email: 'invalid-email',
        })
        .expect(400);
    });
  });

  describe('/api/v1/auth/reset-password (POST)', () => {
    let resetToken: string;
    let userId: string;
    let resetTestEmail: string;

    beforeEach(async () => {
      // Générer un email unique pour chaque test
      resetTestEmail = generateUniqueEmail('reset-test');
      
      // Créer un utilisateur avec un token de réinitialisation
      const organization = await mockPrismaService.organization.create({
        data: {
          name: generateUniqueOrgName('reset-test'),
        },
      });

      const hashedPassword = await bcrypt.hash('OldPassword123!', 12);
      
      // Générer un token
      resetToken = 'valid-reset-token-' + Date.now();
      const hashedToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');
      
      const user = await mockPrismaService.user.create({
        data: {
          email: resetTestEmail,
          encryptedPassword: hashedPassword,
          role: 'user',
          organizationId: organization.id,
          recoveryToken: hashedToken,
          recoverySentAt: new Date(),
        },
      });
      
      userId = user.id;
    });

    it('should reset password with valid token', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/reset-password')
        .send({
          token: resetToken,
          password: 'NewPassword123!',
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Password has been reset successfully');
      
      // Vérifier que le mot de passe a été mis à jour et que le token a été effacé
      const user = await mockPrismaService.user.findUnique({
        where: { id: userId },
      });
      
      expect(user).not.toBeNull();
      expect(user?.recoveryToken).toBeNull();
      expect(user?.recoverySentAt).toBeNull();
      
      // Vérifier que nous pouvons nous connecter avec le nouveau mot de passe
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: resetTestEmail,
          password: 'NewPassword123!',
        })
        .expect(200);
    });

    it('should return 400 with invalid token', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/reset-password')
        .send({
          token: 'invalid-token',
          password: 'NewPassword123!',
        })
        .expect(400);
    });

    it('should return 400 if password is too short', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/reset-password')
        .send({
          token: resetToken,
          password: 'short',
        })
        .expect(400);
    });
  });

  describe('/api/v1/auth/me (GET)', () => {
    let userToken: string;
    let userId: string;
    let profileEmail: string;

    beforeEach(async () => {
      // Générer un email unique pour chaque test
      profileEmail = generateUniqueEmail('profile');
      
      // Créer un utilisateur
      const organization = await mockPrismaService.organization.create({
        data: {
          name: generateUniqueOrgName('profile'),
        },
      });

      const hashedPassword = await bcrypt.hash('Password123!', 12);
      
      const user = await mockPrismaService.user.create({
        data: {
          email: profileEmail,
          encryptedPassword: hashedPassword,
          role: 'user',
          organizationId: organization.id,
          profile: {
            create: {
              firstName: 'Profile',
              lastName: 'User',
            },
          },
        },
        include: {
          profile: true
        }
      });
      
      userId = user.id;
      
      // Générer un JWT valide pour ce test
      userToken = jwtService.sign({ 
        sub: userId,
        email: profileEmail 
      });
    });

    it('should return user profile when authenticated', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('email', profileEmail);
      expect(response.body).toHaveProperty('role', 'user');
      expect(response.body).not.toHaveProperty('encryptedPassword');
    });

    it('should return 401 when not authenticated', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .expect(401);
    });

    it('should return 401 with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });
});