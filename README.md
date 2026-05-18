# M3Flow

**Plateforme de Support Client Multi-Canal**

M3Flow est une solution complète de gestion des interactions clients combinant chat, voix et email. Elle intègre des agents IA, un système de téléphonie VoIP multi-provider, et une base de connaissances RAG pour des réponses intelligentes.

---

## Fonctionnalités

### Communication Multi-Canal
- **Chat en temps réel** - Conversations textuelles avec support WebSocket
- **Voix/VoIP** - Appels entrants/sortants via Twilio, Vonage ou FreeSWITCH
- **WebRTC** - Softphone intégré dans le navigateur
- **SMS** - Notifications et conversations SMS

### Agents Intelligents
- **Agents IA** - Réponses automatisées via OpenAI/Claude
- **Agents Hybrides** - Combinaison IA + intervention humaine
- **Agents Humains** - Interface agent avec softphone intégré
- **Transfert intelligent** - Escalade automatique vers agents humains

### Base de Connaissances (RAG)
- **Indexation de documents** - PDF, Word, texte, web
- **Recherche sémantique** - Via embeddings OpenAI + Pinecone
- **Réponses augmentées** - Contexte pertinent pour l'IA

### Gestion & Monitoring
- **Dashboard Admin** - Gestion utilisateurs, organisations, configuration
- **Dashboard Supervisor** - Monitoring équipe, métriques, campagnes
- **Dashboard Agent** - Conversations, appels, knowledge base
- **Analytics** - Statistiques appels, satisfaction, performance

### Automatisation
- **Workflows** - Automatisation des processus métier
- **Campagnes** - Appels sortants automatisés
- **Intégrations** - Webhooks et API extensibles

---

## Stack Technique

### Frontend
| Technologie | Usage |
|-------------|-------|
| React 18 | Framework UI |
| TypeScript | Typage statique |
| Vite | Build & Dev Server |
| TailwindCSS | Styling |
| shadcn/ui | Composants UI |
| React Query | State management serveur |
| Socket.io Client | Temps réel |
| WebRTC | Appels navigateur |

### Backend
| Technologie | Usage |
|-------------|-------|
| NestJS 10+ | Framework API |
| TypeScript | Typage statique |
| Prisma | ORM |
| PostgreSQL | Base de données |
| Redis | Cache & Sessions |
| Socket.io | WebSocket Server |
| Passport/JWT | Authentification |

### Intégrations
| Service | Usage |
|---------|-------|
| Twilio | VoIP, SMS |
| Vonage | VoIP, SMS, Verify |
| FreeSWITCH | PBX On-Premise |
| OpenAI | LLM, Embeddings |
| ElevenLabs | Text-to-Speech |
| Pinecone | Vector Database |

---

## Installation

### Prérequis

- **Node.js** 18+
- **npm** ou **yarn**
- **Docker** & **Docker Compose** (recommandé)
- **PostgreSQL** 15+ (ou Docker)
- **Redis** (ou Docker)

### 1. Cloner le repository

```bash
git clone <repository-url>
cd m3flow
```

### 2. Installation Backend

```bash
cd backend

# Installer les dépendances
npm install

# Copier et configurer l'environnement
cp .env.example .env.development

# Générer le client Prisma
npm run prisma:generate

# Appliquer les migrations
npm run migrate:dev

# (Optionnel) Seed la base de données
npm run db:seed:dev
```

### 3. Installation Frontend

```bash
cd frontend

# Installer les dépendances
npm install
```

### 4. Installation via Docker (Alternative)

```bash
cd backend

# Démarrer tous les services
docker-compose up -d

# Vérifier les logs
docker-compose logs -f
```

---

## Configuration

### Variables d'environnement Backend

Créer/modifier `.env.development` dans `/backend`:

```env
# Application
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5173

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/m3flow?schema=public"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-secret-key"
JWT_REFRESH_SECRET="your-refresh-secret"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# VoIP Providers (optionnel)
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
VONAGE_API_KEY="your-vonage-key"
VONAGE_API_SECRET="your-vonage-secret"

# AI Services (optionnel)
OPENAI_API_KEY="your-openai-key"
PINECONE_API_KEY="your-pinecone-key"
```

### Variables d'environnement Frontend

Créer `.env` dans `/frontend`:

```env
VITE_API_URL=http://localhost:3001/api/v1
VITE_WS_URL=http://localhost:3001
```

---

## Démarrage

### Mode Développement

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Accès
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api/v1
- **Swagger Docs**: http://localhost:3001/api/docs
- **Prisma Studio**: `npm run prisma:studio:dev`

### Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@exemple.com | admin123 |
| Supervisor | supervisor@exemple.com | super123 |
| Agent | agent@exemple.com | agent123 |

---

## Scripts Disponibles

### Backend (`/backend`)

```bash
# Développement
npm run start:dev          # Démarrer avec hot-reload
npm run start:debug        # Démarrer en mode debug

# Build & Production
npm run build              # Build production
npm run start:prod         # Démarrer en production

# Base de données
npm run migrate:dev        # Appliquer migrations (dev)
npm run migrate:prod       # Appliquer migrations (prod)
npm run prisma:studio:dev  # Ouvrir Prisma Studio
npm run db:seed:dev        # Seed base de données
npm run db:reset:dev       # Reset complet (dev)

# Tests
npm run test               # Tests unitaires
npm run test:e2e           # Tests end-to-end
npm run test:cov           # Couverture de code

# Docker
npm run docker:up          # Démarrer services Docker
npm run docker:down        # Arrêter services Docker
npm run docker:logs        # Voir les logs

# Qualité
npm run lint               # ESLint
npm run format             # Prettier
```

### Frontend (`/frontend`)

```bash
npm run dev                # Serveur de développement
npm run build              # Build production
npm run preview            # Preview build production
npm run lint               # ESLint
```

---

## Architecture

```
m3flow/
├── backend/                    # API NestJS
│   ├── src/
│   │   ├── auth/              # Authentification JWT
│   │   ├── users/             # Gestion utilisateurs
│   │   ├── organizations/     # Multi-tenancy
│   │   ├── conversations/     # Chat & Voice
│   │   ├── documents/         # Gestion documents
│   │   ├── workflows/         # Automatisation
│   │   ├── rag/               # RAG System
│   │   ├── vonage/            # Intégration Vonage
│   │   ├── freeswitch/        # Intégration FreeSWITCH
│   │   └── database/          # Prisma Module
│   ├── prisma/
│   │   └── schema.prisma      # Schéma base de données
│   └── docker-compose.yml
│
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── pages/             # Pages par rôle
│   │   │   ├── admin/         # Dashboard Admin
│   │   │   ├── supervisor/    # Dashboard Supervisor
│   │   │   └── agent/         # Dashboard Agent
│   │   ├── components/        # Composants React
│   │   ├── hooks/             # Custom Hooks
│   │   ├── services/          # API & WebSocket
│   │   └── types/             # Types TypeScript
│   └── vite.config.ts
│
└── docs/                       # Documentation
    ├── architecture.md        # Architecture globale
    ├── backend.md             # Documentation backend
    ├── frontend.md            # Documentation frontend
    ├── api.md                 # Référence API
    └── database.md            # Schéma base de données
```

---

## API

### Endpoints principaux

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/v1/auth/login` | Connexion |
| POST | `/api/v1/auth/register` | Inscription |
| GET | `/api/v1/users/me` | Profil utilisateur |
| GET | `/api/v1/conversations` | Liste conversations |
| POST | `/api/v1/conversations` | Créer conversation |
| GET | `/api/v1/agents` | Liste agents |
| POST | `/api/v1/voice/calls` | Initier appel |
| GET | `/api/v1/rag/query` | Requête RAG |

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join_conversation` | Client → Server | Rejoindre conversation |
| `send_message` | Client → Server | Envoyer message |
| `new_message` | Server → Client | Nouveau message |
| `call_incoming` | Server → Client | Appel entrant |
| `agent_status_change` | Server → Client | Changement statut |

Documentation complète: [docs/api.md](docs/api.md) ou http://localhost:3001/api/docs

---

## Documentation

| Document | Description |
|----------|-------------|
| [Architecture](docs/architecture.md) | Vue globale du système |
| [Backend](docs/backend.md) | Documentation NestJS complète |
| [Frontend](docs/frontend.md) | Documentation React complète |
| [API](docs/api.md) | Référence API REST & WebSocket |
| [Database](docs/database.md) | Schéma Prisma & modèles |

---

## Tests

### Backend

```bash
cd backend

# Tests unitaires
npm run test

# Tests avec watch
npm run test:watch

# Tests E2E
npm run test:e2e

# Couverture
npm run test:cov
```

### Frontend

```bash
cd frontend

# Linting
npm run lint
```

---

## Déploiement

### Docker Production

```bash
cd backend

# Build et démarrer
docker-compose -f docker-compose.yml up -d --build

# Appliquer migrations
docker-compose exec api npx prisma migrate deploy
```

### Variables Production

```env
NODE_ENV=production
DATABASE_URL="postgresql://..."
REDIS_URL="redis://..."
JWT_SECRET="strong-production-secret"
FRONTEND_URL="https://app.example.com"
```

### Services Docker

| Service | Port | Description |
|---------|------|-------------|
| api | 3010 | Backend NestJS |
| postgres | 5432 | PostgreSQL |
| redis | 6379 | Redis |
| adminer | 8080 | DB Admin UI |
| mailhog | 8025 | Email Testing |

---

## Contribution

1. Fork le repository
2. Créer une branche feature (`git checkout -b feature/ma-feature`)
3. Commit les changements (`git commit -m 'Add ma feature'`)
4. Push la branche (`git push origin feature/ma-feature`)
5. Ouvrir une Pull Request

### Standards de code

- **ESLint** + **Prettier** pour le formatting
- **TypeScript** strict mode
- **Commits** conventionnels (feat, fix, docs, etc.)
- **Tests** pour les nouvelles fonctionnalités

---

## Troubleshooting

### Erreur de connexion base de données

```bash
# Vérifier que PostgreSQL est démarré
docker-compose ps

# Vérifier les logs
docker-compose logs postgres
```

### Erreur CORS

Vérifier que `FRONTEND_URL` dans le backend correspond à l'URL du frontend.

### WebSocket ne se connecte pas

```bash
# Vérifier que le backend est accessible
curl http://localhost:3001/api/v1/health
```

### Prisma erreurs

```bash
# Régénérer le client
npm run prisma:generate

# Reset la base (dev uniquement)
npm run db:reset:dev
```

---

## Licence

Ce projet est sous licence privée. Tous droits réservés.

---

## Support

Pour toute question ou problème:
- Consulter la [documentation](docs/)
- Ouvrir une issue sur le repository
