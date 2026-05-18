# M3Flow - Architecture Globale

## Vue d'ensemble

M3Flow est une **plateforme de support client multi-canal** conçue pour gérer les interactions clients via chat, voix et email. L'architecture est construite sur une stack moderne avec séparation claire entre frontend et backend, supportant le temps réel via WebSocket et l'intégration de multiples fournisseurs VoIP.

---

## 1. Architecture Système Globale

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                   CLIENTS                                        │
├─────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │   Browser   │  │  Mobile App │  │   Widget    │  │    SIP Phones/Softphone │ │
│  │   (React)   │  │   (Future)  │  │  (Embedded) │  │     (WebRTC/SIP)        │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └───────────┬─────────────┘ │
│         │                │                │                     │               │
└─────────┼────────────────┼────────────────┼─────────────────────┼───────────────┘
          │                │                │                     │
          ▼                ▼                ▼                     ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              LOAD BALANCER / CDN                                 │
│                           (Nginx / CloudFront / Vercel)                         │
└─────────────────────────────────────────────────────────────────────────────────┘
          │                                                       │
          ▼                                                       ▼
┌─────────────────────────────────┐         ┌─────────────────────────────────────┐
│       FRONTEND (React SPA)      │         │        BACKEND (NestJS API)         │
│  ┌───────────────────────────┐  │         │  ┌─────────────────────────────────┐│
│  │  - React 18 + TypeScript  │  │         │  │  - NestJS + TypeScript          ││
│  │  - Vite Build System      │  │ HTTPS   │  │  - REST API (102+ endpoints)    ││
│  │  - TailwindCSS + shadcn   │◄─┼─────────┼─►│  - WebSocket (Socket.io)        ││
│  │  - React Query            │  │ WSS     │  │  - JWT Authentication           ││
│  │  - Socket.io Client       │  │         │  │  - Prisma ORM                   ││
│  └───────────────────────────┘  │         │  └─────────────────────────────────┘│
│  Port: 5173 (dev) / 80 (prod)   │         │  Port: 3001                         │
└─────────────────────────────────┘         └──────────────────┬──────────────────┘
                                                               │
          ┌────────────────────────────────────────────────────┼────────────────┐
          │                                                    │                │
          ▼                                                    ▼                ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────────────┐
│     PostgreSQL      │  │       Redis         │  │    External Services        │
│  ┌───────────────┐  │  │  ┌───────────────┐  │  │  ┌───────────────────────┐  │
│  │ - 60+ Tables  │  │  │  │ - Sessions    │  │  │  │ - Twilio (Voice/SMS)  │  │
│  │ - Prisma ORM  │  │  │  │ - Cache       │  │  │  │ - Vonage (Voice/SMS)  │  │
│  │ - Migrations  │  │  │  │ - Pub/Sub     │  │  │  │ - OpenAI (LLM/Embed)  │  │
│  └───────────────┘  │  │  │ - Rate Limit  │  │  │  │ - ElevenLabs (TTS)    │  │
│  Port: 5432         │  │  └───────────────┘  │  │  │ - Pinecone (Vector)   │  │
└─────────────────────┘  │  Port: 6379         │  │  │ - FreeSWITCH (PBX)    │  │
                         └─────────────────────┘  │  └───────────────────────┘  │
                                                  └─────────────────────────────┘
```

---

## 2. Stack Technique

### 2.1 Frontend

| Composant | Technologie | Version | Rôle |
|-----------|-------------|---------|------|
| Framework | React | 18.x | UI Library |
| Language | TypeScript | 5.x | Type Safety |
| Build | Vite | 5.x | Bundler & Dev Server |
| Styling | TailwindCSS | 3.x | Utility-first CSS |
| Components | shadcn/ui | Latest | UI Component Library |
| State | React Query | 5.x | Server State Management |
| Routing | React Router | 6.x | Client-side Routing |
| Forms | React Hook Form | 7.x | Form Management |
| WebSocket | Socket.io Client | 4.x | Real-time Communication |
| WebRTC | Native API | - | Voice/Video Calls |
| Charts | Recharts | 2.x | Data Visualization |
| Icons | Lucide React | Latest | Icon Library |

### 2.2 Backend

| Composant | Technologie | Version | Rôle |
|-----------|-------------|---------|------|
| Framework | NestJS | 10.x | Server Framework |
| Language | TypeScript | 5.x | Type Safety |
| ORM | Prisma | 5.x | Database Access |
| Auth | JWT + Passport | - | Authentication |
| WebSocket | Socket.io | 4.x | Real-time Server |
| Validation | class-validator | - | DTO Validation |
| Docs | Swagger | - | API Documentation |
| Security | Helmet | - | HTTP Security Headers |
| Rate Limit | Throttler | - | DDoS Protection |
| Scheduling | @nestjs/schedule | - | Cron Jobs |

### 2.3 Infrastructure

| Composant | Technologie | Rôle |
|-----------|-------------|------|
| Database | PostgreSQL 15 | Primary Data Store |
| Cache | Redis Alpine | Session & Cache |
| Mail (Dev) | Mailhog | Email Testing |
| DB Admin | Adminer | Database UI |
| Container | Docker Compose | Orchestration |

---

## 3. Architecture Backend (NestJS)

### 3.1 Structure Modulaire

```
src/
├── app.module.ts              # Module racine
├── main.ts                    # Point d'entrée
│
├── auth/                      # Authentification
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── strategies/            # Passport strategies
│   │   ├── jwt.strategy.ts
│   │   └── local.strategy.ts
│   ├── guards/                # Auth guards
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   └── dto/                   # Data Transfer Objects
│
├── users/                     # Gestion utilisateurs
├── organizations/             # Multi-tenancy
├── conversations/             # Chat & Messaging
│   ├── conversations.service.ts
│   ├── messages.service.ts
│   ├── agents.service.ts
│   ├── voice-calls.service.ts
│   ├── outbound-calls.service.ts
│   ├── knowledge.service.ts
│   ├── context.service.ts
│   └── gateways/
│       └── conversations.gateway.ts  # WebSocket
│
├── documents/                 # Gestion documents
├── workflows/                 # Automatisation
├── rag/                       # RAG System
│   ├── rag.service.ts
│   ├── vectordb.service.ts
│   ├── embeddings.service.ts
│   └── document-processor.service.ts
│
├── vonage/                    # Intégration Vonage
├── freeswitch/               # Intégration FreeSWITCH
├── redis/                     # Module Redis
├── database/                  # Prisma Module
│   └── prisma.module.ts
│
└── common/                    # Shared utilities
    ├── decorators/
    ├── middleware/
    ├── guards/
    └── filters/
```

### 3.2 Modules et Dépendances

```
                    ┌─────────────────┐
                    │   AppModule     │
                    │   (Root)        │
                    └────────┬────────┘
                             │
    ┌────────────────────────┼────────────────────────┐
    │            │           │           │            │
    ▼            ▼           ▼           ▼            ▼
┌────────┐ ┌─────────┐ ┌──────────┐ ┌────────┐ ┌───────────┐
│  Auth  │ │  Users  │ │  Prisma  │ │ Redis  │ │ Throttler │
│ Module │ │ Module  │ │  Module  │ │ Module │ │  Module   │
└────┬───┘ └────┬────┘ └────┬─────┘ └────┬───┘ └───────────┘
     │          │           │            │
     └──────────┼───────────┼────────────┘
                │           │
    ┌───────────┼───────────┼───────────┐
    │           │           │           │
    ▼           ▼           ▼           ▼
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐
│ Conver- │ │Documents│ │Workflows│ │Organiz- │
│ sations │ │ Module  │ │ Module  │ │ ations  │
│ Module  │ └─────────┘ └─────────┘ │ Module  │
└────┬────┘                         └─────────┘
     │
     ├─────────────────┐
     │                 │
     ▼                 ▼
┌─────────┐     ┌───────────┐
│ Vonage  │     │ FreeSwitch│
│ Module  │     │  Module   │
└─────────┘     └───────────┘
```

### 3.3 Guards Globaux

```typescript
// Appliqués dans l'ordre sur chaque requête
1. JwtAuthGuard    → Vérifie le token JWT
2. RolesGuard      → Vérifie les rôles utilisateur
3. ThrottlerGuard  → Rate limiting
```

---

## 4. Architecture Frontend (React)

### 4.1 Structure des dossiers

```
frontend/src/
├── main.tsx                   # Point d'entrée React
├── App.tsx                    # Composant racine + Routes
│
├── pages/                     # Pages par rôle
│   ├── Index.tsx              # Login/Register
│   ├── admin/                 # Dashboard Admin
│   │   ├── AdminDashboard.tsx
│   │   ├── UsersPage.tsx
│   │   └── SettingsPage.tsx
│   ├── supervisor/            # Dashboard Supervisor
│   │   └── SupervisorDashboard.tsx
│   └── agent/                 # Dashboard Agent
│       ├── AgentDashboard.tsx
│       ├── ConversationsPage.tsx
│       └── KnowledgeBasePage.tsx
│
├── components/                # Composants réutilisables
│   ├── ui/                    # shadcn/ui components
│   ├── admin/                 # Composants admin
│   ├── agent/                 # Composants agent
│   │   ├── AutoDialer/
│   │   ├── SoftphoneWidget/
│   │   └── ConversationPanel/
│   ├── supervisor/            # Composants supervisor
│   └── layout/                # Layout components
│
├── hooks/                     # Custom React Hooks
│   ├── useAuth.ts
│   ├── useWebSocket.ts
│   ├── useConversations.ts
│   └── useAgentDashboard.ts
│
├── services/                  # API & Services
│   ├── api.ts                 # Axios instance
│   ├── authService.ts
│   ├── conversationService.ts
│   ├── webRTCService.ts
│   └── websocketService.ts
│
├── types/                     # TypeScript Types
│   ├── auth.ts
│   ├── conversation.ts
│   ├── agent.ts
│   └── voip.ts
│
├── contexts/                  # React Contexts
│   └── AuthContext.tsx
│
└── lib/                       # Utilities
    └── utils.ts
```

### 4.2 Flux de données Frontend

```
┌──────────────────────────────────────────────────────────────────┐
│                         React Application                         │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐     ┌─────────────────┐     ┌─────────────────┐ │
│  │   Pages     │────►│    Hooks        │────►│   Services      │ │
│  │ (UI Layer)  │◄────│ (Logic Layer)   │◄────│ (Data Layer)    │ │
│  └─────────────┘     └─────────────────┘     └────────┬────────┘ │
│         │                    │                        │          │
│         ▼                    ▼                        ▼          │
│  ┌─────────────┐     ┌─────────────────┐     ┌─────────────────┐ │
│  │ Components  │     │   Contexts      │     │   API Client    │ │
│  │  (shadcn)   │     │   (State)       │     │   (Axios)       │ │
│  └─────────────┘     └─────────────────┘     └─────────────────┘ │
│                                                       │          │
└───────────────────────────────────────────────────────┼──────────┘
                                                        │
                                                        ▼
                                              ┌─────────────────┐
                                              │  Backend API    │
                                              │  (NestJS)       │
                                              └─────────────────┘
```

---

## 5. Communication Temps Réel

### 5.1 Architecture WebSocket

```
┌─────────────────────────────────────────────────────────────────────┐
│                        WebSocket Architecture                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Frontend (Socket.io Client)          Backend (Socket.io Server)    │
│  ┌─────────────────────────┐         ┌─────────────────────────┐    │
│  │                         │   WSS   │                         │    │
│  │  useWebSocket Hook      │◄───────►│  ConversationsGateway   │    │
│  │                         │         │                         │    │
│  │  Events:                │         │  Handlers:              │    │
│  │  - connect              │         │  - handleConnection     │    │
│  │  - disconnect           │         │  - handleDisconnect     │    │
│  │  - new_message          │         │  - handleJoinConversation│   │
│  │  - agent_status         │         │  - handleSendMessage    │    │
│  │  - call_status          │         │  - handleTyping         │    │
│  │  - typing               │         │                         │    │
│  └─────────────────────────┘         └─────────────────────────┘    │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 5.2 Événements WebSocket

| Événement | Direction | Description |
|-----------|-----------|-------------|
| `connection` | Client → Server | Connexion initiale |
| `join_conversation` | Client → Server | Rejoindre une conversation |
| `leave_conversation` | Client → Server | Quitter une conversation |
| `send_message` | Client → Server | Envoyer un message |
| `typing` | Bidirectional | Indicateur de frappe |
| `new_message` | Server → Client | Nouveau message reçu |
| `message_updated` | Server → Client | Message mis à jour |
| `agent_status_change` | Server → Client | Changement statut agent |
| `call_incoming` | Server → Client | Appel entrant |
| `call_status_update` | Server → Client | Mise à jour appel |

### 5.3 Rooms WebSocket

```
Rooms Structure:
├── conversation:{id}     # Messages d'une conversation
├── workspace:{id}        # Événements d'un workspace
├── agent:{id}            # Notifications agent
├── organization:{id}     # Événements organisation
└── call:{id}             # Événements d'appel
```

---

## 6. Système VoIP Multi-Provider

### 6.1 Architecture VoIP

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         VoIP Architecture                                │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────┐                              ┌─────────────────────┐   │
│  │  Browser    │                              │   External PSTN     │   │
│  │  WebRTC     │                              │   Networks          │   │
│  └──────┬──────┘                              └──────────┬──────────┘   │
│         │                                                │              │
│         ▼                                                ▼              │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │                        M3Flow Backend                             │  │
│  │  ┌────────────────────────────────────────────────────────────┐  │  │
│  │  │                    VoiceCallsService                        │  │  │
│  │  │  - Call initiation & termination                           │  │  │
│  │  │  - Call routing & transfer                                 │  │  │
│  │  │  - Recording management                                    │  │  │
│  │  │  - TTS (ElevenLabs integration)                           │  │  │
│  │  └──────────────────────────┬─────────────────────────────────┘  │  │
│  │                             │                                     │  │
│  │         ┌───────────────────┼───────────────────┐                │  │
│  │         │                   │                   │                │  │
│  │         ▼                   ▼                   ▼                │  │
│  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐          │  │
│  │  │   Twilio    │    │   Vonage    │    │ FreeSWITCH  │          │  │
│  │  │   Provider  │    │   Provider  │    │   Provider  │          │  │
│  │  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘          │  │
│  │         │                  │                   │                 │  │
│  └─────────┼──────────────────┼───────────────────┼─────────────────┘  │
│            │                  │                   │                    │
│            ▼                  ▼                   ▼                    │
│     ┌─────────────┐    ┌─────────────┐    ┌─────────────┐             │
│     │ Twilio API  │    │ Vonage API  │    │  SIP Trunk  │             │
│     │  (Cloud)    │    │  (Cloud)    │    │  (On-Prem)  │             │
│     └─────────────┘    └─────────────┘    └─────────────┘             │
│                                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Providers VoIP supportés

| Provider | Type | Fonctionnalités |
|----------|------|-----------------|
| **Twilio** | Cloud | Voice, SMS, WebRTC, Recording |
| **Vonage** | Cloud | Voice, SMS, Video, Verify |
| **FreeSWITCH** | On-Premise | PBX, SIP Trunking, IVR |

### 6.3 Flux d'appel entrant

```
1. Appel PSTN entrant
        │
        ▼
2. Provider (Twilio/Vonage/FreeSWITCH)
        │
        ▼
3. Webhook → Backend
        │
        ▼
4. VoiceCallsService.handleIncomingCall()
        │
        ├─── Création VoiceCall en DB
        ├─── Lookup CRM (customer info)
        ├─── Routage (queue, agent direct, IVR)
        │
        ▼
5. WebSocket notification → Agent
        │
        ▼
6. Agent accepte → WebRTC connection
        │
        ▼
7. Call en cours (bridged)
```

---

## 7. Système RAG (Retrieval-Augmented Generation)

### 7.1 Architecture RAG

```
┌─────────────────────────────────────────────────────────────────────┐
│                          RAG Pipeline                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────┐     ┌─────────────────┐     ┌─────────────────┐   │
│  │  Document   │     │   Document      │     │   Embedding     │   │
│  │  Upload     │────►│   Processor     │────►│   Service       │   │
│  │             │     │   Service       │     │   (OpenAI)      │   │
│  └─────────────┘     └─────────────────┘     └────────┬────────┘   │
│                                                       │             │
│                             ┌─────────────────────────┘             │
│                             │                                       │
│                             ▼                                       │
│                      ┌─────────────────┐                           │
│                      │   Vector DB     │                           │
│                      │   (Pinecone)    │                           │
│                      └────────┬────────┘                           │
│                               │                                     │
│  ┌─────────────┐              │                                     │
│  │   User      │              │                                     │
│  │   Query     │──────────────┼────────────────────┐               │
│  └─────────────┘              │                    │               │
│                               ▼                    ▼               │
│                      ┌─────────────────┐   ┌─────────────────┐    │
│                      │   Semantic      │   │   Query         │    │
│                      │   Search        │   │   Embedding     │    │
│                      └────────┬────────┘   └─────────────────┘    │
│                               │                                    │
│                               ▼                                    │
│                      ┌─────────────────┐                          │
│                      │   Relevant      │                          │
│                      │   Chunks        │                          │
│                      └────────┬────────┘                          │
│                               │                                    │
│                               ▼                                    │
│                      ┌─────────────────┐                          │
│                      │   LLM Response  │                          │
│                      │   (Augmented)   │                          │
│                      └─────────────────┘                          │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

### 7.2 Services RAG

| Service | Rôle |
|---------|------|
| `DocumentProcessorService` | Extraction texte, chunking, parsing |
| `EmbeddingsService` | Génération embeddings via OpenAI |
| `VectorDBService` | Stockage/recherche Pinecone |
| `RagService` | Orchestration pipeline complet |
| `KnowledgeBaseService` | Gestion bases de connaissances |

---

## 8. Système d'Authentification

### 8.1 Flow JWT

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Authentication Flow                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. LOGIN                                                           │
│  ┌─────────┐                    ┌─────────┐                         │
│  │ Client  │─── POST /login ───►│ Backend │                         │
│  │         │    {email, pass}   │         │                         │
│  └─────────┘                    └────┬────┘                         │
│                                      │                              │
│                                      ▼                              │
│                             ┌─────────────────┐                     │
│                             │ Validate User   │                     │
│                             │ Compare Hash    │                     │
│                             └────────┬────────┘                     │
│                                      │                              │
│                                      ▼                              │
│                             ┌─────────────────┐                     │
│                             │ Generate Tokens │                     │
│                             │ - Access (15m)  │                     │
│                             │ - Refresh (7d)  │                     │
│                             └────────┬────────┘                     │
│                                      │                              │
│  ┌─────────┐                         │                              │
│  │ Client  │◄── {accessToken, ───────┘                              │
│  │         │     refreshToken}                                      │
│  └─────────┘                                                        │
│                                                                      │
│  2. AUTHENTICATED REQUEST                                           │
│  ┌─────────┐                    ┌─────────┐                         │
│  │ Client  │─── GET /api/... ──►│ Backend │                         │
│  │         │ Authorization:     │         │                         │
│  │         │ Bearer {token}     │         │                         │
│  └─────────┘                    └────┬────┘                         │
│                                      │                              │
│                                      ▼                              │
│                             ┌─────────────────┐                     │
│                             │  JwtAuthGuard   │                     │
│                             │  - Verify token │                     │
│                             │  - Check expiry │                     │
│                             └────────┬────────┘                     │
│                                      │                              │
│                                      ▼                              │
│                             ┌─────────────────┐                     │
│                             │   RolesGuard    │                     │
│                             │   - Check role  │                     │
│                             └────────┬────────┘                     │
│                                      │                              │
│                                      ▼                              │
│                             ┌─────────────────┐                     │
│                             │ Execute Handler │                     │
│                             └─────────────────┘                     │
│                                                                      │
│  3. TOKEN REFRESH                                                   │
│  ┌─────────┐                    ┌─────────┐                         │
│  │ Client  │─ POST /refresh ───►│ Backend │                         │
│  │         │ {refreshToken}     │         │                         │
│  └─────────┘                    └────┬────┘                         │
│                                      │                              │
│                                      ▼                              │
│                             ┌─────────────────┐                     │
│                             │ Validate Refresh│                     │
│                             │ Issue New Pair  │                     │
│                             └─────────────────┘                     │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 8.2 Rôles et Permissions

```
┌─────────────────────────────────────────────────────────────────┐
│                       Role Hierarchy                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│                        ┌─────────┐                              │
│                        │  Admin  │                              │
│                        │ (Full)  │                              │
│                        └────┬────┘                              │
│                             │                                    │
│              ┌──────────────┼──────────────┐                    │
│              │              │              │                    │
│              ▼              ▼              ▼                    │
│       ┌──────────┐   ┌──────────┐   ┌──────────┐              │
│       │Supervisor│   │  Agent   │   │  Viewer  │              │
│       │(Team Mgmt│   │ (Convers)│   │(Read Only│              │
│       └──────────┘   └──────────┘   └──────────┘              │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│  Permissions Matrix:                                            │
│                                                                  │
│  Resource          Admin   Supervisor   Agent   Viewer          │
│  ─────────────────────────────────────────────────────          │
│  Users              CRUD      R           -       R             │
│  Organizations      CRUD      R           -       R             │
│  Conversations      CRUD     CRUD        CRU      R             │
│  Agents             CRUD     CRUD        R        R             │
│  Workflows          CRUD     CRUD         R       R             │
│  Documents          CRUD     CRUD        CRU      R             │
│  Voice Calls        CRUD     CRUD        CRU      R             │
│  Reports            CRUD     CRUD         R       R             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Intégrations Externes

### 9.1 Vue d'ensemble des intégrations

```
┌─────────────────────────────────────────────────────────────────────┐
│                      External Integrations                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                         ┌─────────────────┐                         │
│                         │    M3Flow       │                         │
│                         │    Backend      │                         │
│                         └────────┬────────┘                         │
│                                  │                                   │
│    ┌─────────────────────────────┼─────────────────────────────┐    │
│    │              │              │              │               │    │
│    ▼              ▼              ▼              ▼               ▼    │
│ ┌──────┐    ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌────────┐│
│ │Twilio│    │  Vonage  │   │  OpenAI  │   │ElevenLabs│   │Pinecone││
│ │      │    │          │   │          │   │          │   │        ││
│ │Voice │    │  Voice   │   │   LLM    │   │   TTS    │   │ Vector ││
│ │ SMS  │    │   SMS    │   │Embeddings│   │  Voice   │   │   DB   ││
│ └──────┘    └──────────┘   └──────────┘   └──────────┘   └────────┘│
│                                                                      │
│    ┌─────────────────────────────────────────────────────────┐      │
│    │              │              │              │             │      │
│    ▼              ▼              ▼              ▼             ▼      │
│ ┌──────┐    ┌──────────┐   ┌──────────┐   ┌──────────┐  ┌────────┐ │
│ │Redis │    │PostgreSQL│   │FreeSWITCH│   │  Sentry  │  │Mailhog │ │
│ │      │    │          │   │          │   │          │  │(SMTP)  │ │
│ │Cache │    │ Database │   │   PBX    │   │Monitoring│  │ Email  │ │
│ │Queue │    │   ORM    │   │  SIP     │   │  Errors  │  │        │ │
│ └──────┘    └──────────┘   └──────────┘   └──────────┘  └────────┘ │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 9.2 Configuration des intégrations

| Service | Variables d'environnement | Usage |
|---------|---------------------------|-------|
| **Twilio** | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Voice, SMS |
| **Vonage** | `VONAGE_API_KEY`, `VONAGE_API_SECRET`, `VONAGE_APPLICATION_ID` | Voice, SMS, Verify |
| **OpenAI** | `OPENAI_API_KEY` | LLM, Embeddings |
| **ElevenLabs** | `ELEVENLABS_API_KEY` | Text-to-Speech |
| **Pinecone** | `PINECONE_API_KEY`, `PINECONE_ENVIRONMENT` | Vector Database |
| **Redis** | `REDIS_URL` | Cache, Sessions |
| **PostgreSQL** | `DATABASE_URL` | Primary Database |
| **Sentry** | `SENTRY_DSN` | Error Monitoring |

---

## 10. Flux de Données Principaux

### 10.1 Flux de Conversation Chat

```
┌─────────────────────────────────────────────────────────────────────┐
│                    Chat Conversation Flow                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1. User sends message                                              │
│  ┌────────┐                                                         │
│  │ Client │─── WebSocket: send_message ──────────────────┐         │
│  └────────┘                                              │         │
│                                                          ▼         │
│                                               ┌─────────────────┐  │
│  2. Message processing                        │ Conversations   │  │
│  ┌─────────────────────────────────────────┐ │    Gateway      │  │
│  │ a) Save message to DB (Prisma)          │◄┤                 │  │
│  │ b) If AI agent:                         │ └─────────────────┘  │
│  │    - Get context (ContextService)       │                      │
│  │    - RAG lookup (KnowledgeService)      │                      │
│  │    - Generate response (OpenAI)         │                      │
│  │ c) If Human agent:                      │                      │
│  │    - Route to agent                     │                      │
│  │    - Notify via WebSocket               │                      │
│  └─────────────────────────────────────────┘                      │
│                          │                                         │
│                          ▼                                         │
│  3. Broadcast response                                             │
│  ┌────────────────────────────────────────┐                       │
│  │ WebSocket: new_message to all          │                       │
│  │ participants in room                   │                       │
│  └────────────────────────────────────────┘                       │
│                          │                                         │
│                          ▼                                         │
│  ┌────────┐    ┌────────┐    ┌────────┐                          │
│  │ Client │    │ Agent  │    │ Admin  │                          │
│  │  (User)│    │ (Human)│    │ (Monit)│                          │
│  └────────┘    └────────┘    └────────┘                          │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

### 10.2 Flux d'appel vocal

```
┌─────────────────────────────────────────────────────────────────────┐
│                      Voice Call Flow                                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  INBOUND CALL:                                                      │
│  ┌────────┐     ┌────────────┐     ┌─────────────┐                 │
│  │  PSTN  │────►│  Provider  │────►│   Webhook   │                 │
│  │ Caller │     │(Twilio/etc)│     │  /webhooks  │                 │
│  └────────┘     └────────────┘     └──────┬──────┘                 │
│                                           │                         │
│                                           ▼                         │
│                                  ┌─────────────────┐               │
│                                  │VoiceCallsService│               │
│                                  │ handleIncoming  │               │
│                                  └────────┬────────┘               │
│                                           │                         │
│                        ┌──────────────────┼──────────────────┐     │
│                        │                  │                  │     │
│                        ▼                  ▼                  ▼     │
│                   ┌─────────┐       ┌─────────┐       ┌─────────┐ │
│                   │Create DB│       │CRM Look │       │  Route  │ │
│                   │VoiceCall│       │   up    │       │  Call   │ │
│                   └─────────┘       └─────────┘       └────┬────┘ │
│                                                            │      │
│                                          ┌─────────────────┴───┐  │
│                                          │                     │  │
│                                          ▼                     ▼  │
│                                    ┌──────────┐         ┌──────────┐
│                                    │  Queue   │         │  Direct  │
│                                    │          │         │  Agent   │
│                                    └────┬─────┘         └────┬─────┘
│                                         │                    │     │
│                                         ▼                    ▼     │
│                                  ┌───────────────────────────────┐│
│                                  │   WebSocket: call_incoming    ││
│                                  │   → Agent Dashboard           ││
│                                  └───────────────────────────────┘│
│                                                                    │
│  OUTBOUND CALL:                                                   │
│  ┌────────┐     ┌─────────────────┐     ┌────────────┐           │
│  │ Agent  │────►│OutboundCalls    │────►│  Provider  │──► PSTN  │
│  │Dashboard│     │    Service      │     │    API     │           │
│  └────────┘     └─────────────────┘     └────────────┘           │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## 11. Déploiement

### 11.1 Architecture Docker

```yaml
# docker-compose.yml
services:
  postgres:      # PostgreSQL 15 - Database
    port: 5432

  redis:         # Redis Alpine - Cache/Sessions
    port: 6379

  api:           # NestJS Backend
    port: 3010
    depends_on: [postgres, redis]

  mailhog:       # Email Testing (Dev)
    port: 1025 (SMTP), 8025 (Web UI)

  adminer:       # Database Admin UI
    port: 8080
```

### 11.2 Environnements

| Environnement | Base de données | Cache | Config |
|---------------|-----------------|-------|--------|
| Development | SQLite (local) | Redis (Docker) | `.env.development` |
| Docker Dev | PostgreSQL (Docker) | Redis (Docker) | `.env.docker.dev` |
| Staging | PostgreSQL (Cloud) | Redis (Cloud) | `.env.staging` |
| Production | PostgreSQL (Cloud) | Redis (Cloud) | `.env.production` |

### 11.3 Scripts de déploiement

```bash
# Développement
npm run start:dev        # Backend avec hot-reload
npm run dev              # Frontend Vite

# Docker
docker-compose up -d     # Démarrer tous les services
docker-compose logs -f   # Voir les logs

# Production
npm run build           # Build production
npm run start:prod      # Démarrer en production
npx prisma migrate deploy  # Appliquer migrations
```

---

## 12. Sécurité

### 12.1 Mesures de sécurité

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Security Layers                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Layer 1: Network                                                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ - HTTPS/TLS 1.3 for all connections                         │   │
│  │ - WSS for WebSocket connections                             │   │
│  │ - CORS restricted to allowed origins                        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  Layer 2: Application                                               │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ - JWT Authentication (short-lived access tokens)            │   │
│  │ - Refresh token rotation                                    │   │
│  │ - Rate limiting (ThrottlerGuard)                           │   │
│  │ - Helmet security headers                                   │   │
│  │ - Input validation (class-validator)                        │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  Layer 3: Data                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ - Password hashing (bcrypt)                                 │   │
│  │ - Parameterized queries (Prisma ORM)                        │   │
│  │ - Sensitive data encryption                                 │   │
│  │ - Audit logging                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  Layer 4: Infrastructure                                            │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ - Environment variable secrets                              │   │
│  │ - Docker network isolation                                  │   │
│  │ - Database connection pooling                               │   │
│  │ - Redis authentication                                      │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 12.2 Rate Limiting

```typescript
// Configuration globale
ThrottlerModule.forRoot({
  throttlers: [{
    ttl: 60,                    // Fenêtre de 60 secondes
    limit: 100,                 // 100 requêtes max (prod)
    // limit: 1000              // 1000 en développement
  }]
})
```

---

## 13. Scalabilité

### 13.1 Points de scalabilité

```
┌─────────────────────────────────────────────────────────────────────┐
│                      Scalability Architecture                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                    Load Balancer                                    │
│                         │                                            │
│         ┌───────────────┼───────────────┐                           │
│         │               │               │                           │
│         ▼               ▼               ▼                           │
│    ┌─────────┐    ┌─────────┐    ┌─────────┐                       │
│    │ API #1  │    │ API #2  │    │ API #N  │  ← Horizontal Scale   │
│    └────┬────┘    └────┬────┘    └────┬────┘                       │
│         │              │              │                             │
│         └──────────────┼──────────────┘                             │
│                        │                                            │
│         ┌──────────────┼──────────────┐                            │
│         │              │              │                            │
│         ▼              ▼              ▼                            │
│    ┌─────────┐   ┌──────────┐   ┌─────────┐                       │
│    │  Redis  │   │PostgreSQL│   │ Vector  │                       │
│    │ Cluster │   │ Primary  │   │   DB    │                       │
│    └─────────┘   │ + Replica│   └─────────┘                       │
│                  └──────────┘                                      │
│                                                                    │
├────────────────────────────────────────────────────────────────────┤
│  Scaling Strategies:                                               │
│                                                                    │
│  1. Horizontal API Scaling                                         │
│     - Stateless API servers                                        │
│     - Session storage in Redis                                     │
│     - WebSocket sticky sessions                                    │
│                                                                    │
│  2. Database Scaling                                               │
│     - Read replicas for queries                                    │
│     - Connection pooling (PgBouncer)                              │
│     - Partitioning for large tables                               │
│                                                                    │
│  3. Cache Layer                                                    │
│     - Redis Cluster for high availability                         │
│     - Cache-aside pattern                                          │
│     - TTL-based invalidation                                       │
│                                                                    │
│  4. Async Processing                                               │
│     - Message queues (Redis/Bull)                                  │
│     - Background workers                                           │
│     - Event-driven architecture                                    │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

---

## 14. Monitoring & Observabilité

### 14.1 Stack de monitoring

| Composant | Outil | Usage |
|-----------|-------|-------|
| Error Tracking | Sentry | Exceptions, stack traces |
| Logging | Winston/NestJS Logger | Application logs |
| Metrics | (À configurer) | Performance metrics |
| APM | (À configurer) | Application performance |
| Health Checks | `/api/v1/health` | Service status |

### 14.2 Endpoints de santé

```
GET /api/v1/health
→ { status: 'ok', timestamp: '...' }

GET /api/v1/freeswitch/health
→ { status: 'ok', integrations: {...} }
```

---

## 15. Documentation Associée

| Document | Chemin | Description |
|----------|--------|-------------|
| Backend | `docs/backend.md` | Documentation complète NestJS |
| Frontend | `docs/frontend.md` | Documentation React/Vite |
| API | `docs/api.md` | Référence API REST + WebSocket |
| Database | `docs/database.md` | Schéma Prisma, modèles, relations |
| Swagger | `/api/docs` | Documentation API interactive |

---

## 16. Références

### Technologies principales
- [NestJS Documentation](https://docs.nestjs.com/)
- [React Documentation](https://react.dev/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Socket.io Documentation](https://socket.io/docs/)

### Services externes
- [Twilio API](https://www.twilio.com/docs/)
- [Vonage API](https://developer.vonage.com/)
- [OpenAI API](https://platform.openai.com/docs/)
- [ElevenLabs API](https://docs.elevenlabs.io/)
- [Pinecone Documentation](https://docs.pinecone.io/)

---

Ce document fournit une vue complète de l'architecture M3Flow. Pour plus de détails sur chaque composant, consultez la documentation spécifique dans le dossier `docs/`.
