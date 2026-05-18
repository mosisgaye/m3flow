# Guide de Persistance du Contexte Entre Canaux

## Vue d'ensemble

Le système de contexte partagé permet aux utilisateurs de maintenir une continuité conversationnelle lorsqu'ils changent de canal de communication (web, mobile, vocal, etc.). Cette fonctionnalité est essentielle pour offrir une expérience utilisateur fluide et cohérente, indépendamment du canal utilisé pour interagir avec nos agents conversationnels.

### Objectifs clés

- Maintenir le contexte conversationnel à travers différents canaux
- Permettre aux utilisateurs de reprendre une conversation là où ils l'ont laissée
- Garantir la cohérence des informations et des interactions
- Réduire la répétition d'informations déjà fournies

## API pour la Migration de Contexte

### Enregistrement d'un contexte

```typescript
// Endpoint: POST /api/v1/conversations/context
// Controller: conversations.controller.ts

@Post('context')
async storeConversationContext(
  @Body() contextData: StoreContextDto,
  @User() user: UserEntity
): Promise<ContextResponseDto> {
  return this.conversationsService.storeContext(contextData, user.id);
}
```

Exemple d'utilisation:

```typescript
// Client-side example
const storeContext = async (conversationId: string) => {
  const response = await apiClient.post('/api/v1/conversations/context', {
    conversationId,
    metadata: {
      lastChannel: 'web',
      userIntent: 'support_request'
    }
  });
  
  return response.data.contextId; // Retourne l'identifiant unique du contexte
};
```

### Récupération d'un contexte

```typescript
// Endpoint: GET /api/v1/conversations/context/:contextId
// Controller: conversations.controller.ts

@Get('context/:contextId')
async getConversationContext(
  @Param('contextId') contextId: string,
  @User() user: UserEntity
): Promise<ContextDataDto> {
  return this.conversationsService.getContext(contextId, user.id);
}
```

Exemple d'utilisation:

```typescript
// Client-side example
const retrieveContext = async (contextId: string) => {
  const response = await apiClient.get(`/api/v1/conversations/context/${contextId}`);
  
  // Initialiser une nouvelle conversation avec le contexte récupéré
  return response.data;
};
```

### Migration de contexte entre canaux

```typescript
// Endpoint: POST /api/v1/conversations/migrate
// Controller: conversations.controller.ts

@Post('migrate')
async migrateConversation(
  @Body() migrationData: MigrateContextDto,
  @User() user: UserEntity
): Promise<ConversationDto> {
  return this.conversationsService.migrateConversation(
    migrationData.sourceConversationId,
    migrationData.targetChannel,
    user.id
  );
}
```

Exemple d'utilisation:

```typescript
// Client-side example
const migrateToVoice = async (webConversationId: string) => {
  const response = await apiClient.post('/api/v1/conversations/migrate', {
    sourceConversationId: webConversationId,
    targetChannel: 'voice'
  });
  
  // Nouvelle conversation sur le canal vocal avec contexte préservé
  return response.data.newConversationId;
};
```

## Implémentation Technique

### Persistance du Contexte

Le système utilise plusieurs mécanismes pour assurer la persistance du contexte:

1. **Base de données**: Les conversations et leurs messages sont stockés dans des tables relationnelles via Prisma ORM.

```prisma
// schema.prisma
model ConversationContext {
  id           String    @id @default(uuid())
  userId       String
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  expiresAt    DateTime
  contextData  Json
  isActive     Boolean   @default(true)
  
  user         User      @relation(fields: [userId], references: [id])
  conversations Conversation[]
}
```

2. **Cache Redis**: Pour les contextes temporaires et l'accès rapide:

```typescript
// conversations.service.ts
async storeContextInCache(contextId: string, data: any): Promise<void> {
  await this.redisClient.set(
    `conversation:context:${contextId}`,
    JSON.stringify(data),
    'EX',
    this.configService.get('CONTEXT_CACHE_TTL', 3600) // 1 heure par défaut
  );
}
```

3. **Vectorisation des messages clés**: Pour maintenir la pertinence sémantique du contexte:

```typescript
// knowledge.service.ts
async vectorizeConversationContext(conversationId: string): Promise<void> {
  const conversation = await this.prismaService.conversation.findUnique({
    where: { id: conversationId },
    include: { messages: true }
  });
  
  const significantMessages = this.filterSignificantMessages(conversation.messages);
  
  for (const message of significantMessages) {
    await this.embeddingsService.createEmbedding({
      content: message.content,
      metadata: {
        messageId: message.id,
        conversationId: conversationId,
        role: message.role
      },
      namespace: `conversation:${conversationId}`
    });
  }
}
```

### Nettoyage Automatique

Les contextes inactifs sont automatiquement nettoyés par un job planifié:

```typescript
// cleanup.service.ts
@Cron('0 */6 * * *') // Toutes les 6 heures
async cleanupExpiredContexts(): Promise<void> {
  const now = new Date();
  
  await this.prismaService.conversationContext.updateMany({
    where: {
      expiresAt: { lt: now },
      isActive: true
    },
    data: {
      isActive: false
    }
  });
  
  // Nettoyage du cache Redis
  const expiredKeys = await this.redisClient.keys('conversation:context:*');
  for (const key of expiredKeys) {
    const ttl = await this.redisClient.ttl(key);
    if (ttl <= 0) {
      await this.redisClient.del(key);
    }
  }
}
```

## Meilleures Pratiques

### Transition de Contexte Entre Canaux

1. **Génération de liens de contexte**

Utilisez des liens ou des codes QR pour permettre une transition facile entre un canal web et mobile:

```typescript
// Générer un lien de transfert de contexte
const generateContextTransferLink = (contextId: string): string => {
  return `https://app.example.com/transfer?contextId=${contextId}`;
};

// Générer un code QR pour le transfert
const generateContextQR = (contextId: string): string => {
  return qrService.generate(
    `https://app.example.com/transfer?contextId=${contextId}`
  );
};
```

2. **Utilisation du cache pour transitions rapides**

Pour les transitions rapides (moins de 5 minutes), privilégiez le stockage en cache:

```typescript
// Vérifier si un contexte récent existe
const getRecentContext = async (userId: string, conversationId: string): Promise<string | null> => {
  const cacheKey = `recent:${userId}:${conversationId}`;
  const contextId = await redisClient.get(cacheKey);
  
  if (contextId) {
    return contextId;
  }
  
  return null;
};
```

3. **Informer l'utilisateur du transfert de contexte**

Assurez-vous que l'utilisateur est informé lorsque le contexte est transféré:

```typescript
// Exemple de message de notification
const notifyContextTransfer = (channel: string): string => {
  return `Votre conversation a été transférée sur le canal ${channel}. 
  Toutes les informations précédentes ont été préservées.`;
};
```

4. **Gestion des échecs de migration**

Prévoyez une stratégie de repli en cas d'échec de migration:

```typescript
try {
  const newConversation = await migrateContext(sourceId, targetChannel);
  return newConversation;
} catch (error) {
  logger.error(`Échec de migration de contexte: ${error.message}`);
  
  // Créer une nouvelle conversation avec un résumé du contexte précédent
  const summary = await generateConversationSummary(sourceId);
  return createNewConversationWithSummary(summary, targetChannel);
}
```

### Considérations de Sécurité

1. **Expiration des contextes**: Définissez une durée de vie appropriée pour les contextes partagés.
2. **Authentification**: Vérifiez systématiquement que l'utilisateur a accès au contexte demandé.
3. **Limitation des données**: Ne transférez que les données essentielles entre canaux.

```typescript
// Exemple de vérification d'accès au contexte
async validateContextAccess(contextId: string, userId: string): Promise<boolean> {
  const context = await this.prismaService.conversationContext.findUnique({
    where: { id: contextId }
  });
  
  return context && context.userId === userId && context.isActive;
}
```

## Cas d'Utilisation Avancés

### Transfert Vocal-à-Texte

Pour migrer d'un appel téléphonique vers une conversation écrite:

```typescript
async transferFromCallToChat(callId: string, userId: string): Promise<string> {
  // 1. Extraire le contexte de l'appel
  const callContext = await this.voiceCallsService.getCallContext(callId);
  
  // 2. Créer une nouvelle conversation textuelle
  const newConversation = await this.conversationsService.createConversation({
    title: `Suite de l'appel ${callId}`,
    type: 'text',
    agentId: callContext.agentId,
    initialContext: callContext.conversationSummary
  });
  
  // 3. Notifier l'utilisateur
  await this.notificationsService.sendNotification(userId, {
    title: 'Conversation transférée',
    body: 'Votre appel a été transféré vers une conversation textuelle.',
    data: {
      conversationId: newConversation.id
    }
  });
  
  return newConversation.id;
}
```

### Intégration Multi-Agents

Partagez le contexte entre différents agents spécialisés:

```typescript
async transferBetweenAgents(
  sourceConversationId: string, 
  targetAgentId: string
): Promise<string> {
  // 1. Analyser la conversation source
  const conversationSummary = await this.analyzeConversation(sourceConversationId);
  
  // 2. Créer une nouvelle conversation avec l'agent cible
  const newConversation = await this.conversationsService.createConversation({
    agentId: targetAgentId,
    initialContext: {
      previousAgent: sourceConversationId,
      summary: conversationSummary,
      keyInformation: await this.extractKeyInformation(sourceConversationId)
    }
  });
  
  // 3. Ajouter une référence croisée
  await this.prismaService.conversation.update({
    where: { id: sourceConversationId },
    data: {
      relatedConversations: {
        connect: { id: newConversation.id }
      }
    }
  });
  
  return newConversation.id;
}
```

## Conclusion

La persistance du contexte entre canaux est essentielle pour offrir une expérience utilisateur unifiée. En suivant les meilleures pratiques décrites dans ce document, vous pouvez assurer une transition fluide du contexte conversationnel entre différents canaux, tout en maintenant la sécurité et l'intégrité des données.

Pour toute question ou suggestion d'amélioration, veuillez contacter l'équipe d'architecture des conversations.