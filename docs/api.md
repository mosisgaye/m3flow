# M3Flow API - Documentation Compl\u00e8te

## Table des Mati\u00e8res

1. [Vue d'Ensemble](#1-vue-densemble)
2. [Base URL et Versioning](#2-base-url-et-versioning)
3. [Authentification](#3-authentification)
4. [Format des Requ\u00eates/R\u00e9ponses](#4-format-des-requ\u00eatesreponses)
5. [Codes d'Erreur](#5-codes-derreur)
6. [Endpoints REST](#6-endpoints-rest)
   - [Auth](#61-auth)
   - [Users](#62-users)
   - [Organizations](#63-organizations)
   - [Conversations](#64-conversations)
   - [Agents](#65-agents)
   - [RAG / Knowledge Base](#66-rag--knowledge-base)
   - [Workflows](#67-workflows)
   - [Documents](#68-documents)
   - [Voice / Calls](#69-voice--calls)
   - [Context](#610-context)
7. [Webhooks](#7-webhooks)
8. [WebSocket API](#8-websocket-api)
9. [Rate Limiting](#9-rate-limiting)
10. [Exemples d'Int\u00e9gration](#10-exemples-dint\u00e9gration)

---

## 1. Vue d'Ensemble

L'API M3Flow est une API RESTful qui permet de g\u00e9rer :

- **Authentification** : JWT avec refresh tokens
- **Utilisateurs** : Gestion des profils et permissions
- **Organisations** : Multi-tenant avec invitations
- **Conversations** : Support multi-canal (chat, t\u00e9l\u00e9phone, email, SMS, WhatsApp)
- **Agents** : Agents IA, humains et hybrides
- **Knowledge Base** : RAG avec embeddings vectoriels
- **Workflows** : Automatisation des processus
- **Voice** : Int\u00e9gration VoIP (Twilio, Vonage, FreeSwitch)
- **Documents** : Gestion documentaire avec versioning

---

## 2. Base URL et Versioning

### Production
```
https://api.m3flow.com/api/v1
```

### D\u00e9veloppement
```
http://localhost:3010/api/v1
```

### WebSocket
```
wss://api.m3flow.com/socket.io
ws://localhost:3010/socket.io
```

### Swagger Documentation
```
https://api.m3flow.com/api/docs
http://localhost:3010/api/docs
```

---

## 3. Authentification

### 3.1 Sch\u00e9ma d'Authentification

L'API utilise JWT (JSON Web Tokens) avec un syst\u00e8me de refresh tokens.

```
Authorization: Bearer <access_token>
```

### 3.2 Flux d'Authentification

```
1. POST /auth/login ou /auth/register
   \u2193
2. R\u00e9ponse: { accessToken, refreshToken, user, csrfToken }
   \u2193
3. Stocker les tokens c\u00f4t\u00e9 client
   \u2193
4. Utiliser accessToken pour chaque requ\u00eate
   \u2193
5. Si 401, appeler POST /auth/refresh avec refreshToken
   \u2193
6. Obtenir nouveau accessToken
```

### 3.3 Dur\u00e9e de Validit\u00e9

| Token | Dur\u00e9e |
|-------|--------|
| Access Token | 15 minutes |
| Refresh Token | 7 jours |

### 3.4 Headers Requis

```http
Content-Type: application/json
Authorization: Bearer <token>
X-CSRF-Token: <csrf_token>  # Pour mutations sensibles
```

---

## 4. Format des Requ\u00eates/R\u00e9ponses

### 4.1 Requ\u00eates

- **Content-Type**: `application/json` (par d\u00e9faut)
- **Content-Type**: `multipart/form-data` (pour uploads)

### 4.2 R\u00e9ponses Succ\u00e8s

```json
{
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### 4.3 R\u00e9ponses Erreur

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "details": [
    {
      "field": "email",
      "message": "Please enter a valid email address"
    }
  ]
}
```

---

## 5. Codes d'Erreur

| Code | Signification |
|------|---------------|
| 200 | OK - Requ\u00eate r\u00e9ussie |
| 201 | Created - Ressource cr\u00e9\u00e9e |
| 204 | No Content - Suppression r\u00e9ussie |
| 400 | Bad Request - Donn\u00e9es invalides |
| 401 | Unauthorized - Token manquant/invalide |
| 403 | Forbidden - Acc\u00e8s refus\u00e9 |
| 404 | Not Found - Ressource introuvable |
| 409 | Conflict - Conflit (ex: email d\u00e9j\u00e0 utilis\u00e9) |
| 422 | Unprocessable Entity - Validation \u00e9chou\u00e9e |
| 429 | Too Many Requests - Rate limit atteint |
| 500 | Internal Server Error - Erreur serveur |
| 503 | Service Unavailable - Service externe indisponible |

---

## 6. Endpoints REST

### 6.1 Auth

#### POST /auth/register
Cr\u00e9er un nouveau compte utilisateur.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "organizationId": "uuid",      // optionnel
  "organizationName": "My Org"   // optionnel, cr\u00e9e une nouvelle org
}
```

**Validation:**
- `email`: Email valide, requis
- `password`: Min 8 caract\u00e8res, 1 majuscule, 1 minuscule, 1 chiffre

**Response (201):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "user",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "csrfToken": "token..."
}
```

---

#### POST /auth/login
Authentifier un utilisateur existant.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "admin"
  },
  "csrfToken": "token..."
}
```

---

#### POST /auth/refresh
Rafra\u00eechir l'access token.

**Headers:**
```http
Authorization: Bearer <refresh_token>
```

**Response (200):**
```json
{
  "accessToken": "new_access_token...",
  "refreshToken": "new_refresh_token...",
  "csrfToken": "new_csrf_token..."
}
```

---

#### GET /auth/me
R\u00e9cup\u00e9rer le profil de l'utilisateur connect\u00e9.

**Response (200):**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "admin",
  "organizationId": "org-uuid",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

#### POST /auth/logout
D\u00e9connecter l'utilisateur (invalide le token).

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

#### POST /auth/forgot-password
Demander une r\u00e9initialisation de mot de passe.

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "message": "Password reset email sent"
}
```

---

#### POST /auth/reset-password
R\u00e9initialiser le mot de passe avec le token re\u00e7u par email.

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "password": "NewSecurePass123"
}
```

**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```

---

#### GET /auth/csrf-token
Obtenir un nouveau token CSRF.

**Response (200):**
```json
{
  "csrfToken": "csrf_token_value"
}
```

---

### 6.2 Users

#### GET /users/me
R\u00e9cup\u00e9rer le profil complet de l'utilisateur connect\u00e9.

**Response (200):**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "admin",
  "avatarUrl": "/uploads/avatars/user-avatar.jpg",
  "preferences": {
    "theme": "dark",
    "language": "fr",
    "notifications": true
  },
  "organization": {
    "id": "org-uuid",
    "name": "My Organization"
  }
}
```

---

#### PUT /users/profile
Mettre \u00e0 jour le profil utilisateur.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "preferences": {
    "theme": "light",
    "language": "en"
  }
}
```

**Response (200):**
```json
{
  "id": "uuid",
  "firstName": "John",
  "lastName": "Smith",
  "updatedAt": "2024-01-15T12:00:00Z"
}
```

---

#### POST /users/change-password
Changer le mot de passe.

**Request Body:**
```json
{
  "currentPassword": "OldPass123",
  "newPassword": "NewSecurePass456"
}
```

**Response (200):**
```json
{
  "message": "Password changed successfully"
}
```

---

#### POST /users/avatar
Uploader un avatar.

**Request:**
```http
Content-Type: multipart/form-data

avatar: <file>
```

**Response (200):**
```json
{
  "avatarUrl": "/uploads/avatars/user-uuid-timestamp.jpg"
}
```

---

### 6.3 Organizations

#### POST /organizations
Cr\u00e9er une nouvelle organisation.

**Request Body:**
```json
{
  "name": "My Company",
  "description": "Description of my company",
  "settings": {
    "defaultLanguage": "fr",
    "timezone": "Europe/Paris"
  }
}
```

**Response (201):**
```json
{
  "id": "org-uuid",
  "name": "My Company",
  "ownerId": "user-uuid",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

#### GET /organizations
Lister toutes les organisations (Admin uniquement).

**Response (200):**
```json
{
  "data": [
    {
      "id": "org-uuid",
      "name": "Company A",
      "membersCount": 15,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "meta": {
    "total": 10,
    "page": 1
  }
}
```

---

#### GET /organizations/:id
R\u00e9cup\u00e9rer une organisation par ID.

**Response (200):**
```json
{
  "id": "org-uuid",
  "name": "My Company",
  "description": "...",
  "owner": {
    "id": "user-uuid",
    "email": "owner@company.com"
  },
  "members": [
    {
      "id": "member-uuid",
      "email": "member@company.com",
      "role": "member"
    }
  ],
  "settings": { ... }
}
```

---

#### PATCH /organizations/:id
Mettre \u00e0 jour une organisation.

**Request Body:**
```json
{
  "name": "Updated Company Name",
  "settings": {
    "allowPublicWorkspaces": true
  }
}
```

---

#### DELETE /organizations/:id
Supprimer une organisation.

**Response (204):** No Content

---

#### POST /organizations/:id/invite
Inviter un membre \u00e0 l'organisation.

**Request Body:**
```json
{
  "email": "newmember@example.com",
  "role": "member"
}
```

**Response (200):**
```json
{
  "message": "Invitation sent",
  "invitationToken": "invite-token"
}
```

---

#### POST /organizations/join
Accepter une invitation.

**Request Body:**
```json
{
  "token": "invitation-token"
}
```

---

#### POST /organizations/:id/leave
Quitter une organisation.

**Response (200):**
```json
{
  "message": "Left organization successfully"
}
```

---

#### PATCH /organizations/:id/members/:memberId/role
Modifier le r\u00f4le d'un membre.

**Request Body:**
```json
{
  "role": "admin"
}
```

---

### 6.4 Conversations

#### POST /conversations
Cr\u00e9er une nouvelle conversation.

**Request Body:**
```json
{
  "workspaceId": "workspace-uuid",
  "agentId": "agent-uuid",           // optionnel
  "title": "Support Request #123",   // optionnel
  "metadata": {
    "source": "web",
    "customerId": "cust-123"
  },
  "tags": ["support", "billing"],
  "contextData": {                   // optionnel
    "customerTier": "premium"
  }
}
```

**Response (201):**
```json
{
  "id": "conv-uuid",
  "workspaceId": "workspace-uuid",
  "agentId": "agent-uuid",
  "status": "open",
  "createdAt": "2024-01-15T10:30:00Z",
  "context": {
    "contextId": "ctx-uuid"
  }
}
```

---

#### POST /conversations/from-call/:callId
Cr\u00e9er une conversation \u00e0 partir d'un appel avec transfert de contexte.

**Path Parameters:**
- `callId`: ID de l'appel source

**Request Body:**
```json
{
  "workspaceId": "workspace-uuid",
  "agentId": "agent-uuid"
}
```

---

#### GET /conversations
Lister les conversations d'un workspace.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| workspaceId | string | **Requis** - ID du workspace |
| status | string | Filtrer par statut (open, closed, pending) |
| agentId | string | Filtrer par agent assign\u00e9 |
| page | number | Num\u00e9ro de page (d\u00e9faut: 1) |
| limit | number | \u00c9l\u00e9ments par page (d\u00e9faut: 20) |

**Response (200):**
```json
{
  "data": [
    {
      "id": "conv-uuid",
      "title": "Support Request",
      "status": "open",
      "lastMessage": {
        "content": "Hello, I need help...",
        "createdAt": "2024-01-15T11:00:00Z"
      },
      "agent": {
        "id": "agent-uuid",
        "name": "Support Bot"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "meta": {
    "total": 150,
    "page": 1,
    "limit": 20,
    "totalPages": 8
  }
}
```

---

#### GET /conversations/stats
Statistiques des conversations.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| workspaceId | string | **Requis** - ID du workspace |
| period | string | P\u00e9riode (day, week, month) |

**Response (200):**
```json
{
  "total": 500,
  "open": 45,
  "closed": 420,
  "pending": 35,
  "averageResponseTime": 120,
  "averageResolutionTime": 3600,
  "byChannel": {
    "chat": 300,
    "phone": 150,
    "email": 50
  }
}
```

---

#### GET /conversations/:id
R\u00e9cup\u00e9rer une conversation par ID.

**Response (200):**
```json
{
  "id": "conv-uuid",
  "workspaceId": "workspace-uuid",
  "title": "Support Request #123",
  "status": "open",
  "agent": {
    "id": "agent-uuid",
    "name": "Support Bot",
    "type": "AI"
  },
  "messages": [
    {
      "id": "msg-uuid",
      "content": "Hello!",
      "senderType": "user",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "context": {
    "contextId": "ctx-uuid",
    "variables": { ... }
  },
  "metadata": { ... },
  "tags": ["support"],
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T11:00:00Z"
}
```

---

#### PATCH /conversations/:id
Mettre \u00e0 jour une conversation.

**Request Body:**
```json
{
  "status": "closed",
  "agentId": "new-agent-uuid",
  "tags": ["resolved", "billing"],
  "metadata": {
    "resolution": "refund_issued"
  }
}
```

---

#### DELETE /conversations/:id
Supprimer une conversation.

**Response (204):** No Content

---

#### POST /conversations/:id/messages
Ajouter un message \u00e0 une conversation.

**Request Body:**
```json
{
  "content": "Hello, how can I help you?",
  "contentType": "text",
  "senderType": "agent",
  "metadata": {
    "isAutomated": false
  }
}
```

**Valeurs contentType:** `text`, `image`, `file`, `audio`, `video`, `system`
**Valeurs senderType:** `user`, `agent`, `system`, `bot`

**Response (201):**
```json
{
  "id": "msg-uuid",
  "conversationId": "conv-uuid",
  "content": "Hello, how can I help you?",
  "contentType": "text",
  "senderType": "agent",
  "createdAt": "2024-01-15T11:05:00Z"
}
```

---

#### GET /conversations/:id/messages
R\u00e9cup\u00e9rer les messages d'une conversation.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Num\u00e9ro de page |
| limit | number | Messages par page |

**Response (200):**
```json
{
  "data": [
    {
      "id": "msg-uuid",
      "content": "Hello!",
      "contentType": "text",
      "senderType": "user",
      "sender": {
        "id": "user-uuid",
        "name": "John Doe"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "meta": {
    "total": 25,
    "page": 1
  }
}
```

---

### 6.5 Agents

#### POST /agents
Cr\u00e9er un nouvel agent.

**Request Body:**
```json
{
  "workspaceId": "workspace-uuid",
  "name": "Support Bot",
  "description": "AI-powered support agent",
  "agentType": "AI",
  "isActive": true,
  "visibility": "WORKSPACE",
  "config": {
    "systemPrompt": "You are a helpful support agent...",
    "temperature": 0.7,
    "maxTokens": 1000
  },
  "knowledgeSourceIds": ["kb-uuid-1", "kb-uuid-2"]
}
```

**Valeurs agentType:** `AI`, `HUMAN`, `HYBRID`
**Valeurs visibility:** `PUBLIC`, `WORKSPACE`, `PRIVATE`

**Response (201):**
```json
{
  "id": "agent-uuid",
  "name": "Support Bot",
  "agentType": "AI",
  "isActive": true,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

#### GET /agents
Lister les agents d'un workspace.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| workspaceId | string | **Requis** - ID du workspace |
| agentType | string | Filtrer par type (AI, HUMAN, HYBRID) |
| isActive | boolean | Filtrer par statut actif |
| visibility | string | Filtrer par visibilit\u00e9 |
| search | string | Rechercher par nom/description |
| page | number | Num\u00e9ro de page |
| limit | number | \u00c9l\u00e9ments par page |

---

#### GET /agents/stats
Statistiques des agents.

**Query Parameters:**
- `workspaceId` (requis)

**Response (200):**
```json
{
  "totalAgents": 10,
  "activeAgents": 8,
  "byType": {
    "AI": 5,
    "HUMAN": 3,
    "HYBRID": 2
  },
  "averageResponseTime": 45,
  "totalConversationsHandled": 1500
}
```

---

#### GET /agents/:id
R\u00e9cup\u00e9rer un agent par ID.

---

#### PATCH /agents/:id
Mettre \u00e0 jour un agent.

---

#### DELETE /agents/:id
Supprimer un agent.

**Note:** \u00c9choue avec 409 si l'agent a des conversations actives.

---

#### POST /agents/:id/knowledge-sources/:sourceId
Ajouter une source de connaissances \u00e0 un agent.

**Query Parameters:**
- `priority` (number, optionnel): Priorit\u00e9 de la source

---

#### DELETE /agents/:id/knowledge-sources/:sourceId
Retirer une source de connaissances d'un agent.

---

### 6.6 RAG / Knowledge Base

#### POST /rag/query
Rechercher dans la base de connaissances.

**Request Body:**
```json
{
  "query": "How to reset password?",
  "knowledgeBaseId": "kb-uuid"
}
```

**Response (200):**
```json
{
  "answer": "To reset your password, follow these steps...",
  "sources": [
    {
      "documentId": "doc-uuid",
      "title": "Password Reset Guide",
      "relevanceScore": 0.95,
      "excerpt": "..."
    }
  ],
  "confidence": 0.92
}
```

---

#### GET /rag/knowledge-bases
Lister toutes les bases de connaissances.

**Response (200):**
```json
{
  "data": [
    {
      "id": "kb-uuid",
      "name": "Product Documentation",
      "description": "...",
      "documentsCount": 150,
      "lastIndexed": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

#### POST /rag/knowledge-bases
Cr\u00e9er une base de connaissances.

**Request Body:**
```json
{
  "name": "Support KB",
  "description": "Knowledge base for support team",
  "settings": {
    "chunkSize": 500,
    "chunkOverlap": 50,
    "embeddingModel": "text-embedding-3-small"
  }
}
```

---

#### GET /rag/knowledge-bases/:id
R\u00e9cup\u00e9rer une base de connaissances.

---

#### PATCH /rag/knowledge-bases/:id
Mettre \u00e0 jour une base de connaissances.

---

#### DELETE /rag/knowledge-bases/:id
Supprimer une base de connaissances.

---

#### POST /rag/knowledge-bases/:id/documents
Uploader un document dans une base de connaissances.

**Request:**
```http
Content-Type: multipart/form-data

file: <document_file>
```

**Formats support\u00e9s:** PDF, DOCX, TXT, MD, HTML

**Response (201):**
```json
{
  "id": "doc-uuid",
  "filename": "guide.pdf",
  "status": "processing",
  "chunksCount": 0,
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

#### GET /rag/knowledge-bases/:id/documents
Lister les documents d'une base.

**Query Parameters:**
- `status`: Filtrer par statut (pending, processing, indexed, failed)
- `type`: Filtrer par type de fichier

---

#### GET /rag/knowledge-bases/:id/documents/:documentId
R\u00e9cup\u00e9rer un document.

---

#### DELETE /rag/knowledge-bases/:id/documents/:documentId
Supprimer un document.

---

#### POST /rag/knowledge-bases/:id/reindex
R\u00e9indexer tous les documents d'une base.

**Response (202):**
```json
{
  "message": "Reindexing started",
  "jobId": "job-uuid"
}
```

---

### 6.7 Workflows

#### POST /workflows
Cr\u00e9er un workflow d'automatisation.

**Request Body:**
```json
{
  "name": "New Customer Welcome",
  "description": "Send welcome email to new customers",
  "isActive": true,
  "triggers": [
    {
      "triggerType": "event",
      "triggerConfig": {
        "eventType": "customer.created"
      }
    }
  ],
  "steps": [
    {
      "name": "Send Welcome Email",
      "stepOrder": 1,
      "actionType": "send_email",
      "actionConfig": {
        "template": "welcome_email",
        "to": "{{customer.email}}"
      },
      "conditionType": "always"
    }
  ]
}
```

**TriggerTypes:** `schedule`, `event`, `document`, `conversation`, `webhook`
**ActionTypes:** `send_email`, `update_document`, `create_document`, `api_call`, `update_data`, `chat_automation`, `notification`
**ConditionTypes:** `always`, `if_condition`, `switch`

---

#### GET /workflows
Lister les workflows de l'utilisateur.

---

#### GET /workflows/:id
R\u00e9cup\u00e9rer un workflow.

---

#### PATCH /workflows/:id
Mettre \u00e0 jour un workflow.

---

#### DELETE /workflows/:id
Supprimer un workflow.

---

#### POST /workflows/:id/execute
Ex\u00e9cuter un workflow manuellement.

**Request Body:**
```json
{
  "inputData": {
    "customerId": "cust-123"
  }
}
```

**Response (200):**
```json
{
  "runId": "run-uuid",
  "status": "completed",
  "steps": [
    {
      "stepName": "Send Welcome Email",
      "status": "success",
      "output": { ... }
    }
  ]
}
```

---

#### GET /workflows/:id/runs
Historique d'ex\u00e9cution d'un workflow.

---

#### PATCH /workflows/:id/toggle
Activer/d\u00e9sactiver un workflow.

**Request Body:**
```json
{
  "isActive": false
}
```

---

### 6.8 Documents

#### POST /documents
Uploader un nouveau document.

**Request:**
```http
Content-Type: multipart/form-data

file: <document_file>
title: "My Document"
category: "reports"
tags: ["quarterly", "sales"]
folderId: "folder-uuid"  (optionnel)
```

---

#### GET /documents
Lister les documents de l'utilisateur.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| category | string | Filtrer par cat\u00e9gorie |
| tag | string | Filtrer par tag |
| favorite | boolean | Documents favoris uniquement |
| archived | boolean | Documents archiv\u00e9s |
| folderId | string | Documents d'un dossier |

---

#### GET /documents/shared-with-me
Documents partag\u00e9s avec moi.

---

#### GET /documents/shared-by-me
Documents que j'ai partag\u00e9s.

---

#### GET /documents/:id
R\u00e9cup\u00e9rer un document (incr\u00e9mente le compteur de vues).

---

#### PATCH /documents/:id
Mettre \u00e0 jour un document.

---

#### DELETE /documents/:id
Supprimer/archiver un document.

**Query Parameters:**
- `permanent=true`: Suppression d\u00e9finitive (sinon archive)

---

#### GET /documents/:id/versions
Historique des versions.

---

#### POST /documents/:id/versions
Cr\u00e9er une nouvelle version.

---

#### GET /documents/:id/versions/:versionId
R\u00e9cup\u00e9rer une version sp\u00e9cifique.

---

#### POST /documents/:id/share
Partager un document.

**Request Body:**
```json
{
  "userId": "user-uuid",
  "permission": "read",
  "expiresAt": "2024-02-15T00:00:00Z"
}
```

**Permissions:** `read`, `write`, `admin`

---

#### GET /documents/:id/shares
Lister les partages d'un document.

---

#### PATCH /documents/:id/shares/:shareId
Modifier un partage.

---

#### DELETE /documents/:id/shares/:shareId
Supprimer un partage.

---

#### POST /documents/folders
Cr\u00e9er un dossier.

**Request Body:**
```json
{
  "name": "Reports 2024",
  "parentId": "parent-folder-uuid"
}
```

---

#### GET /documents/folders
Lister les dossiers.

**Query Parameters:**
- `parentId`: Dossiers enfants d'un parent

---

#### GET /documents/categories
Lister toutes les cat\u00e9gories.

---

#### GET /documents/tags
Lister tous les tags.

---

### 6.9 Voice / Calls

#### GET /voice/voices
Lister les voix disponibles (ElevenLabs).

**Response (200):**
```json
{
  "voices": [
    {
      "id": "voice-id",
      "name": "Rachel",
      "language": "en-US",
      "preview_url": "..."
    }
  ]
}
```

---

#### POST /voice/tts
Convertir texte en parole.

**Request Body:**
```json
{
  "text": "Hello, how can I help you today?",
  "voiceId": "voice-id",
  "model": "eleven_multilingual_v2"
}
```

**Response:** Audio stream (audio/mpeg)

---

#### POST /voice/call
Initier un appel t\u00e9l\u00e9phonique.

**Request Body:**
```json
{
  "phoneNumber": "+33612345678",
  "agentId": "agent-uuid",
  "callerId": "+33100000000",
  "conversationId": "conv-uuid",
  "twiml": "<Response>...</Response>"
}
```

**Response (200):**
```json
{
  "callId": "call-uuid",
  "externalCallId": "twilio-call-sid",
  "status": "initiated",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

---

#### POST /voice/call/:callId/end
Terminer un appel.

---

#### GET /voice/call/:callId
Statut d'un appel.

**Response (200):**
```json
{
  "callId": "call-uuid",
  "status": "in-progress",
  "duration": 120,
  "direction": "outbound",
  "from": "+33100000000",
  "to": "+33612345678"
}
```

---

#### POST /voice/campaign
Cr\u00e9er une campagne d'appels sortants.

**Request Body:**
```json
{
  "name": "Q1 Sales Campaign",
  "agentId": "agent-uuid",
  "phoneNumbers": ["+33612345678", "+33698765432"],
  "script": "Hello {{name}}, I'm calling about...",
  "scheduleType": "scheduled",
  "scheduledTime": "2024-01-20T09:00:00Z",
  "maxConcurrentCalls": 5,
  "metadata": {
    "campaignType": "sales"
  }
}
```

---

#### POST /voice/campaign/:campaignId/start
D\u00e9marrer une campagne.

---

#### POST /voice/campaign/:campaignId/pause
Mettre en pause une campagne.

---

#### POST /voice/campaign/:campaignId/cancel
Annuler une campagne.

---

#### GET /voice/campaign/:campaignId
Statut d'une campagne.

---

#### GET /voice/campaigns
Lister toutes les campagnes.

---

### 6.10 Context

#### GET /context/:contextId
R\u00e9cup\u00e9rer un contexte par ID.

---

#### GET /context/conversation/:conversationId
Contexte d'une conversation.

---

#### GET /context/call/:callId
Contexte d'un appel.

---

#### GET /context/channel/:channelType
Contexte d'un canal sp\u00e9cifique.

**Path Parameters:**
- `channelType`: `chat`, `voice`, ou `sms`

**Query Parameters:**
- `conversationId` ou `callId` (l'un des deux requis)

---

#### POST /context/migrate
Migrer un contexte d'un canal \u00e0 un autre.

**Request Body:**
```json
{
  "fromChannel": {
    "type": "voice",
    "id": "call-uuid"
  },
  "toChannel": {
    "type": "chat",
    "id": "conv-uuid"
  }
}
```

---

#### POST /context/:contextId/update
Mettre \u00e0 jour un contexte.

**Request Body:**
```json
{
  "variables": {
    "customerTier": "premium",
    "lastIssue": "billing"
  },
  "channelData": {
    "chat": {
      "sentiment": "positive"
    },
    "voice": {
      "callDuration": 300
    }
  }
}
```

---

## 7. Webhooks

### 7.1 Vonage Webhooks

Ces endpoints sont appel\u00e9s par Vonage (pas d'authentification requise).

#### POST /webhooks/vonage/answer
G\u00e8re le webhook "answer" de Vonage quand un appel est d\u00e9croch\u00e9.

**Response:** NCCO (Nexmo Call Control Object) en JSON

---

#### POST /webhooks/vonage/event
G\u00e8re les \u00e9v\u00e9nements d'appel Vonage.

**Events:** `started`, `ringing`, `answered`, `completed`, `failed`, `busy`, `rejected`, `timeout`

---

#### POST /webhooks/vonage/recording
G\u00e8re les enregistrements d'appel Vonage.

---

### 7.2 FreeSwitch Integration

#### GET /freeswitch/call/start
Point d'entr\u00e9e pour le routage d'appels FreeSwitch.

**Query Parameters:**
- `caller`: Num\u00e9ro appelant
- `dest`: Destination
- `uuid`: UUID de l'appel FreeSwitch

---

#### GET /freeswitch/crm/lookup/:phone
Recherche CRM pour FreeSwitch.

---

#### POST /freeswitch/ai/process
Traitement IA pour conversations FreeSwitch.

---

#### POST /freeswitch/events
R\u00e9ception des \u00e9v\u00e9nements FreeSwitch via Event Socket.

---

#### GET /freeswitch/health
Health check de l'int\u00e9gration FreeSwitch.

---

#### GET /freeswitch/stats
Statistiques de l'int\u00e9gration FreeSwitch.

---

## 8. WebSocket API

### 8.1 Connexion

**URL:** `wss://api.m3flow.com/socket.io`

**Namespace:** `/conversations`

**Authentification:**
```javascript
const socket = io('wss://api.m3flow.com', {
  path: '/socket.io',
  auth: {
    token: 'jwt_access_token'
  },
  transports: ['websocket', 'polling']
});
```

### 8.2 \u00c9v\u00e9nements Client \u2192 Serveur

#### joinConversation
Rejoindre une room de conversation.

```javascript
socket.emit('joinConversation', {
  conversationId: 'conv-uuid'
});
```

---

#### leaveConversation
Quitter une room de conversation.

```javascript
socket.emit('leaveConversation', {
  conversationId: 'conv-uuid'
});
```

---

#### sendMessage
Envoyer un message.

```javascript
socket.emit('sendMessage', {
  conversationId: 'conv-uuid',
  content: 'Hello!',
  contentType: 'text',
  senderType: 'user',
  metadata: {}
});
```

---

#### typing
Indicateur de frappe.

```javascript
socket.emit('typing', {
  conversationId: 'conv-uuid',
  isTyping: true
});
```

---

### 8.3 \u00c9v\u00e9nements Serveur \u2192 Client

#### messageReceived
Nouveau message dans une conversation.

```javascript
socket.on('messageReceived', (message) => {
  console.log('New message:', message);
  // {
  //   id: 'msg-uuid',
  //   conversationId: 'conv-uuid',
  //   content: 'Hello!',
  //   senderType: 'agent',
  //   createdAt: '2024-01-15T10:30:00Z'
  // }
});
```

---

#### userJoined
Un utilisateur a rejoint la conversation.

```javascript
socket.on('userJoined', (data) => {
  // { userId, conversationId, timestamp }
});
```

---

#### userLeft
Un utilisateur a quitt\u00e9 la conversation.

```javascript
socket.on('userLeft', (data) => {
  // { userId, conversationId, timestamp }
});
```

---

#### userTyping
Indicateur de frappe d'un autre utilisateur.

```javascript
socket.on('userTyping', (data) => {
  // { userId, conversationId, isTyping, timestamp }
});
```

---

#### agentStatus
Statut de l'agent (typing, idle, etc.).

```javascript
socket.on('agentStatus', (data) => {
  // { agentId, conversationId, status, timestamp }
});
```

---

#### conversationUpdated
La conversation a \u00e9t\u00e9 mise \u00e0 jour.

```javascript
socket.on('conversationUpdated', (data) => {
  // { conversationId, changes, timestamp }
});
```

---

#### error
Erreur WebSocket.

```javascript
socket.on('error', (error) => {
  // { message, error }
});
```

---

#### reconnectInfo
Informations de reconnexion.

```javascript
socket.on('reconnectInfo', (data) => {
  // { missedMessages, lastSyncTime }
});
```

---

## 9. Rate Limiting

### 9.1 Limites par Endpoint

| Endpoint | Limite (Dev) | Limite (Prod) | Fen\u00eatre |
|----------|--------------|---------------|---------|
| `/auth/login` | 100 req | 5 req | 15 min |
| `/auth/forgot-password` | 3 req | 3 req | 1 heure |
| `/auth/reset-password` | 3 req | 3 req | 1 heure |
| Autres endpoints | 1000 req | 100 req | 15 min |

### 9.2 Headers de R\u00e9ponse

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705312800
```

### 9.3 R\u00e9ponse 429

```json
{
  "statusCode": 429,
  "message": "Too many login attempts, please try again after 15 minutes"
}
```

---

## 10. Exemples d'Int\u00e9gration

### 10.1 Authentification Compl\u00e8te (JavaScript)

```javascript
class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.accessToken = localStorage.getItem('accessToken');
    this.refreshToken = localStorage.getItem('refreshToken');
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      if (response.status === 401 && this.refreshToken) {
        // Try to refresh token
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          // Retry original request
          headers['Authorization'] = `Bearer ${this.accessToken}`;
          return fetch(url, { ...options, headers });
        }
      }

      return response;
    } catch (error) {
      throw error;
    }
  }

  async refreshAccessToken() {
    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.refreshToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        this.accessToken = data.accessToken;
        this.refreshToken = data.refreshToken;
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async login(email, password) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    this.accessToken = data.accessToken;
    this.refreshToken = data.refreshToken;
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);

    return data;
  }
}
```

### 10.2 WebSocket avec Reconnexion (JavaScript)

```javascript
import { io } from 'socket.io-client';

class ConversationSocket {
  constructor(baseUrl, token) {
    this.socket = io(baseUrl, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.socket.on('connect', () => {
      console.log('Connected to WebSocket');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected:', reason);
    });

    this.socket.on('messageReceived', (message) => {
      this.onMessageReceived?.(message);
    });

    this.socket.on('userTyping', (data) => {
      this.onUserTyping?.(data);
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  }

  joinConversation(conversationId) {
    this.socket.emit('joinConversation', { conversationId });
  }

  leaveConversation(conversationId) {
    this.socket.emit('leaveConversation', { conversationId });
  }

  sendMessage(conversationId, content, contentType = 'text') {
    this.socket.emit('sendMessage', {
      conversationId,
      content,
      contentType,
      senderType: 'user'
    });
  }

  setTyping(conversationId, isTyping) {
    this.socket.emit('typing', { conversationId, isTyping });
  }

  disconnect() {
    this.socket.disconnect();
  }
}
```

### 10.3 Upload de Document (JavaScript)

```javascript
async function uploadDocument(file, knowledgeBaseId, token) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(
    `https://api.m3flow.com/api/v1/rag/knowledge-bases/${knowledgeBaseId}/documents`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    }
  );

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status}`);
  }

  return response.json();
}
```

### 10.4 Requête RAG (Python)

```python
import requests

class M3FlowRAG:
    def __init__(self, base_url, token):
        self.base_url = base_url
        self.headers = {
            'Authorization': f'Bearer {token}',
            'Content-Type': 'application/json'
        }

    def query(self, question, knowledge_base_id):
        response = requests.post(
            f'{self.base_url}/rag/query',
            headers=self.headers,
            json={
                'query': question,
                'knowledgeBaseId': knowledge_base_id
            }
        )
        response.raise_for_status()
        return response.json()

# Usage
rag = M3FlowRAG('https://api.m3flow.com/api/v1', 'your_token')
result = rag.query('How do I reset my password?', 'kb-uuid')
print(result['answer'])
```

### 10.5 Webhook Handler (Node.js/Express)

```javascript
const express = require('express');
const app = express();

app.use(express.json());

// Vonage Answer Webhook
app.post('/webhooks/vonage/answer', (req, res) => {
  const { uuid, from, to } = req.body;

  // Return NCCO
  res.json([
    {
      action: 'talk',
      text: 'Welcome to M3Flow. Please wait while we connect you.',
      language: 'en-US'
    },
    {
      action: 'connect',
      from: to,
      endpoint: [{
        type: 'phone',
        number: process.env.AGENT_PHONE
      }]
    }
  ]);
});

// Vonage Event Webhook
app.post('/webhooks/vonage/event', (req, res) => {
  const { status, uuid, duration } = req.body;

  console.log(`Call ${uuid} status: ${status}`);

  if (status === 'completed') {
    // Save call record to database
  }

  res.status(200).send('OK');
});

app.listen(3000);
```

---

## R\u00e9sum\u00e9 des Endpoints

| Module | Endpoints | Auth |
|--------|-----------|------|
| Auth | 7 | Mixte |
| Users | 4 | JWT |
| Organizations | 8 | JWT |
| Conversations | 8 | JWT |
| Agents | 8 | JWT |
| RAG | 10 | - |
| Workflows | 7 | JWT |
| Documents | 18 | JWT |
| Voice | 12 | Mixte |
| Context | 6 | JWT |
| Webhooks | 6 | Public |
| FreeSwitch | 8 | Public |

**Total: ~102 endpoints REST + WebSocket API**

---

*Document g\u00e9n\u00e9r\u00e9 le 2024-01-15 - M3Flow API v1.0*
