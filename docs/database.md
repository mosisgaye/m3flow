# M3Flow - Documentation Base de Données

## Vue d'ensemble

M3Flow utilise **SQLite** comme base de données avec **Prisma ORM** pour la gestion des modèles et des migrations. L'architecture est multi-tenant avec une hiérarchie Organizations → Workspaces → Users.

### Technologies
- **Base de données**: SQLite (développement) / PostgreSQL-compatible
- **ORM**: Prisma 5.x
- **Migrations**: Prisma Migrate
- **Génération**: Prisma Client

### Statistiques du schéma
- **60+ modèles** Prisma
- **15+ énumérations**
- **Relations complexes** multi-niveaux
- **Indexes optimisés** pour les requêtes fréquentes

---

## 1. Architecture Multi-Tenant

### Hiérarchie organisationnelle

```
Organization (Tenant)
├── Workspace (Espace de travail)
│   ├── WorkspaceMember (Membre)
│   ├── ChatConversation (Conversation)
│   ├── ChatAgent (Agent)
│   └── ChatKnowledgeSource (Base de connaissances)
├── User (Utilisateur)
├── Team (Équipe)
└── Campaign (Campagne)
```

### Modèle Organization

```prisma
model Organization {
  id          String   @id @default(uuid())
  name        String
  slug        String   @unique
  description String?
  logoUrl     String?
  settings    Json?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  users             User[]
  teams             Team[]
  widgets           Widget[]
  campaigns         Campaign[]
  workspaces        Workspace[]
  knowledgeSources  ChatKnowledgeSource[]
  phoneNumbers      ChatPhoneNumber[]
  sipTrunks         SIPTrunk[]
}
```

### Modèle Workspace

```prisma
model Workspace {
  id             String   @id @default(uuid())
  name           String
  description    String?
  settings       Json?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  organizationId String

  // Relations
  organization  Organization        @relation(fields: [organizationId], references: [id])
  members       WorkspaceMember[]
  conversations ChatConversation[]
  agents        ChatAgent[]
  phoneNumbers  ChatPhoneNumber[]
}
```

### Modèle WorkspaceMember

```prisma
model WorkspaceMember {
  id          String              @id @default(uuid())
  userId      String
  workspaceId String
  role        WorkspaceMemberRole @default(MEMBER)
  joinedAt    DateTime            @default(now())
  settings    Json?

  // Relations
  user      User      @relation(fields: [userId], references: [id])
  workspace Workspace @relation(fields: [workspaceId], references: [id])

  @@unique([userId, workspaceId])
}
```

---

## 2. Authentification & Utilisateurs

### Modèle User (Central)

```prisma
model User {
  id                    String    @id @default(uuid())
  email                 String    @unique
  password              String
  firstName             String
  lastName              String
  phone                 String?
  avatar                String?
  role                  String    @default("agent")
  status                String    @default("active")
  department            String?
  emailVerified         Boolean   @default(false)
  emailVerifiedAt       DateTime?
  lastLoginAt           DateTime?
  failedLoginAttempts   Int       @default(0)
  lockedUntil           DateTime?
  mfaEnabled            Boolean   @default(false)
  mfaSecret             String?
  preferences           Json?
  organizationId        String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  // Relations (40+)
  organization          Organization?
  sessions              Session[]
  refreshTokens         RefreshToken[]
  teamMemberships       TeamMember[]
  tickets               Ticket[]
  conversations         Conversation[]
  chatConversations     ChatConversation[]
  workspaceMembers      WorkspaceMember[]
  documents             Document[]
  voiceCalls            VoiceCall[]
  // ... et beaucoup d'autres
}
```

### Session & Tokens

```prisma
model Session {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model RefreshToken {
  id          String    @id @default(uuid())
  userId      String
  token       String    @unique
  expiresAt   DateTime
  isRevoked   Boolean   @default(false)
  revokedAt   DateTime?
  revokedBy   String?
  ipAddress   String?
  userAgent   String?
  createdAt   DateTime  @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### Vérification Email

```prisma
model EmailVerificationToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  usedAt    DateTime?
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### Réinitialisation Mot de Passe

```prisma
model PasswordResetToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  usedAt    DateTime?
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## 3. Système de Conversations

### Architecture Double

Le système supporte deux types de conversations :
1. **Legacy (Widget-based)** - Conversations via widgets
2. **New (ChatConversation)** - Nouveau système avec agents

### ChatConversation (Nouveau système)

```prisma
model ChatConversation {
  id            String    @id @default(uuid())
  title         String?
  status        String    @default("active")
  channel       String    @default("web")
  metadata      Json?
  workspaceId   String
  userId        String?
  agentId       String?
  phoneNumberId String?
  externalId    String?
  startedAt     DateTime  @default(now())
  endedAt       DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relations
  workspace   Workspace              @relation(fields: [workspaceId], references: [id])
  user        User?                  @relation(fields: [userId], references: [id])
  agent       ChatAgent?             @relation(fields: [agentId], references: [id])
  phoneNumber ChatPhoneNumber?       @relation(fields: [phoneNumberId], references: [id])
  messages    ConversationMessage[]
  voiceCalls  VoiceCall[]

  @@index([workspaceId])
  @@index([status])
  @@index([channel])
}
```

### ConversationMessage

```prisma
model ConversationMessage {
  id             String   @id @default(uuid())
  conversationId String
  role           String   // 'user', 'assistant', 'system', 'agent'
  content        String
  contentType    String   @default("text")
  metadata       Json?
  toolCalls      Json?
  toolResults    Json?
  tokens         Int?
  cost           Float?
  createdAt      DateTime @default(now())

  // Relations
  conversation ChatConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  attachments  MessageAttachment[]

  @@index([conversationId])
  @@index([createdAt])
}
```

### MessageAttachment

```prisma
model MessageAttachment {
  id        String   @id @default(uuid())
  messageId String
  type      String   // 'image', 'file', 'audio', 'video'
  url       String
  fileName  String?
  fileSize  Int?
  mimeType  String?
  metadata  Json?
  createdAt DateTime @default(now())

  message ConversationMessage @relation(fields: [messageId], references: [id], onDelete: Cascade)
}
```

### Conversation (Legacy)

```prisma
model Conversation {
  id              String    @id @default(uuid())
  userId          String?
  sessionId       String?
  status          String    @default("active")
  channel         String    @default("web")
  assignedAgentId String?
  widgetId        String?
  metadata        Json?
  summary         String?
  tags            Json?
  satisfaction    Int?
  resolvedAt      DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  // Relations
  user          User?       @relation(fields: [userId], references: [id])
  assignedAgent User?       @relation("AssignedConversations", fields: [assignedAgentId], references: [id])
  widget        Widget?     @relation(fields: [widgetId], references: [id])
  messages      Message[]
  context       Context?
  voiceCalls    VoiceCall[]
}
```

### Message (Legacy)

```prisma
model Message {
  id             String   @id @default(uuid())
  conversationId String
  role           String   // 'user', 'assistant', 'system'
  content        String
  type           String   @default("text")
  metadata       Json?
  attachments    Json?
  isRead         Boolean  @default(false)
  createdAt      DateTime @default(now())

  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)

  @@index([conversationId, createdAt])
}
```

---

## 4. Système d'Agents

### ChatAgent

```prisma
model ChatAgent {
  id              String        @id @default(uuid())
  name            String
  description     String?
  type            ChatAgentType @default(AI)
  status          AgentStatus   @default(ACTIVE)
  avatar          String?
  systemPrompt    String?
  model           String?
  temperature     Float?        @default(0.7)
  maxTokens       Int?          @default(2048)
  tools           Json?
  knowledgeBases  Json?
  settings        Json?
  workspaceId     String
  userId          String?       // Pour agents humains
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  // Relations
  workspace     Workspace          @relation(fields: [workspaceId], references: [id])
  user          User?              @relation(fields: [userId], references: [id])
  conversations ChatConversation[]
  voiceCalls    VoiceCall[]

  @@index([workspaceId])
  @@index([type])
  @@index([status])
}
```

### AgentProfile (Profil détaillé)

```prisma
model AgentProfile {
  id                   String   @id @default(uuid())
  agentId              String   @unique
  displayName          String
  skills               Json?
  languages            Json?
  availability         Json?
  maxConcurrentChats   Int      @default(3)
  averageResponseTime  Int?
  satisfactionScore    Float?
  totalConversations   Int      @default(0)
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt

  agent ChatAgent @relation(fields: [agentId], references: [id])
}
```

### Énumérations Agents

```prisma
enum ChatAgentType {
  AI       // Agent IA (Claude, GPT, etc.)
  HUMAN    // Agent humain
  HYBRID   // Combinaison IA + Humain
  BOT      // Bot scripté
}

enum AgentStatus {
  ACTIVE      // Disponible
  INACTIVE    // Désactivé
  BUSY        // Occupé
  AWAY        // Absent
  OFFLINE     // Hors ligne
}
```

---

## 5. Système Vocal (VoIP)

### VoiceCall

```prisma
model VoiceCall {
  id               String    @id @default(uuid())
  externalCallId   String?   @unique
  conversationId   String?
  chatConversationId String?
  userId           String?
  agentId          String?
  phoneNumberId    String?
  sipTrunkId       String?
  callerNumber     String
  calleeNumber     String
  direction        String    @default("inbound")
  status           String    @default("initiated")
  provider         String    @default("twilio")
  recordingUrl     String?
  recordingId      String?
  transcription    String?
  duration         Int?
  startTime        DateTime  @default(now())
  answerTime       DateTime?
  endTime          DateTime?
  endReason        String?
  metadata         Json?
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt

  // Relations
  conversation     Conversation?     @relation(fields: [conversationId], references: [id])
  chatConversation ChatConversation? @relation(fields: [chatConversationId], references: [id])
  user             User?             @relation(fields: [userId], references: [id])
  agent            ChatAgent?        @relation(fields: [agentId], references: [id])
  phoneNumber      ChatPhoneNumber?  @relation(fields: [phoneNumberId], references: [id])
  sipTrunk         SIPTrunk?         @relation(fields: [sipTrunkId], references: [id])
  participants     VoiceCallParticipant[]
  events           VoiceCallEvent[]

  @@index([status])
  @@index([direction])
  @@index([startTime])
}
```

### VoiceCallParticipant

```prisma
model VoiceCallParticipant {
  id          String    @id @default(uuid())
  callId      String
  participantId String?
  role        String    // 'caller', 'callee', 'agent', 'supervisor'
  phoneNumber String?
  userId      String?
  status      String    @default("joining")
  joinedAt    DateTime?
  leftAt      DateTime?
  muted       Boolean   @default(false)
  onHold      Boolean   @default(false)
  metadata    Json?

  call VoiceCall @relation(fields: [callId], references: [id], onDelete: Cascade)
  user User?     @relation(fields: [userId], references: [id])

  @@index([callId])
}
```

### VoiceCallEvent

```prisma
model VoiceCallEvent {
  id        String   @id @default(uuid())
  callId    String
  eventType String
  eventData Json?
  timestamp DateTime @default(now())

  call VoiceCall @relation(fields: [callId], references: [id], onDelete: Cascade)

  @@index([callId, timestamp])
}
```

### ChatPhoneNumber

```prisma
model ChatPhoneNumber {
  id             String   @id @default(uuid())
  phoneNumber    String   @unique
  displayName    String?
  provider       String   @default("twilio")
  providerId     String?
  capabilities   Json?
  isActive       Boolean  @default(true)
  organizationId String
  workspaceId    String?
  sipTrunkId     String?
  settings       Json?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // Relations
  organization  Organization       @relation(fields: [organizationId], references: [id])
  workspace     Workspace?         @relation(fields: [workspaceId], references: [id])
  sipTrunk      SIPTrunk?          @relation(fields: [sipTrunkId], references: [id])
  conversations ChatConversation[]
  voiceCalls    VoiceCall[]

  @@index([organizationId])
  @@index([provider])
}
```

### SIPTrunk

```prisma
model SIPTrunk {
  id               String   @id @default(uuid())
  name             String
  provider         String   // 'twilio', 'vonage', 'custom'
  sipDomain        String?
  sipUsername      String?
  sipPassword      String?
  outboundProxy    String?
  inboundSettings  Json?
  outboundSettings Json?
  codecs           Json?
  isActive         Boolean  @default(true)
  organizationId   String
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  // Relations
  organization Organization      @relation(fields: [organizationId], references: [id])
  phoneNumbers ChatPhoneNumber[]
  voiceCalls   VoiceCall[]

  @@index([organizationId])
}
```

---

## 6. Système RAG (Retrieval-Augmented Generation)

### Document

```prisma
model Document {
  id                String   @id @default(uuid())
  title             String
  type              String   @default("document")
  content           String?
  contentType       String   @default("text/plain")
  fileUrl           String?
  fileName          String?
  fileSize          Int?
  mimeType          String?
  status            String   @default("pending")
  processingStatus  String?
  processingError   String?
  metadata          Json?
  tags              Json?
  folderId          String?
  userId            String
  organizationId    String?
  version           Int      @default(1)
  isPublic          Boolean  @default(false)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  processedAt       DateTime?
  deletedAt         DateTime?

  // Relations
  user           User              @relation(fields: [userId], references: [id])
  folder         DocumentFolder?   @relation(fields: [folderId], references: [id])
  chunks         DocumentChunk[]
  embeddings     Embedding[]
  versions       DocumentVersion[]
  shares         DocumentShare[]
  annotations    DocumentAnnotation[]
  comments       DocumentComment[]
  knowledgeDocs  ChatKnowledgeDocument[]

  @@index([userId])
  @@index([status])
  @@index([type])
}
```

### DocumentChunk

```prisma
model DocumentChunk {
  id          String   @id @default(uuid())
  documentId  String
  content     String
  chunkIndex  Int
  tokenCount  Int?
  metadata    Json?
  embedding   Bytes?
  createdAt   DateTime @default(now())

  document   Document    @relation(fields: [documentId], references: [id], onDelete: Cascade)
  embeddings Embedding[]

  @@index([documentId])
}
```

### Embedding

```prisma
model Embedding {
  id             String   @id @default(uuid())
  documentId     String
  chunkId        String?
  content        String
  embedding      Bytes
  model          String   @default("text-embedding-3-small")
  dimensions     Int      @default(1536)
  metadata       Json?
  createdAt      DateTime @default(now())

  document Document       @relation(fields: [documentId], references: [id], onDelete: Cascade)
  chunk    DocumentChunk? @relation(fields: [chunkId], references: [id])

  @@index([documentId])
}
```

### ChatKnowledgeSource

```prisma
model ChatKnowledgeSource {
  id             String   @id @default(uuid())
  name           String
  description    String?
  type           String   @default("documents")
  settings       Json?
  embeddingModel String?
  chunkSize      Int      @default(500)
  chunkOverlap   Int      @default(50)
  isActive       Boolean  @default(true)
  organizationId String
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // Relations
  organization Organization            @relation(fields: [organizationId], references: [id])
  documents    ChatKnowledgeDocument[]

  @@index([organizationId])
}
```

### ChatKnowledgeDocument

```prisma
model ChatKnowledgeDocument {
  id                String   @id @default(uuid())
  knowledgeSourceId String
  documentId        String?
  title             String
  content           String?
  sourceUrl         String?
  status            String   @default("pending")
  chunksCount       Int      @default(0)
  metadata          Json?
  processedAt       DateTime?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  // Relations
  knowledgeSource ChatKnowledgeSource @relation(fields: [knowledgeSourceId], references: [id])
  document        Document?           @relation(fields: [documentId], references: [id])

  @@index([knowledgeSourceId])
  @@index([status])
}
```

### DocumentFolder

```prisma
model DocumentFolder {
  id          String   @id @default(uuid())
  name        String
  description String?
  parentId    String?
  userId      String
  path        String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  parent    DocumentFolder?  @relation("FolderHierarchy", fields: [parentId], references: [id])
  children  DocumentFolder[] @relation("FolderHierarchy")
  documents Document[]
  user      User             @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([parentId])
}
```

### DocumentVersion

```prisma
model DocumentVersion {
  id         String   @id @default(uuid())
  documentId String
  version    Int
  content    String?
  fileUrl    String?
  changes    String?
  createdBy  String
  createdAt  DateTime @default(now())

  document Document @relation(fields: [documentId], references: [id], onDelete: Cascade)

  @@unique([documentId, version])
}
```

### DocumentShare

```prisma
model DocumentShare {
  id          String    @id @default(uuid())
  documentId  String
  userId      String?
  email       String?
  permission  String    @default("view")
  token       String?   @unique
  expiresAt   DateTime?
  createdAt   DateTime  @default(now())

  document Document @relation(fields: [documentId], references: [id], onDelete: Cascade)
  user     User?    @relation(fields: [userId], references: [id])

  @@index([documentId])
}
```

---

## 7. Système de Workflows

### Workflow

```prisma
model Workflow {
  id             String   @id @default(uuid())
  name           String
  description    String?
  status         String   @default("draft")
  version        Int      @default(1)
  definition     Json
  settings       Json?
  organizationId String?
  createdBy      String
  isTemplate     Boolean  @default(false)
  category       String?
  tags           Json?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  publishedAt    DateTime?

  // Relations
  creator     User              @relation(fields: [createdBy], references: [id])
  steps       WorkflowStep[]
  triggers    WorkflowTrigger[]
  runs        WorkflowRun[]
  variables   WorkflowVariable[]

  @@index([status])
  @@index([createdBy])
}
```

### WorkflowStep

```prisma
model WorkflowStep {
  id          String   @id @default(uuid())
  workflowId  String
  name        String
  type        String
  config      Json
  position    Json?
  nextSteps   Json?
  conditions  Json?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  workflow Workflow @relation(fields: [workflowId], references: [id], onDelete: Cascade)

  @@index([workflowId])
}
```

### WorkflowTrigger

```prisma
model WorkflowTrigger {
  id          String   @id @default(uuid())
  workflowId  String
  type        String
  config      Json
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  workflow Workflow @relation(fields: [workflowId], references: [id], onDelete: Cascade)

  @@index([workflowId])
  @@index([type])
}
```

### WorkflowRun

```prisma
model WorkflowRun {
  id          String    @id @default(uuid())
  workflowId  String
  status      String    @default("pending")
  triggeredBy String?
  triggerData Json?
  context     Json?
  result      Json?
  error       String?
  startedAt   DateTime  @default(now())
  completedAt DateTime?

  workflow   Workflow          @relation(fields: [workflowId], references: [id])
  stepRuns   WorkflowStepRun[]

  @@index([workflowId])
  @@index([status])
}
```

### WorkflowStepRun

```prisma
model WorkflowStepRun {
  id          String    @id @default(uuid())
  runId       String
  stepId      String
  status      String    @default("pending")
  input       Json?
  output      Json?
  error       String?
  startedAt   DateTime?
  completedAt DateTime?

  run WorkflowRun @relation(fields: [runId], references: [id], onDelete: Cascade)

  @@index([runId])
}
```

### WorkflowVariable

```prisma
model WorkflowVariable {
  id          String   @id @default(uuid())
  workflowId  String
  name        String
  type        String
  defaultValue String?
  description String?
  isRequired  Boolean  @default(false)
  createdAt   DateTime @default(now())

  workflow Workflow @relation(fields: [workflowId], references: [id], onDelete: Cascade)

  @@unique([workflowId, name])
}
```

---

## 8. Système de Tickets

### Ticket

```prisma
model Ticket {
  id             String         @id @default(uuid())
  title          String
  description    String
  status         TicketStatus   @default(OPEN)
  priority       TicketPriority @default(MEDIUM)
  category       String?
  assigneeId     String?
  reporterId     String
  organizationId String?
  dueDate        DateTime?
  resolvedAt     DateTime?
  closedAt       DateTime?
  tags           Json?
  metadata       Json?
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt

  // Relations
  assignee User?           @relation("TicketAssignee", fields: [assigneeId], references: [id])
  reporter User            @relation("TicketReporter", fields: [reporterId], references: [id])
  comments TicketComment[]
  history  TicketHistory[]

  @@index([status])
  @@index([priority])
  @@index([assigneeId])
}
```

### Énumérations Tickets

```prisma
enum TicketStatus {
  OPEN
  IN_PROGRESS
  PENDING
  RESOLVED
  CLOSED
  CANCELLED
}

enum TicketPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
  CRITICAL
}
```

### TicketComment

```prisma
model TicketComment {
  id        String   @id @default(uuid())
  ticketId  String
  authorId  String
  content   String
  isInternal Boolean @default(false)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  ticket Ticket @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  author User   @relation(fields: [authorId], references: [id])

  @@index([ticketId])
}
```

### TicketHistory

```prisma
model TicketHistory {
  id        String   @id @default(uuid())
  ticketId  String
  userId    String?
  action    String
  field     String?
  oldValue  String?
  newValue  String?
  metadata  Json?
  createdAt DateTime @default(now())

  ticket Ticket @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  user   User?  @relation(fields: [userId], references: [id])

  @@index([ticketId])
}
```

---

## 9. Campagnes & Marketing

### Campaign

```prisma
model Campaign {
  id             String    @id @default(uuid())
  name           String
  description    String?
  type           String    @default("outbound")
  status         String    @default("draft")
  startDate      DateTime?
  endDate        DateTime?
  targetCount    Int       @default(0)
  completedCount Int       @default(0)
  successCount   Int       @default(0)
  failureCount   Int       @default(0)
  settings       Json?
  script         String?
  organizationId String
  createdBy      String
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  // Relations
  organization Organization     @relation(fields: [organizationId], references: [id])
  creator      User             @relation(fields: [createdBy], references: [id])
  contacts     CampaignContact[]
  calls        CampaignCall[]

  @@index([organizationId])
  @@index([status])
}
```

### CampaignContact

```prisma
model CampaignContact {
  id          String    @id @default(uuid())
  campaignId  String
  phoneNumber String
  name        String?
  email       String?
  metadata    Json?
  status      String    @default("pending")
  attempts    Int       @default(0)
  lastAttempt DateTime?
  result      String?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  campaign Campaign       @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  calls    CampaignCall[]

  @@index([campaignId])
  @@index([status])
}
```

### CampaignCall

```prisma
model CampaignCall {
  id         String    @id @default(uuid())
  campaignId String
  contactId  String
  callId     String?
  status     String    @default("pending")
  duration   Int?
  result     String?
  notes      String?
  recordingUrl String?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  campaign Campaign        @relation(fields: [campaignId], references: [id])
  contact  CampaignContact @relation(fields: [contactId], references: [id])

  @@index([campaignId])
  @@index([contactId])
}
```

---

## 10. Équipes & Widgets

### Team

```prisma
model Team {
  id             String   @id @default(uuid())
  name           String
  description    String?
  organizationId String
  leaderId       String?
  settings       Json?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // Relations
  organization Organization @relation(fields: [organizationId], references: [id])
  leader       User?        @relation("TeamLeader", fields: [leaderId], references: [id])
  members      TeamMember[]

  @@index([organizationId])
}
```

### TeamMember

```prisma
model TeamMember {
  id       String   @id @default(uuid())
  teamId   String
  userId   String
  role     String   @default("member")
  joinedAt DateTime @default(now())

  team Team @relation(fields: [teamId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id])

  @@unique([teamId, userId])
}
```

### Widget

```prisma
model Widget {
  id             String   @id @default(uuid())
  name           String
  type           String   @default("chat")
  domain         String?
  settings       Json?
  styling        Json?
  isActive       Boolean  @default(true)
  organizationId String
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  // Relations
  organization  Organization   @relation(fields: [organizationId], references: [id])
  conversations Conversation[]

  @@index([organizationId])
}
```

---

## 11. Contexte & Analytics

### Context

```prisma
model Context {
  id              String   @id @default(uuid())
  conversationId  String   @unique
  variables       Json?
  channelData     Json?
  customerProfile Json?
  intentHistory   Json?
  lastUpdated     DateTime @default(now())
  createdAt       DateTime @default(now())

  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
}
```

### CallAnalytics

```prisma
model CallAnalytics {
  id              String   @id @default(uuid())
  callId          String   @unique
  talkTime        Int?
  holdTime        Int?
  waitTime        Int?
  sentiment       String?
  keywords        Json?
  topics          Json?
  summary         String?
  satisfaction    Float?
  agentScore      Float?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

### ConversationAnalytics

```prisma
model ConversationAnalytics {
  id                String   @id @default(uuid())
  conversationId    String   @unique
  messageCount      Int      @default(0)
  avgResponseTime   Float?
  sentiment         String?
  topics            Json?
  resolution        String?
  satisfaction      Int?
  handoffCount      Int      @default(0)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

---

## 12. Énumérations Complètes

```prisma
// Rôles utilisateur dans les chats
enum ChatUserRole {
  USER
  AGENT
  ADMIN
  SUPERVISOR
  SYSTEM
}

// Rôles dans un workspace
enum WorkspaceMemberRole {
  OWNER
  ADMIN
  MEMBER
  VIEWER
}

// Types d'agents
enum ChatAgentType {
  AI
  HUMAN
  HYBRID
  BOT
}

// Statuts d'agent
enum AgentStatus {
  ACTIVE
  INACTIVE
  BUSY
  AWAY
  OFFLINE
}

// Statuts de ticket
enum TicketStatus {
  OPEN
  IN_PROGRESS
  PENDING
  RESOLVED
  CLOSED
  CANCELLED
}

// Priorités de ticket
enum TicketPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
  CRITICAL
}
```

---

## 13. Index et Contraintes

### Index principaux

| Modèle | Index | Colonnes |
|--------|-------|----------|
| ChatConversation | workspaceId | `@@index([workspaceId])` |
| ChatConversation | status | `@@index([status])` |
| ChatConversation | channel | `@@index([channel])` |
| ConversationMessage | conversationId | `@@index([conversationId])` |
| ConversationMessage | createdAt | `@@index([createdAt])` |
| VoiceCall | status | `@@index([status])` |
| VoiceCall | direction | `@@index([direction])` |
| VoiceCall | startTime | `@@index([startTime])` |
| Document | userId | `@@index([userId])` |
| Document | status | `@@index([status])` |
| Workflow | status | `@@index([status])` |
| Workflow | createdBy | `@@index([createdBy])` |
| Ticket | status | `@@index([status])` |
| Ticket | priority | `@@index([priority])` |

### Contraintes uniques

| Modèle | Contrainte |
|--------|------------|
| User | email (unique) |
| Organization | slug (unique) |
| Session | token (unique) |
| RefreshToken | token (unique) |
| VoiceCall | externalCallId (unique) |
| ChatPhoneNumber | phoneNumber (unique) |
| WorkspaceMember | [userId, workspaceId] (composite unique) |
| TeamMember | [teamId, userId] (composite unique) |
| DocumentVersion | [documentId, version] (composite unique) |
| WorkflowVariable | [workflowId, name] (composite unique) |

### Relations avec cascade delete

```prisma
// Suppression en cascade
Session          → onDelete: Cascade (vers User)
RefreshToken     → onDelete: Cascade (vers User)
Message          → onDelete: Cascade (vers Conversation)
ConversationMessage → onDelete: Cascade (vers ChatConversation)
DocumentChunk    → onDelete: Cascade (vers Document)
Embedding        → onDelete: Cascade (vers Document)
WorkflowStep     → onDelete: Cascade (vers Workflow)
TicketComment    → onDelete: Cascade (vers Ticket)
VoiceCallParticipant → onDelete: Cascade (vers VoiceCall)
```

---

## 14. Diagramme ER Simplifié

```
┌─────────────────┐       ┌─────────────────┐
│  Organization   │──────<│    Workspace    │
└────────┬────────┘       └────────┬────────┘
         │                         │
         │                         │
    ┌────┴────┐              ┌─────┴─────┐
    │  User   │<─────────────│  Member   │
    └────┬────┘              └───────────┘
         │
    ┌────┴────────────────────────────────┐
    │                                      │
┌───┴───┐  ┌──────────┐  ┌──────────┐  ┌──┴──────┐
│Ticket │  │ Document │  │ Workflow │  │Campaign │
└───────┘  └────┬─────┘  └────┬─────┘  └─────────┘
                │             │
           ┌────┴────┐   ┌────┴─────┐
           │  Chunk  │   │   Step   │
           └────┬────┘   └──────────┘
                │
           ┌────┴────┐
           │Embedding│
           └─────────┘

┌────────────┐     ┌─────────────────┐     ┌──────────┐
│ ChatAgent  │<───>│ChatConversation │<───>│VoiceCall │
└────────────┘     └────────┬────────┘     └────┬─────┘
                            │                   │
                   ┌────────┴────────┐    ┌─────┴─────┐
                   │ConversationMsg  │    │Participant│
                   └─────────────────┘    └───────────┘
```

---

## 15. Commandes Prisma

### Migrations

```bash
# Créer une migration
npx prisma migrate dev --name nom_migration

# Appliquer les migrations en production
npx prisma migrate deploy

# Reset la base (dev uniquement)
npx prisma migrate reset
```

### Génération

```bash
# Générer le client Prisma
npx prisma generate

# Ouvrir Prisma Studio
npx prisma studio

# Valider le schéma
npx prisma validate

# Formater le schéma
npx prisma format
```

### Seed

```bash
# Exécuter le seed
npx prisma db seed

# Push sans migration (dev)
npx prisma db push
```

---

## 16. Bonnes Pratiques

### 1. Requêtes optimisées

```typescript
// Utiliser select pour limiter les champs
const users = await prisma.user.findMany({
  select: {
    id: true,
    email: true,
    firstName: true,
  },
});

// Utiliser include avec parcimonie
const conversation = await prisma.chatConversation.findUnique({
  where: { id },
  include: {
    messages: {
      orderBy: { createdAt: 'desc' },
      take: 50,
    },
  },
});
```

### 2. Transactions

```typescript
// Transaction pour opérations multiples
const result = await prisma.$transaction([
  prisma.user.update({ ... }),
  prisma.ticket.create({ ... }),
  prisma.ticketHistory.create({ ... }),
]);

// Transaction interactive
await prisma.$transaction(async (tx) => {
  const user = await tx.user.findUnique({ ... });
  if (!user) throw new Error('User not found');
  await tx.ticket.create({ ... });
});
```

### 3. Soft Delete

```typescript
// Pattern soft delete avec deletedAt
const documents = await prisma.document.findMany({
  where: {
    deletedAt: null,
  },
});
```

### 4. Pagination

```typescript
// Pagination cursor-based (recommandée)
const messages = await prisma.conversationMessage.findMany({
  take: 20,
  cursor: { id: lastMessageId },
  orderBy: { createdAt: 'desc' },
});

// Pagination offset (simple mais moins performante)
const messages = await prisma.conversationMessage.findMany({
  skip: (page - 1) * pageSize,
  take: pageSize,
});
```

---

## 17. Fichiers de Configuration

### prisma/schema.prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

### .env

```env
DATABASE_URL="file:./dev.db"
```

### Seed (prisma/seed.ts)

```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Créer organisation par défaut
  const org = await prisma.organization.upsert({
    where: { slug: 'default' },
    update: {},
    create: {
      name: 'Default Organization',
      slug: 'default',
    },
  });

  // Créer utilisateur admin
  await prisma.user.upsert({
    where: { email: 'admin@exemple.com' },
    update: {},
    create: {
      email: 'admin@exemple.com',
      password: 'hashed_password',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      organizationId: org.id,
    },
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

---

Ce document fournit une vue complète de la structure de la base de données M3Flow avec tous les modèles, relations, énumérations et bonnes pratiques pour travailler avec Prisma ORM.
