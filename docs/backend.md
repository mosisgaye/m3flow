# M3Flow Backend - Documentation Technique Complète

> **Version**: 0.0.1
> **Framework**: NestJS 11
> **Base de données**: Prisma 6 + SQLite (dev) / PostgreSQL (prod)
> **Dernière mise à jour**: 2026-01-24

---

## Table des Matières

1. [Vue d'Ensemble](#1-vue-densemble)
2. [Architecture et Structure](#2-architecture-et-structure)
3. [Configuration et Environnement](#3-configuration-et-environnement)
4. [Base de Données (Prisma Schema)](#4-base-de-données-prisma-schema)
5. [Module d'Authentification](#5-module-dauthentification)
6. [Module Conversations](#6-module-conversations)
7. [Module RAG (Retrieval-Augmented Generation)](#7-module-rag)
8. [Module Workflows](#8-module-workflows)
9. [Module VoIP (Vonage/Twilio)](#9-module-voip)
10. [Services Transversaux](#10-services-transversaux)
11. [Sécurité](#11-sécurité)
12. [WebSocket et Temps Réel](#12-websocket-et-temps-réel)
13. [API Endpoints](#13-api-endpoints)
14. [Tests](#14-tests)
15. [Déploiement](#15-déploiement)
16. [Annexes](#16-annexes)

---

## 1. Vue d'Ensemble

### 1.1 Description du Projet

M3Flow Backend est une API REST/WebSocket construite avec NestJS pour alimenter une plateforme de centre de contact conversationnel multi-canal. L'application gère :

- **Conversations textuelles et vocales** en temps réel
- **Agents IA, humains et hybrides** pour répondre aux clients
- **Knowledge bases** avec RAG pour enrichir les réponses
- **Workflows automatisés** avec triggers et actions
- **Intégrations VoIP** (Vonage, Twilio, FreeSwitch)
- **Multi-tenancy** via organisations

### 1.2 Stack Technique

| Composant | Technologie | Version |
|-----------|-------------|---------|
| Framework | NestJS | ^11.0.0 |
| ORM | Prisma | ^6.5.0 |
| Base de données | SQLite (dev) / PostgreSQL (prod) | - |
| Cache | Redis | ^4.7.0 |
| WebSocket | Socket.io | ^4.8.1 |
| Auth | Passport + JWT | ^0.7.0 / ^11.0.0 |
| VoIP | Vonage SDK / Twilio | ^3.21.0 / ^5.5.2 |
| IA | OpenAI | ^5.5.1 |
| TTS | ElevenLabs API | - |
| Validation | class-validator | ^0.14.1 |
| Documentation | Swagger | ^11.1.0 |

### 1.3 Ports par Défaut

| Service | Port | Description |
|---------|------|-------------|
| API Backend | 3001 | Serveur NestJS principal |
| Swagger Docs | 3001/api/docs | Documentation API interactive |
| WebSocket | 3001 | Namespace `/conversations` |
| PostgreSQL | 5432 | Base de données (Docker) |
| Redis | 6379 | Cache et sessions |
| Adminer | 8080 | Interface administration DB |
| MailHog | 8025 | Serveur email de test |

---

## 2. Architecture et Structure

### 2.1 Structure des Dossiers

```
backend/
├── src/
│   ├── auth/                      # Module d'authentification
│   │   ├── auth.controller.ts     # Endpoints /auth/*
│   │   ├── auth.service.ts        # Logique métier auth
│   │   ├── auth.module.ts         # Configuration module
│   │   ├── dto/                   # Data Transfer Objects
│   │   │   ├── login.dto.ts
│   │   │   ├── register.dto.ts
│   │   │   ├── forgot-password.dto.ts
│   │   │   └── reset-password.dto.ts
│   │   ├── guards/                # Guards d'autorisation
│   │   │   ├── jwt-auth.guard.ts
│   │   │   ├── local-auth.guard.ts
│   │   │   ├── refresh-token.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── strategies/            # Stratégies Passport
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── local.strategy.ts
│   │   │   └── refresh.strategy.ts
│   │   └── jwt.constants.ts       # Configuration JWT
│   │
│   ├── conversations/             # Module conversations avancé
│   │   ├── conversations.controller.ts
│   │   ├── conversations.service.ts
│   │   ├── conversations.module.ts
│   │   ├── messages.controller.ts
│   │   ├── messages.service.ts
│   │   ├── agents.controller.ts
│   │   ├── agents.service.ts
│   │   ├── workspaces.controller.ts
│   │   ├── workspaces.service.ts
│   │   ├── voice-calls.controller.ts
│   │   ├── voice-calls.service.ts
│   │   ├── outbound-calls.service.ts
│   │   ├── knowledge.service.ts
│   │   ├── context.service.ts     # Contexte cross-canal
│   │   ├── context-cleanup.service.ts
│   │   ├── gateways/
│   │   │   └── conversations.gateway.ts  # WebSocket Gateway
│   │   ├── dto/
│   │   │   ├── create-conversation.dto.ts
│   │   │   ├── create-message.dto.ts
│   │   │   ├── create-agent.dto.ts
│   │   │   └── ...
│   │   ├── interfaces/
│   │   │   └── websocket-events.interface.ts
│   │   └── models/
│   │       └── conversation.model.ts
│   │
│   ├── documents/                 # Module gestion documentaire
│   │   ├── documents.controller.ts
│   │   ├── documents.service.ts
│   │   ├── documents.module.ts
│   │   └── dto/
│   │       ├── create-document.dto.ts
│   │       ├── update-document.dto.ts
│   │       ├── share-document.dto.ts
│   │       └── create-folder.dto.ts
│   │
│   ├── rag/                       # Module RAG (AI)
│   │   ├── rag.controller.ts
│   │   ├── rag.service.ts
│   │   ├── rag.module.ts
│   │   ├── embeddings.service.ts
│   │   ├── vectordb.service.ts
│   │   ├── document-processor.service.ts
│   │   ├── knowledge-base.service.ts
│   │   └── dto/
│   │       ├── query.dto.ts
│   │       └── create-knowledge-base.dto.ts
│   │
│   ├── workflows/                 # Module automatisation
│   │   ├── workflows.controller.ts
│   │   ├── workflows.service.ts
│   │   ├── workflow-execution.service.ts
│   │   ├── workflows.module.ts
│   │   └── dto/
│   │       ├── create-workflow.dto.ts
│   │       ├── update-workflow.dto.ts
│   │       └── execute-workflow.dto.ts
│   │
│   ├── vonage/                    # Module VoIP Vonage
│   │   ├── vonage.service.ts
│   │   ├── vonage-webhooks.controller.ts
│   │   ├── vonage.module.ts
│   │   ├── dto/
│   │   │   ├── create-call.dto.ts
│   │   │   ├── vonage-answer-webhook.dto.ts
│   │   │   └── vonage-event-webhook.dto.ts
│   │   └── interfaces/
│   │       └── vonage-call.interface.ts
│   │
│   ├── freeswitch/                # Module FreeSwitch PBX
│   │   ├── freeswitch.module.ts
│   │   └── dto/
│   │
│   ├── organizations/             # Module multi-tenant
│   │   ├── organizations.controller.ts
│   │   ├── organizations.service.ts
│   │   ├── organizations.module.ts
│   │   └── dto/
│   │       ├── create-organization.dto.ts
│   │       ├── update-organization.dto.ts
│   │       └── invite-member.dto.ts
│   │
│   ├── users/                     # Module utilisateurs
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── users.module.ts
│   │   └── dto/
│   │       ├── update-profile.dto.ts
│   │       └── change-password.dto.ts
│   │
│   ├── database/                  # Couche base de données
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   │
│   ├── redis/                     # Module cache Redis
│   │   ├── redis.module.ts
│   │   └── redis.service.ts
│   │
│   ├── common/                    # Utilitaires partagés
│   │   ├── decorators/
│   │   │   ├── roles.decorators.ts
│   │   │   └── public.decorator.ts
│   │   ├── guards/
│   │   │   ├── ws-jwt.guard.ts
│   │   │   └── csrf.guard.ts
│   │   └── middleware/
│   │       └── rate-limiter.middleware.ts
│   │
│   ├── config/
│   │   └── database.config.ts
│   │
│   ├── upload/
│   │   └── upload.module.ts
│   │
│   ├── app.module.ts              # Module racine
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts                    # Point d'entrée
│
├── prisma/
│   ├── schema.prisma              # Schéma base de données
│   ├── migrations/                # Migrations DB
│   └── schema-test.prisma         # Schéma pour tests
│
├── test/                          # Tests
│   ├── app.e2e-spec.ts
│   ├── auth.e2e-spec.ts
│   ├── users.e2e-spec.ts
│   ├── mocks/
│   │   ├── auth.mock.ts
│   │   ├── prisma.mock.ts
│   │   └── users.mock.ts
│   ├── jest-e2e.json
│   └── setup-test.ts
│
├── uploads/                       # Fichiers uploadés
├── docker-compose.yml             # Configuration Docker
├── docker-compose.dev.yml         # Docker dev override
├── Dockerfile                     # Image Docker
├── package.json
├── tsconfig.json
├── .env.example
├── .env.development
├── .env.production
├── .env.staging
└── .env.test
```

### 2.2 Flux d'Exécution (main.ts)

Le fichier `main.ts` bootstrap l'application avec la configuration suivante :

```typescript
// 1. Création de l'application NestJS
const app = await NestFactory.create(AppModule);

// 2. Configuration WebSocket avec adapter personnalisé
app.useWebSocketAdapter(new CustomIoAdapter(app));

// 3. Prefix global pour toutes les routes API
app.setGlobalPrefix('api/v1');

// 4. Validation globale des DTOs
app.useGlobalPipes(new ValidationPipe({
  whitelist: true,           // Supprime les propriétés non définies
  forbidNonWhitelisted: true, // Erreur si propriétés inconnues
  transform: true,           // Transforme les types automatiquement
}));

// 5. Middlewares de sécurité
app.use(helmet({...}));      // Headers de sécurité
app.use(compression());       // Compression gzip

// 6. CORS manuel
app.use((req, res, next) => {
  // Configuration CORS pour localhost:5173, 3000, 8080
});

// 7. Rate limiting
app.use(rateLimiterMiddleware);

// 8. Documentation Swagger (sauf production)
SwaggerModule.setup('api/docs', app, document);

// 9. Démarrage sur le port 3001
await app.listen(port);
```

### 2.3 Configuration des Modules (app.module.ts)

```typescript
@Module({
  imports: [
    // Configuration globale des variables d'environnement
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),

    // Rate limiting (ThrottlerModule)
    ThrottlerModule.forRoot({
      throttlers: [{
        ttl: 60,
        limit: process.env.NODE_ENV === 'production' ? 100 : 1000,
      }],
    }),

    // Modules infrastructure
    RedisModule,
    PrismaModule,
    ScheduleModule.forRoot(),

    // Modules fonctionnels
    AuthModule,
    UsersModule,
    OrganizationsModule,
    DocumentsModule,
    WorkflowsModule,
    VonageModule,
    ConversationsModule,
    FreeSwitchModule,

    // Fichiers statiques (uploads)
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),
  ],
  providers: [
    // Guards globaux appliqués à toutes les routes
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
```

---

## 3. Configuration et Environnement

### 3.1 Variables d'Environnement

Le projet utilise différents fichiers `.env` selon l'environnement :

| Fichier | Usage |
|---------|-------|
| `.env.development` | Développement local |
| `.env.test` | Tests automatisés |
| `.env.staging` | Environnement de staging |
| `.env.production` | Production |
| `.env.docker` | Conteneurs Docker |

### 3.2 Variables Principales

```bash
# ═══════════════════════════════════════════════════════════════
# APPLICATION
# ═══════════════════════════════════════════════════════════════
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5173,http://localhost:3000,http://localhost:8080
API_URL=http://localhost:3001

# ═══════════════════════════════════════════════════════════════
# BASE DE DONNÉES
# ═══════════════════════════════════════════════════════════════
# SQLite pour développement
DATABASE_URL="file:./dev.db"

# PostgreSQL pour production
# DATABASE_URL="postgresql://user:password@localhost:5432/m3flow"
# DIRECT_URL="postgresql://user:password@localhost:5432/m3flow"

# ═══════════════════════════════════════════════════════════════
# REDIS (Cache et Sessions)
# ═══════════════════════════════════════════════════════════════
REDIS_ENABLED=true
REDIS_URL="redis://localhost:6379"
USE_REDIS=false  # Pour rate limiting distribué

# ═══════════════════════════════════════════════════════════════
# AUTHENTIFICATION JWT
# ═══════════════════════════════════════════════════════════════
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_EXPIRES_IN=15m          # Token d'accès : 15 minutes
JWT_REFRESH_EXPIRES_IN=7d   # Refresh token : 7 jours

# ═══════════════════════════════════════════════════════════════
# SÉCURITÉ
# ═══════════════════════════════════════════════════════════════
CSRF_SECRET=your-csrf-secret-change-in-production
SESSION_SECRET=your-session-secret-change-in-production
THROTTLE_TTL=60
THROTTLE_LIMIT=100

# ═══════════════════════════════════════════════════════════════
# VONAGE (VoIP)
# ═══════════════════════════════════════════════════════════════
VONAGE_API_KEY=your-vonage-api-key
VONAGE_API_SECRET=your-vonage-api-secret
VONAGE_APPLICATION_ID=your-vonage-application-id
VONAGE_PHONE_NUMBER=+1234567890
VONAGE_PRIVATE_KEY_PATH=./private.key

# ═══════════════════════════════════════════════════════════════
# TWILIO (VoIP alternatif)
# ═══════════════════════════════════════════════════════════════
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# ═══════════════════════════════════════════════════════════════
# OPENAI (IA)
# ═══════════════════════════════════════════════════════════════
OPENAI_API_KEY=your-openai-api-key

# ═══════════════════════════════════════════════════════════════
# ELEVENLABS (Text-to-Speech)
# ═══════════════════════════════════════════════════════════════
ELEVENLABS_API_KEY=your-elevenlabs-api-key

# ═══════════════════════════════════════════════════════════════
# PINECONE (Vector Database)
# ═══════════════════════════════════════════════════════════════
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_ENVIRONMENT=your-pinecone-environment

# ═══════════════════════════════════════════════════════════════
# EMAIL (SMTP)
# ═══════════════════════════════════════════════════════════════
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=
SMTP_PASS=
SMTP_FROM=noreply@m3flow.local

# ═══════════════════════════════════════════════════════════════
# FICHIERS
# ═══════════════════════════════════════════════════════════════
UPLOAD_DEST=./uploads
MAX_FILE_SIZE=10485760  # 10 MB
```

### 3.3 Scripts NPM

```bash
# ═══════════════════════════════════════════════════════════════
# BUILD & DÉVELOPPEMENT
# ═══════════════════════════════════════════════════════════════
npm run build              # Compilation TypeScript → dist/
npm run start:dev          # Développement avec hot reload
npm run start:debug        # Debug mode avec --inspect
npm run start:demo         # Mode démonstration

# ═══════════════════════════════════════════════════════════════
# BASE DE DONNÉES (Prisma)
# ═══════════════════════════════════════════════════════════════
npm run migrate:dev        # Créer et appliquer migrations
npm run migrate:dev:create # Créer migration sans appliquer
npm run db:push:dev        # Push schema sans migration
npm run db:reset:dev       # Reset complet de la DB
npm run db:seed:dev        # Exécuter seeds
npm run prisma:studio:dev  # Interface visuelle Prisma
npm run prisma:generate    # Générer client Prisma

# ═══════════════════════════════════════════════════════════════
# TESTS
# ═══════════════════════════════════════════════════════════════
npm run test               # Tests unitaires
npm run test:watch         # Tests en mode watch
npm run test:cov           # Tests avec couverture
npm run test:e2e           # Tests end-to-end
npm run test:ci            # Tests pour CI/CD

# ═══════════════════════════════════════════════════════════════
# PRODUCTION
# ═══════════════════════════════════════════════════════════════
npm run start:prod         # Démarrer en production
npm run migrate:prod       # Appliquer migrations prod

# ═══════════════════════════════════════════════════════════════
# DOCKER
# ═══════════════════════════════════════════════════════════════
npm run docker:build       # Build images Docker
npm run docker:up          # Démarrer conteneurs
npm run docker:down        # Arrêter conteneurs
npm run docker:logs        # Voir logs API
npm run docker:dev         # Mode développement Docker
npm run docker:db:backup   # Backup PostgreSQL
npm run docker:db:restore  # Restore PostgreSQL
```

---

## 4. Base de Données (Prisma Schema)

### 4.1 Vue d'Ensemble du Schéma

Le schéma Prisma contient **48+ modèles** organisés en domaines fonctionnels :

| Domaine | Modèles | Description |
|---------|---------|-------------|
| Auth & Users | 7 | User, Session, Identity, MfaFactor, Profile, RefreshToken |
| Organizations | 3 | Organization, Invitation, OrganizationConfig |
| Documents | 8 | Document, DocumentVersion, DocumentChunk, Folder, DocumentShare, Annotation, Comment, Embedding |
| Conversations | 13 | Workspace, WorkspaceMember, ChatAgent, ChatConversation, ConversationMessage, MessageAttachment, VoiceCall, VoiceCallParticipant, CallCampaign, CallTask, AgentProfile |
| Knowledge | 5 | ChatKnowledgeSource, ChatKnowledgeDocument, ChatDocumentChunk, AgentKnowledgeSource |
| Workflows | 5 | Workflow, WorkflowStep, WorkflowTrigger, WorkflowRun, WorkflowRunStep |
| Telephony | 3 | ChatPhoneNumber, SIPTrunk, ChatWebhook, ChatSecret |
| Analytics | 5 | Dataset, Visualization, Dashboard, ScheduledReport |
| System | 7 | SystemConfig, Log, Alert, HealthCheck, Notification, Event, Ticket |

### 4.2 Modèles Principaux

#### 4.2.1 User (Utilisateur)

```prisma
model User {
  id                       String               @id @default(uuid())
  email                    String?              @unique
  encryptedPassword        String?
  phone                    String?              @unique
  role                     String?              // 'admin', 'supervisor', 'agent', 'user'
  organizationId           String?

  // Sécurité
  failedLoginAttempts      Int                  @default(0)
  lockedUntil              DateTime?
  bannedUntil              DateTime?
  emailConfirmedAt         DateTime?

  // Tokens
  confirmationToken        String?
  recoveryToken            String?
  reauthenticationToken    String?

  // Timestamps
  lastSignInAt             DateTime?
  createdAt                DateTime             @default(now())
  updatedAt                DateTime             @updatedAt

  // Relations
  profile                  Profile?
  sessions                 Session[]
  refreshTokens            RefreshToken[]
  organization             Organization?        @relation(...)
  ownedWorkspaces          Workspace[]          @relation("WorkspaceOwner")
  workspaceMemberships     WorkspaceMember[]
  agentProfile             AgentProfile?
  // ... 30+ autres relations
}
```

#### 4.2.2 ChatConversation

```prisma
model ChatConversation {
  id            String                  @id @default(uuid())
  workspaceId   String
  title         String?
  agentId       String?
  status        ChatConversationStatus  @default(ACTIVE)  // ACTIVE, PAUSED, ENDED, TRANSFERRED
  externalId    String?                 @unique
  startedAt     DateTime                @default(now())
  endedAt       DateTime?
  metadata      Json?
  tags          String                  // JSON array pour SQLite

  // Relations
  workspace     Workspace               @relation(...)
  agent         ChatAgent?              @relation(...)
  messages      ConversationMessage[]
  voiceCalls    VoiceCall[]
}
```

#### 4.2.3 ChatAgent

```prisma
model ChatAgent {
  id              String          @id @default(uuid())
  workspaceId     String
  name            String
  description     String?
  avatarUrl       String?
  agentType       ChatAgentType   // AI, HUMAN, HYBRID, CALLER
  isActive        Boolean         @default(true)
  agentProfileId  String?
  modelConfig     Json?           // Configuration IA (model, temperature, prompts)
  voiceConfig     Json?           // Configuration vocale (SIP, earlyMedia, dtmfType)
  persona         String?         // Description de la personnalité
  visibility      AgentVisibility @default(WORKSPACE)  // PUBLIC, WORKSPACE, PRIVATE
  metadata        Json?

  // Relations
  workspace       Workspace       @relation(...)
  agentProfile    AgentProfile?   @relation(...)
  conversations   ChatConversation[]
  knowledgeSources AgentKnowledgeSource[]
  voiceCalls      VoiceCall[]
}
```

#### 4.2.4 VoiceCall

```prisma
model VoiceCall {
  id              String        @id @default(uuid())
  conversationId  String?
  agentId         String?
  externalCallId  String?       @unique  // ID Twilio/Vonage
  status          CallStatus    @default(INITIATED)
  direction       CallDirection // INBOUND, OUTBOUND
  startedAt       DateTime      @default(now())
  endedAt         DateTime?
  durationSeconds Int?
  recordingUrl    String?
  transcriptUrl   String?
  metadata        Json?

  // Champs SIP
  sipCallId       String?
  sipInvite       String?
  codecUsed       String?
  jitter          Int?
  packetLoss      Float?

  // Relations
  conversation    ChatConversation?     @relation(...)
  agent           ChatAgent?            @relation(...)
  participants    VoiceCallParticipant[]
}
```

#### 4.2.5 Workflow

```prisma
model Workflow {
  id             String          @id @default(uuid())
  organizationId String
  createdBy      String
  name           String
  description    String?
  isActive       Boolean         @default(true)
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt

  // Relations
  organization   Organization    @relation(...)
  creator        User            @relation("WorkflowCreator", ...)
  steps          WorkflowStep[]
  triggers       WorkflowTrigger[]
  runs           WorkflowRun[]
}

model WorkflowStep {
  id              String          @id @default(uuid())
  workflowId      String
  stepOrder       Int
  name            String
  actionType      String          // 'send_email', 'update_document', 'api_call', etc.
  actionConfig    Json
  conditionType   String?         // 'always', 'if_condition', 'switch'
  conditionConfig Json?
}

model WorkflowTrigger {
  id               String        @id @default(uuid())
  workflowId       String
  triggerType      String        // 'schedule', 'event', 'document', 'conversation', 'webhook'
  triggerConfig    Json
  isActive         Boolean       @default(true)
  documentId       String?
  eventId          String?
  conversationId   String?
}
```

### 4.3 Enums Principaux

```prisma
enum ChatAgentType {
  AI
  HUMAN
  HYBRID
  CALLER
}

enum ChatConversationStatus {
  ACTIVE
  PAUSED
  ENDED
  TRANSFERRED
}

enum CallStatus {
  INITIATED
  RINGING
  IN_PROGRESS
  COMPLETED
  FAILED
  MISSED
  CANCELLED
}

enum CallDirection {
  INBOUND
  OUTBOUND
}

enum ChatSenderType {
  USER
  AGENT
  SYSTEM
}

enum ChatContentType {
  TEXT
  HTML
  MARKDOWN
  JSON
  VOICE
}

enum AgentStatus {
  ONLINE
  BUSY
  AWAY
  OFFLINE
}

enum WorkspaceMemberRole {
  ADMIN
  MEMBER
  GUEST
}

enum PhoneProvider {
  TWILIO
  VONAGE
  MESSAGEBIRD
  SIP_TRUNK
  CUSTOM
}

enum ChatSourceType {
  FILE
  WEBSITE
  DATABASE
  API
  NOTION
  GOOGLE_DRIVE
  SHAREPOINT
  GITHUB
  GITBOOK
  SLACK
  CUSTOM
}
```

---

## 5. Module d'Authentification

### 5.1 Architecture Auth

```
auth/
├── auth.controller.ts     # Routes /auth/*
├── auth.service.ts        # Logique métier
├── auth.module.ts         # Configuration
├── jwt.constants.ts       # Configuration JWT
├── dto/
│   ├── login.dto.ts
│   ├── register.dto.ts
│   ├── forgot-password.dto.ts
│   └── reset-password.dto.ts
├── guards/
│   ├── jwt-auth.guard.ts      # Vérification JWT (global)
│   ├── local-auth.guard.ts    # Login email/password
│   ├── refresh-token.guard.ts # Refresh tokens
│   └── roles.guard.ts         # Contrôle des rôles
└── strategies/
    ├── jwt.strategy.ts        # Extraction JWT du header
    ├── local.strategy.ts      # Validation login
    └── refresh.strategy.ts    # Validation refresh token
```

### 5.2 Endpoints Auth

| Méthode | Endpoint | Guard | Description |
|---------|----------|-------|-------------|
| POST | `/auth/register` | Public | Créer un compte |
| POST | `/auth/login` | LocalAuthGuard | Connexion |
| POST | `/auth/logout` | JwtAuthGuard | Déconnexion |
| POST | `/auth/refresh` | RefreshTokenGuard | Rafraîchir tokens |
| GET | `/auth/me` | JwtAuthGuard | Profil utilisateur |
| POST | `/auth/forgot-password` | Public | Demande reset password |
| POST | `/auth/reset-password` | Public | Réinitialisation password |
| GET | `/auth/csrf-token` | Public | Obtenir token CSRF |

### 5.3 Flux d'Authentification

#### 5.3.1 Inscription (Register)

```typescript
// POST /api/v1/auth/register
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "organizationName": "My Company"  // Optionnel
}

// Réponse
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "user",
    "organizationId": "uuid",
    "profile": {
      "firstName": "John",
      "lastName": "Doe"
    }
  },
  "accessToken": "eyJhbGciOiJI...",
  "refreshToken": "eyJhbGciOiJI...",
  "csrfToken": "generated-csrf-token"
}
```

#### 5.3.2 Connexion (Login)

```typescript
// POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

// Processus interne:
1. LocalAuthGuard → LocalStrategy.validate()
2. AuthService.validateUser() → Vérification bcrypt
3. checkAccountLocked() → Vérification verrouillage
4. getTokens() → Génération JWT + Refresh
5. updateRefreshToken() → Stockage en DB
6. Retour tokens + CSRF
```

#### 5.3.3 Rafraîchissement des Tokens

```typescript
// POST /api/v1/auth/refresh
// Header: Authorization: Bearer <refreshToken>

// Processus:
1. RefreshTokenGuard → RefreshTokenStrategy.validate()
2. Vérification token en DB (non révoqué, non expiré)
3. Révocation ancien refresh token
4. Génération nouveaux tokens
5. Stockage nouveau refresh token
```

### 5.4 Configuration JWT

```typescript
// jwt.constants.ts
export const jwtConstants = {
  secret: process.env.JWT_SECRET || 'fallback-secret',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret',
  expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};
```

### 5.5 Payload JWT

```typescript
interface JwtPayload {
  sub: string;           // User ID
  email: string;         // Email utilisateur
  role: string;          // Rôle (admin, supervisor, agent, user)
  organizationId: string;// ID organisation
  iat: number;           // Issued at
  exp: number;           // Expiration
}
```

### 5.6 Protection des Routes

```typescript
// Route publique
@Public()
@Post('register')
async register(...) { }

// Route protégée par JWT (par défaut)
@Get('profile')
getProfile(@Request() req) { }

// Route avec rôle requis
@Roles('admin', 'supervisor')
@Get('admin-dashboard')
getAdminDashboard() { }
```

### 5.7 Système de Verrouillage de Compte

```typescript
// Après 5 tentatives échouées → verrouillage 30 minutes
if (failedLoginAttempts >= 5) {
  lockedUntil = Date.now() + 30 * 60 * 1000;
}

// Réinitialisation après login réussi
failedLoginAttempts = 0;
lockedUntil = null;
```

---

## 6. Module Conversations

### 6.1 Architecture du Module

Le module Conversations est le coeur fonctionnel de M3Flow. Il gère :
- Les **workspaces** (espaces de travail isolés)
- Les **agents** (IA, humains, hybrides)
- Les **conversations** textuelles et vocales
- Les **messages** avec différents types de contenu
- Le **contexte cross-canal** (chat ↔ voice)
- La **gestion des appels** vocaux

```
conversations/
├── conversations.controller.ts  # CRUD conversations
├── conversations.service.ts
├── messages.controller.ts       # CRUD messages
├── messages.service.ts
├── agents.controller.ts         # CRUD agents
├── agents.service.ts
├── workspaces.controller.ts     # CRUD workspaces
├── workspaces.service.ts
├── voice-calls.controller.ts    # Gestion appels
├── voice-calls.service.ts
├── outbound-calls.service.ts    # Appels sortants
├── knowledge.service.ts         # Intégration knowledge bases
├── context.service.ts           # Contexte partagé cross-canal
├── context-cleanup.service.ts   # Cleanup automatique
├── gateways/
│   └── conversations.gateway.ts # WebSocket Gateway
└── dto/
    ├── create-conversation.dto.ts
    ├── create-message.dto.ts
    ├── create-agent.dto.ts
    └── ...
```

### 6.2 Agents Service

Le service `AgentsService` gère le cycle de vie des agents :

```typescript
class AgentsService {
  // Créer un agent (IA, humain ou hybride)
  async create(createAgentDto: CreateAgentDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Créer l'agent
      const agent = await tx.chatAgent.create({
        data: {
          workspaceId,
          name,
          agentType,  // AI, HUMAN, HYBRID, CALLER
          modelConfig: { model: 'gpt-4o', ...modelConfig },
          voiceConfig,
          persona,
          visibility,  // PUBLIC, WORKSPACE, PRIVATE
        }
      });

      // 2. Connecter les knowledge sources
      if (knowledgeBaseIds) {
        await Promise.all(
          knowledgeBaseIds.map((sourceId, index) =>
            tx.agentKnowledgeSource.create({
              data: { agentId: agent.id, knowledgeSourceId: sourceId, priority: index }
            })
          )
        );
      }

      return agent;
    });
  }

  // Statistiques des agents d'un workspace
  async getAgentStats(workspaceId: string) {
    const [totalAgents, aiAgents, humanAgents, ...] = await Promise.all([
      this.prisma.chatAgent.count({ where: { workspaceId } }),
      this.prisma.chatAgent.count({ where: { workspaceId, agentType: 'AI' } }),
      // ...
    ]);

    return { total: totalAgents, ai: aiAgents, ... };
  }
}
```

### 6.3 Context Service (Contexte Cross-Canal)

Le `ContextService` permet de maintenir le contexte lors des transitions entre canaux (chat → voice et inversement).

```typescript
interface ConversationContext {
  contextId: string;
  conversationId?: string;
  callId?: string;
  lastUpdated: Date;
  variables: Record<string, any>;  // Variables personnalisées
  channelData: {
    chat?: Record<string, any>;    // Données spécifiques au chat
    voice?: Record<string, any>;   // Données spécifiques aux appels
    sms?: Record<string, any>;     // Données SMS
  };
  history: {
    type: 'message' | 'call' | 'event';
    timestamp: Date;
    data: any;
  }[];
}

class ContextService {
  private contextCache: Map<string, ConversationContext> = new Map();

  // Récupérer ou créer un contexte
  async getContext(identifiers: { conversationId?: string; callId?: string }) {
    // Recherche dans le cache, puis en DB
    // Crée un nouveau contexte si inexistant
  }

  // Migrer le contexte d'un canal à un autre
  async migrateContext(
    fromChannel: { type: 'chat' | 'voice', id: string },
    toChannel: { type: 'chat' | 'voice', id: string }
  ) {
    const sourceContext = await this.getContext(fromId);
    return this.updateContext(sourceContext.contextId, toId);
  }

  // Marquer une transition de canal
  async markChannelTransition(contextId: string, from: string, to: string, metadata?: any) {
    await this.addToHistory(contextId, {
      type: 'event',
      data: { event: 'channel_transition', fromChannel: from, toChannel: to, metadata }
    });
  }

  // Persister les contextes en base (appelé périodiquement)
  async persistContexts() { ... }
}
```

### 6.4 Voice Calls Service

Le service `VoiceCallsService` gère les appels vocaux via Twilio et ElevenLabs TTS :

```typescript
class VoiceCallsService {
  private twilioClient: twilio.Twilio;
  private elevenlabsApiKey: string;

  // Initier un appel sortant
  async initiateCall(phoneNumber: string, agentId: string, callParams: {
    callerId?: string;
    twiml?: string;
    conversationId?: string;
    contextData?: Record<string, any>;
  }) {
    // 1. Créer l'appel via Twilio
    const call = await this.twilioClient.calls.create({
      to: phoneNumber,
      from: callParams.callerId || this.twilioPhoneNumber,
      twiml,
      statusCallback: `${API_URL}/api/v1/voice/status-callback`,
      statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
    });

    // 2. Gérer le contexte cross-canal
    if (callParams.conversationId) {
      const context = await this.contextService.getContext({ conversationId });
      await this.contextService.markChannelTransition(
        context.contextId, 'chat', 'voice', { agentId, phoneNumber, callSid: call.sid }
      );
    }

    // 3. Enregistrer en base
    const voiceCall = await this.prisma.voiceCall.create({
      data: {
        externalCallId: call.sid,
        agentId,
        conversationId: callParams.conversationId,
        status: 'INITIATED',
        direction: 'OUTBOUND',
        metadata: { twilioStatus: call.status, contextId: context?.contextId }
      }
    });

    return { callId: voiceCall.id, externalCallId: call.sid, status: 'INITIATED' };
  }

  // Text-to-Speech via ElevenLabs
  async textToSpeech(text: string, voiceId?: string, model?: string) {
    const response = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId || 'default'}`,
      { text, model_id: model || 'eleven_monolingual_v1', voice_settings: { stability: 0.5 } },
      { headers: { 'xi-api-key': this.elevenlabsApiKey }, responseType: 'arraybuffer' }
    );
    return { audio: response.data, contentType: 'audio/mpeg' };
  }

  // Traiter les callbacks Twilio
  async processStatusCallback(callbackData: any) {
    const { CallSid, CallStatus, Duration } = callbackData;
    const status = this.mapTwilioStatus(CallStatus);

    await this.prisma.voiceCall.update({
      where: { externalCallId: CallSid },
      data: {
        status,
        ...(status === 'COMPLETED' && { endedAt: new Date(), durationSeconds: parseInt(Duration) })
      }
    });
  }
}
```

---

## 7. Module RAG

### 7.1 Architecture RAG

Le module RAG (Retrieval-Augmented Generation) enrichit les réponses des agents IA avec des données de knowledge bases.

```
rag/
├── rag.controller.ts          # Endpoints /rag/*
├── rag.service.ts             # Orchestration RAG
├── embeddings.service.ts      # Génération embeddings
├── vectordb.service.ts        # Stockage/recherche vecteurs
├── document-processor.service.ts  # Parsing et chunking
├── knowledge-base.service.ts  # CRUD knowledge bases
└── dto/
    ├── query.dto.ts
    └── create-knowledge-base.dto.ts
```

### 7.2 Pipeline RAG

```typescript
class RagService {
  // Requête RAG complète
  async query(query: string, knowledgeBaseId: string) {
    // 1. Créer l'embedding de la requête
    const queryEmbedding = await this.embeddings.createEmbedding(query);

    // 2. Rechercher les chunks similaires dans la vector DB
    const similarChunks = await this.vectorDB.searchSimilar(
      knowledgeBaseId,
      queryEmbedding,
      5  // top 5 résultats
    );

    // 3. Construire le contexte à partir des chunks
    const context = similarChunks.map(chunk => chunk.text).join('\n\n');

    // 4. Générer la réponse via LLM avec contexte
    const answer = await this.generateRAGResponse(query, context);

    // 5. Retourner avec citations
    return {
      answer,
      sources: similarChunks.map(chunk => ({
        text: chunk.text,
        metadata: chunk.metadata,
        similarity: chunk.similarity,
      })),
    };
  }

  // Traitement d'un document
  async processDocument(knowledgeBaseId: string, file: Express.Multer.File) {
    // 1. Créer le document en DB
    const document = await this.prisma.chatKnowledgeDocument.create({
      data: { title: file.originalname, knowledgeSourceId: knowledgeBaseId, ... }
    });

    // 2. Traitement asynchrone
    this.processDocumentAsync(document.id, filePath, knowledgeBaseId);

    return { id: document.id, status: 'PROCESSING' };
  }

  private async processDocumentAsync(documentId: string, filePath: string, kbId: string) {
    // 1. Extraction du texte
    const extractedText = await this.documentProcessor.extractText(filePath);

    // 2. Chunking du texte
    const chunks = await this.documentProcessor.chunkText(extractedText);

    // 3. Génération et stockage des embeddings
    for (const [index, chunk] of chunks.entries()) {
      const embedding = await this.embeddings.createEmbedding(chunk);
      await this.vectorDB.storeEmbedding({
        id: `${documentId}-chunk-${index}`,
        text: chunk,
        embedding,
        metadata: { documentId, knowledgeBaseId: kbId, chunkIndex: index }
      });
    }

    // 4. Mise à jour statut
    await this.prisma.chatKnowledgeDocument.update({
      where: { id: documentId },
      data: { chunkCount: chunks.length }
    });
  }
}
```

### 7.3 Service Embeddings

```typescript
class EmbeddingsService {
  private readonly embeddingDimension = 768;

  async createEmbedding(text: string): Promise<number[]> {
    // En production, appeler OpenAI API :
    // const response = await openai.embeddings.create({
    //   model: "text-embedding-ada-002",
    //   input: text,
    // });
    // return response.data[0].embedding;

    // Version mock pour démo (embedding déterministe basé sur hash)
    return this.generateDeterministicEmbedding(text, this.embeddingDimension);
  }

  private generateDeterministicEmbedding(text: string, dimensions: number): number[] {
    const hash = crypto.createHash('sha256').update(text).digest('hex');
    const embedding: number[] = [];

    for (let i = 0; i < dimensions; i++) {
      const partialHash = crypto.createHash('md5').update(`${hash}-${i}`).digest('hex');
      const normalized = (parseInt(partialHash.substring(0, 8), 16) / 0xffffffff) * 2 - 1;
      embedding.push(normalized);
    }

    // Normalisation à longueur unitaire (pour similarité cosinus)
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => val / magnitude);
  }
}
```

---

## 8. Module Workflows

### 8.1 Architecture Workflows

```
workflows/
├── workflows.controller.ts       # CRUD /workflows/*
├── workflows.service.ts          # Logique métier
├── workflow-execution.service.ts # Moteur d'exécution
└── dto/
    ├── create-workflow.dto.ts
    ├── update-workflow.dto.ts
    └── execute-workflow.dto.ts
```

### 8.2 Structure d'un Workflow

Un workflow est composé de :
- **Steps** : Actions séquentielles à exécuter
- **Triggers** : Événements déclencheurs
- **Runs** : Historique des exécutions

```typescript
interface WorkflowStructure {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  organizationId: string;

  steps: {
    stepOrder: number;
    name: string;
    actionType: 'send_email' | 'update_document' | 'api_call' | 'notify' | 'custom';
    actionConfig: {
      // Configuration spécifique à l'action
      // ex: { to: '{{user.email}}', subject: '...', body: '...' }
    };
    conditionType?: 'always' | 'if_condition' | 'switch';
    conditionConfig?: {
      // Condition pour exécuter cette étape
      // ex: { field: 'status', operator: 'equals', value: 'approved' }
    };
  }[];

  triggers: {
    triggerType: 'schedule' | 'event' | 'document' | 'conversation' | 'webhook';
    triggerConfig: {
      // Configuration du trigger
      // ex: { cron: '0 9 * * MON', timezone: 'Europe/Paris' }
    };
    isActive: boolean;
    documentId?: string;     // Si trigger 'document'
    eventId?: string;        // Si trigger 'event'
    conversationId?: string; // Si trigger 'conversation'
  }[];
}
```

### 8.3 Types de Triggers

| Type | Description | Config |
|------|-------------|--------|
| `schedule` | Déclenchement planifié (cron) | `{ cron: '0 9 * * MON' }` |
| `event` | Sur événement système | `{ eventType: 'user.created' }` |
| `document` | Sur changement document | `{ documentId: '...', action: 'updated' }` |
| `conversation` | Sur événement conversation | `{ conversationId: '...', event: 'ended' }` |
| `webhook` | Appel externe | `{ endpoint: '/webhooks/...' }` |

### 8.4 Types d'Actions

| Action | Description | Config |
|--------|-------------|--------|
| `send_email` | Envoi email | `{ to, subject, body, template }` |
| `update_document` | Modifier document | `{ documentId, updates }` |
| `api_call` | Appel API externe | `{ url, method, headers, body }` |
| `notify` | Notification utilisateur | `{ userId, message, channel }` |
| `assign_agent` | Assigner agent | `{ conversationId, agentId }` |
| `custom` | Action personnalisée | `{ handler, params }` |

### 8.5 Service Workflows

```typescript
class WorkflowsService {
  async create(createWorkflowDto: CreateWorkflowDto, userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { organizationId: true }
    });

    return this.prisma.$transaction(async (prisma) => {
      // 1. Créer le workflow
      const workflow = await prisma.workflow.create({
        data: {
          name: createWorkflowDto.name,
          description: createWorkflowDto.description,
          isActive: createWorkflowDto.isActive ?? true,
          organizationId: user.organizationId,
          createdBy: userId,
        }
      });

      // 2. Créer les étapes
      if (createWorkflowDto.steps?.length > 0) {
        await Promise.all(
          createWorkflowDto.steps.map((step) =>
            prisma.workflowStep.create({
              data: {
                workflowId: workflow.id,
                name: step.name,
                stepOrder: step.stepOrder,
                actionType: step.actionType,
                actionConfig: step.actionConfig,
                conditionType: step.conditionType,
                conditionConfig: step.conditionConfig,
              }
            })
          )
        );
      }

      // 3. Créer les triggers
      if (createWorkflowDto.triggers?.length > 0) {
        await Promise.all(
          createWorkflowDto.triggers.map((trigger) =>
            prisma.workflowTrigger.create({
              data: {
                workflowId: workflow.id,
                triggerType: trigger.triggerType,
                triggerConfig: trigger.triggerConfig,
                isActive: trigger.isActive ?? true,
                organizationId: user.organizationId,
                documentId: trigger.triggerType === 'document' ? trigger.documentId : undefined,
                // ...
              }
            })
          )
        );
      }

      return this.findOne(workflow.id, userId);
    });
  }

  // Historique des exécutions
  async findRuns(workflowId: string, userId: string) {
    return this.prisma.workflowRun.findMany({
      where: { workflowId },
      include: {
        steps: { include: { workflowStep: true } },
        creator: { select: { id: true, email: true, profile: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // Activer/désactiver un workflow
  async toggleWorkflowStatus(id: string, isActive: boolean, userId: string) {
    // Vérification des droits...
    return this.prisma.workflow.update({
      where: { id },
      data: { isActive }
    });
  }
}
```

---

## 9. Module VoIP

### 9.1 Providers Supportés

| Provider | Fonctionnalités | Status |
|----------|-----------------|--------|
| **Vonage** | Appels entrants/sortants, NCCO, webhooks | Complet |
| **Twilio** | Appels, TwiML, enregistrement | Complet |
| **FreeSwitch** | SIP trunk, PBX | En développement |
| **ElevenLabs** | Text-to-Speech | Complet |

### 9.2 Vonage Service

```typescript
class VonageService {
  private vonageClient: Vonage | null;
  private voiceApi: Voice | null;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get('VONAGE_API_KEY');
    const apiSecret = this.configService.get('VONAGE_API_SECRET');
    const applicationId = this.configService.get('VONAGE_APPLICATION_ID');

    if (apiKey && apiSecret && apiKey !== 'your-vonage-api-key') {
      const credentials = new Auth({ apiKey, apiSecret, applicationId });
      this.vonageClient = new Vonage(credentials);
      this.voiceApi = this.vonageClient.voice;
    }
  }

  // Créer un appel sortant
  async createCall(callParams: { to: string; callerId?: string; webhookUrl: string }) {
    const callOptions = {
      to: [{ type: 'phone' as const, number: callParams.to.replace(/\D/g, '') }],
      from: { type: 'phone' as const, number: callParams.callerId || this.vonagePhoneNumber },
      answerUrl: [`${callParams.webhookUrl}/webhooks/vonage/answer`],
      eventUrl: [`${callParams.webhookUrl}/webhooks/vonage/event`]
    };

    const call = await this.voiceApi.createOutboundCall(callOptions);

    return {
      externalCallId: call.uuid,
      status: this.mapVonageStatusToInternal(call.status),
      vonageData: { uuid: call.uuid, status: call.status, direction: call.direction }
    };
  }

  // Terminer un appel
  async endCall(callId: string): Promise<void> {
    await this.voiceApi.hangupCall(callId);
  }

  // Générer NCCO (Nexmo Call Control Objects)
  generateAnswerNCCO(params: { text?: string; voiceId?: string; language?: string }) {
    return [
      {
        action: 'talk',
        text: params.text,
        language: params.language || 'en-US',
        style: params.voiceId ? parseInt(params.voiceId) : 0
      },
      {
        action: 'record',
        format: 'wav',
        endOnSilence: 3,
        endOnKey: '#',
        timeOut: 30
      }
    ];
  }

  // Mapping des statuts Vonage → internes
  private mapVonageStatusToInternal(vonageStatus: string): string {
    const statusMap = {
      'started': 'INITIATED',
      'ringing': 'RINGING',
      'answered': 'IN_PROGRESS',
      'completed': 'COMPLETED',
      'busy': 'BUSY',
      'cancelled': 'CANCELLED',
      'failed': 'FAILED',
      'rejected': 'NO_ANSWER',
      'timeout': 'NO_ANSWER'
    };
    return statusMap[vonageStatus?.toLowerCase()] || 'UNKNOWN';
  }
}
```

### 9.3 Webhooks VoIP

Les webhooks sont gérés par `vonage-webhooks.controller.ts` :

```typescript
@Controller('webhooks/vonage')
export class VonageWebhooksController {
  // Webhook appelé quand un appel est répondu
  @Post('answer')
  @Public()
  handleAnswer(@Body() data: VonageAnswerWebhookDto) {
    // Retourner NCCO pour contrôler l'appel
    return this.vonageService.generateAnswerNCCO({
      text: 'Bienvenue, vous êtes connecté à notre service...',
      language: 'fr-FR'
    });
  }

  // Webhook pour les événements d'appel
  @Post('event')
  @Public()
  handleEvent(@Body() data: VonageEventWebhookDto) {
    // Mettre à jour le statut de l'appel en DB
    return this.vonageService.processStatusCallback(data);
  }

  // Webhook pour les enregistrements
  @Post('recording')
  @Public()
  handleRecording(@Body() data: any) {
    // Sauvegarder l'URL de l'enregistrement
  }
}
```

---

## 10. Services Transversaux

### 10.1 Redis Service

```typescript
@Injectable()
export class RedisService implements OnModuleDestroy {
  private client;
  private isEnabled = false;

  constructor() {
    this.isEnabled = process.env.REDIS_ENABLED === 'true';

    if (this.isEnabled) {
      this.client = createClient({
        url: process.env.REDIS_URL || 'redis://localhost:6379',
        pingInterval: 30000
      });
      this.connect();
    }
  }

  // Vérifier si un token est blacklisté
  async isTokenBlacklisted(token: string): Promise<boolean> {
    if (!this.isEnabled) return false;
    return Boolean(await this.client.exists(`blacklist:${token}`));
  }

  // Ajouter un token à la blacklist
  async addToBlacklist(token: string, expirySeconds: number): Promise<void> {
    if (!this.isEnabled) return;
    await this.client.set(`blacklist:${token}`, '1', { EX: expirySeconds, NX: true });
  }

  // Vérifier la connexion
  async isConnected(): Promise<boolean> {
    if (!this.isEnabled) return false;
    try {
      await this.client.ping();
      return true;
    } catch { return false; }
  }
}
```

### 10.2 Prisma Service

```typescript
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }

  async enableShutdownHooks(app: INestApplication) {
    this.$on('beforeExit', async () => {
      await app.close();
    });
  }
}
```

### 10.3 Rate Limiter Middleware

```typescript
@Injectable()
export class RateLimiterMiddleware implements NestMiddleware {
  private readonly loginLimiter;      // 5 req/15min (prod) | 100 req/15min (dev)
  private readonly passwordResetLimiter;  // 3 req/1h
  private readonly defaultLimiter;     // 100 req/15min (prod) | 1000 req/15min (dev)

  constructor() {
    // Configuration avec Redis store optionnel
    this.loginLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: process.env.NODE_ENV === 'development' ? 100 : 5,
      message: { message: 'Too many login attempts, please try again after 15 minutes' },
      ...(redisClient && { store: new RedisStore({ ... }) })
    });
    // ...
  }

  use(req: Request, res: Response, next: NextFunction) {
    if (req.path.includes('/auth/login')) {
      return this.loginLimiter(req, res, next);
    } else if (req.path.includes('/auth/forgot-password') || req.path.includes('/auth/reset-password')) {
      return this.passwordResetLimiter(req, res, next);
    } else {
      return this.defaultLimiter(req, res, next);
    }
  }
}
```

---

## 11. Sécurité

### 11.1 Couches de Sécurité

| Couche | Technologie | Description |
|--------|-------------|-------------|
| Transport | HTTPS/TLS | Chiffrement des données en transit |
| Headers | Helmet | CSP, HSTS, X-Frame-Options, etc. |
| Auth | JWT + Passport | Authentification stateless |
| RBAC | RolesGuard | Contrôle d'accès par rôles |
| CSRF | csrf tokens | Protection contre les attaques CSRF |
| Rate Limiting | express-rate-limit | Protection contre le brute force |
| Validation | class-validator | Validation des entrées |
| Passwords | bcrypt | Hashage sécurisé (12 rounds) |

### 11.2 Configuration Helmet

```typescript
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'production',
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginResourcePolicy: false,
}));
```

### 11.3 Décorateurs de Sécurité

```typescript
// Route publique (pas de JWT requis)
@Public()
@Post('register')
async register() { }

// Route avec rôle requis
@Roles('admin', 'supervisor')
@Get('admin/users')
async getUsers() { }

// Combinaison de guards
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Delete('users/:id')
async deleteUser() { }
```

### 11.4 Validation des DTOs

```typescript
export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain uppercase, lowercase and number'
  })
  password: string;

  @IsString()
  @IsOptional()
  firstName?: string;
}
```

---

## 12. WebSocket et Temps Réel

### 12.1 Configuration Socket.io

```typescript
// main.ts - CustomIoAdapter
class CustomIoAdapter extends IoAdapter {
  createIOServer(port: number, options?: any): any {
    return super.createIOServer(port, {
      ...options,
      cors: {
        origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:3000'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
      path: '/socket.io',
      connectTimeout: 45000,
      pingTimeout: 30000,
      pingInterval: 25000,
      maxHttpBufferSize: 1e8,  // 100 MB
    });
  }
}
```

### 12.2 Conversations Gateway

```typescript
@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL?.split(','), credentials: true },
  namespace: 'conversations'
})
export class ConversationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private connectedClients = new Map<string, Socket>();

  // Connexion avec authentification JWT
  async handleConnection(client: Socket) {
    const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
    if (!token) { client.disconnect(); return; }

    const payload = this.jwtService.verify(token);
    client.data.userId = payload.sub;
    this.connectedClients.set(payload.sub, client);

    // Rejoindre les rooms des conversations actives
    const conversations = await this.conversationsService.findAllForUser(payload.sub);
    conversations?.data?.forEach(conv => client.join(`conversation:${conv.id}`));
  }

  // Rejoindre une conversation
  @UseGuards(WsJwtGuard)
  @SubscribeMessage('joinConversation')
  handleJoinConversation(@ConnectedSocket() client: Socket, @MessageBody() data: { conversationId: string }) {
    client.join(`conversation:${data.conversationId}`);
    this.server.to(`conversation:${data.conversationId}`).emit('userJoined', {
      userId: client.data.userId,
      conversationId: data.conversationId,
      timestamp: new Date()
    });
  }

  // Envoyer un message
  @UseGuards(WsJwtGuard)
  @SubscribeMessage('sendMessage')
  async handleSendMessage(@ConnectedSocket() client: Socket, @MessageBody() data: any) {
    const message = await this.messagesService.create(data.conversationId, {
      ...data,
      senderType: 'user'
    }, client.data.userId);

    // Broadcast à tous les membres
    this.server.to(`conversation:${data.conversationId}`).emit('messageReceived', message);

    // Si agent IA, simuler réponse
    const conversation = await this.conversationsService.findOne(data.conversationId);
    if (conversation?.agentId) {
      this.server.to(`conversation:${data.conversationId}`).emit('agentStatus', {
        agentId: conversation.agentId,
        status: 'typing'
      });

      setTimeout(async () => {
        const aiResponse = await this.messagesService.create(data.conversationId, {
          content: 'Réponse automatique de l\'agent IA',
          senderType: 'agent'
        }, null);
        this.server.to(`conversation:${data.conversationId}`).emit('messageReceived', aiResponse);
      }, 2000);
    }

    return message;
  }

  // Indicateur de frappe
  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing')
  handleTyping(@ConnectedSocket() client: Socket, @MessageBody() data: { conversationId: string; isTyping: boolean }) {
    this.server.to(`conversation:${data.conversationId}`).emit('userTyping', {
      userId: client.data.userId,
      isTyping: data.isTyping,
      timestamp: new Date()
    });
  }
}
```

### 12.3 Événements WebSocket

| Événement | Direction | Payload |
|-----------|-----------|---------|
| `joinConversation` | Client → Server | `{ conversationId }` |
| `leaveConversation` | Client → Server | `{ conversationId }` |
| `sendMessage` | Client → Server | `{ conversationId, content, contentType }` |
| `typing` | Client → Server | `{ conversationId, isTyping }` |
| `userJoined` | Server → Client | `{ userId, conversationId, timestamp }` |
| `userLeft` | Server → Client | `{ userId, conversationId, timestamp }` |
| `messageReceived` | Server → Client | `{ id, content, senderType, sentAt, ... }` |
| `userTyping` | Server → Client | `{ userId, isTyping, timestamp }` |
| `agentStatus` | Server → Client | `{ agentId, status, conversationId }` |
| `conversationUpdated` | Server → Client | `{ conversation }` |
| `error` | Server → Client | `{ message, error }` |

---

## 13. API Endpoints

### 13.1 Auth (`/api/v1/auth`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| POST | `/register` | Public | Inscription |
| POST | `/login` | Public | Connexion |
| POST | `/logout` | JWT | Déconnexion |
| POST | `/refresh` | Refresh | Rafraîchir tokens |
| GET | `/me` | JWT | Profil courant |
| POST | `/forgot-password` | Public | Demande reset |
| POST | `/reset-password` | Public | Reset password |
| GET | `/csrf-token` | Public | Token CSRF |

### 13.2 Users (`/api/v1/users`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/` | JWT + Admin | Liste utilisateurs |
| GET | `/:id` | JWT | Détails utilisateur |
| PATCH | `/:id/profile` | JWT | Modifier profil |
| PATCH | `/:id/password` | JWT | Changer mot de passe |
| DELETE | `/:id` | JWT + Admin | Supprimer utilisateur |

### 13.3 Conversations (`/api/v1/conversations`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/` | JWT | Liste conversations |
| POST | `/` | JWT | Créer conversation |
| GET | `/:id` | JWT | Détails conversation |
| PATCH | `/:id` | JWT | Modifier conversation |
| DELETE | `/:id` | JWT | Supprimer conversation |
| GET | `/:id/messages` | JWT | Messages de la conversation |
| POST | `/:id/messages` | JWT | Ajouter message |

### 13.4 Agents (`/api/v1/agents`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/` | JWT | Liste agents (avec filtres) |
| POST | `/` | JWT | Créer agent |
| GET | `/:id` | JWT | Détails agent |
| PATCH | `/:id` | JWT | Modifier agent |
| DELETE | `/:id` | JWT | Supprimer agent |
| POST | `/:id/knowledge-sources` | JWT | Ajouter knowledge source |
| DELETE | `/:id/knowledge-sources/:sourceId` | JWT | Retirer knowledge source |
| GET | `/stats` | JWT | Statistiques agents |

### 13.5 Workspaces (`/api/v1/workspaces`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/` | JWT | Liste workspaces |
| POST | `/` | JWT | Créer workspace |
| GET | `/:id` | JWT | Détails workspace |
| PATCH | `/:id` | JWT | Modifier workspace |
| DELETE | `/:id` | JWT + Owner | Supprimer workspace |
| GET | `/:id/members` | JWT | Membres du workspace |
| POST | `/:id/members` | JWT + Admin | Ajouter membre |
| DELETE | `/:id/members/:userId` | JWT + Admin | Retirer membre |

### 13.6 Voice Calls (`/api/v1/voice`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/calls` | JWT | Liste appels |
| POST | `/calls` | JWT | Initier appel |
| GET | `/calls/:id` | JWT | Détails appel |
| POST | `/calls/:id/end` | JWT | Terminer appel |
| GET | `/calls/:id/status` | JWT | Statut appel |
| POST | `/text-to-speech` | JWT | Générer audio TTS |
| GET | `/voices` | JWT | Voix disponibles |

### 13.7 Workflows (`/api/v1/workflows`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| GET | `/` | JWT | Liste workflows |
| POST | `/` | JWT | Créer workflow |
| GET | `/:id` | JWT | Détails workflow |
| PATCH | `/:id` | JWT | Modifier workflow |
| DELETE | `/:id` | JWT | Supprimer workflow |
| POST | `/:id/execute` | JWT | Exécuter workflow |
| GET | `/:id/runs` | JWT | Historique exécutions |
| PATCH | `/:id/status` | JWT | Activer/désactiver |

### 13.8 RAG (`/api/v1/rag`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| POST | `/query` | JWT | Requête RAG |
| GET | `/knowledge-bases` | JWT | Liste knowledge bases |
| POST | `/knowledge-bases` | JWT | Créer knowledge base |
| GET | `/knowledge-bases/:id` | JWT | Détails knowledge base |
| DELETE | `/knowledge-bases/:id` | JWT | Supprimer knowledge base |
| POST | `/knowledge-bases/:id/documents` | JWT | Upload document |
| GET | `/knowledge-bases/:id/documents` | JWT | Liste documents |
| DELETE | `/knowledge-bases/:id/documents/:docId` | JWT | Supprimer document |
| POST | `/knowledge-bases/:id/reindex` | JWT | Réindexer |

### 13.9 Webhooks (`/api/v1/webhooks`)

| Méthode | Endpoint | Auth | Description |
|---------|----------|------|-------------|
| POST | `/vonage/answer` | Public | Callback Vonage answer |
| POST | `/vonage/event` | Public | Callback Vonage events |
| POST | `/vonage/recording` | Public | Callback enregistrements |
| POST | `/twilio/status` | Public | Callback Twilio status |

---

## 14. Tests

### 14.1 Structure des Tests

```
test/
├── app.e2e-spec.ts          # Tests application
├── auth.e2e-spec.ts         # Tests authentification
├── users.e2e-spec.ts        # Tests utilisateurs
├── users-simple.e2e-spec.ts
├── mocks/
│   ├── auth.mock.ts
│   ├── prisma.mock.ts
│   └── users.mock.ts
├── jest-e2e.json            # Config Jest E2E
└── setup-test.ts            # Setup global
```

### 14.2 Configuration Jest

```json
// jest-e2e.json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": ".",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": {
    "^.+\\.(t|j)s$": "ts-jest"
  },
  "setupFilesAfterEnv": ["<rootDir>/setup-test.ts"]
}
```

### 14.3 Exemple de Test E2E

```typescript
// test/auth.e2e-spec.ts
describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/auth/register (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        email: 'test@example.com',
        password: 'Test123!',
        firstName: 'Test'
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.user.email).toBe('test@example.com');
        expect(res.body.accessToken).toBeDefined();
      });
  });

  it('/auth/login (POST)', () => {
    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'test@example.com', password: 'Test123!' })
      .expect(200)
      .expect((res) => {
        expect(res.body.accessToken).toBeDefined();
        expect(res.body.refreshToken).toBeDefined();
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
```

### 14.4 Commandes de Test

```bash
# Tests unitaires
npm run test

# Tests avec watch
npm run test:watch

# Couverture de code
npm run test:cov

# Tests E2E
npm run test:e2e

# Tests pour CI
npm run test:ci
```

---

## 15. Déploiement

### 15.1 Docker

#### Dockerfile

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

# Production stage
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma

EXPOSE 3010
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3010/api/v1/health || exit 1

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
```

#### docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: m3flow
      POSTGRES_PASSWORD: m3flow_password
      POSTGRES_DB: m3flow
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U m3flow"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  api:
    build: .
    ports:
      - "3010:3010"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://m3flow:m3flow_password@postgres:5432/m3flow
      - REDIS_URL=redis://redis:6379
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    volumes:
      - uploads:/app/uploads

  adminer:
    image: adminer
    ports:
      - "8080:8080"
    depends_on:
      - postgres

  mailhog:
    image: mailhog/mailhog
    ports:
      - "1025:1025"
      - "8025:8025"

volumes:
  postgres_data:
  redis_data:
  uploads:

networks:
  default:
    name: m3flow-network
```

### 15.2 Variables d'Environnement Production

```bash
NODE_ENV=production
PORT=3010

# Database
DATABASE_URL="postgresql://user:password@host:5432/m3flow"

# Redis
REDIS_ENABLED=true
REDIS_URL="redis://host:6379"

# JWT (générer des secrets forts!)
JWT_SECRET=<générer avec openssl rand -base64 64>
JWT_REFRESH_SECRET=<générer avec openssl rand -base64 64>

# CORS
FRONTEND_URL=https://your-frontend-domain.com

# API Services
VONAGE_API_KEY=xxx
VONAGE_API_SECRET=xxx
OPENAI_API_KEY=xxx
ELEVENLABS_API_KEY=xxx
```

### 15.3 Checklist Déploiement

- [ ] Variables d'environnement configurées
- [ ] Secrets JWT générés de manière sécurisée
- [ ] Base de données PostgreSQL provisionnée
- [ ] Redis configuré pour la production
- [ ] Certificat SSL/TLS installé
- [ ] Migrations Prisma exécutées
- [ ] CORS configuré pour le domaine frontend
- [ ] Rate limiting ajusté pour la production
- [ ] Logs et monitoring configurés
- [ ] Backups base de données planifiés

---

## 16. Annexes

### 16.1 Glossaire

| Terme | Définition |
|-------|------------|
| **Agent** | Entité (IA ou humaine) qui répond aux conversations |
| **Workspace** | Espace de travail isolé contenant agents et conversations |
| **Knowledge Base** | Base de connaissances pour enrichir les réponses IA |
| **RAG** | Retrieval-Augmented Generation - technique IA |
| **NCCO** | Nexmo Call Control Objects - instructions d'appel Vonage |
| **TwiML** | Twilio Markup Language - instructions d'appel Twilio |
| **Context** | Données partagées entre canaux (chat, voice) |
| **Embedding** | Vecteur numérique représentant du texte |

### 16.2 Références

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Socket.io Documentation](https://socket.io/docs/v4/)
- [Vonage Voice API](https://developer.vonage.com/voice/voice-api/overview)
- [Twilio Voice API](https://www.twilio.com/docs/voice)
- [OpenAI Embeddings](https://platform.openai.com/docs/guides/embeddings)
- [ElevenLabs TTS](https://docs.elevenlabs.io/)

### 16.3 Contacts Support

- **Issues**: GitHub Repository Issues
- **Documentation**: `/docs` folder
- **API Docs**: `/api/docs` (Swagger)

---

*Document généré le 2026-01-24 - M3Flow Backend v0.0.1*
