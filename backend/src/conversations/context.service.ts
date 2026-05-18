import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

/**
 * Interface représentant le contexte partagé entre canaux
 */
export interface ConversationContext {
  contextId: string;
  conversationId?: string;
  callId?: string;
  lastUpdated: Date;
  variables: Record<string, any>; // Variables génériques stockées dans le contexte
  channelData: {
    chat?: Record<string, any>;    // Données spécifiques au chat
    voice?: Record<string, any>;   // Données spécifiques aux appels vocaux
    sms?: Record<string, any>;     // Données spécifiques aux SMS
  };
  history: {
    type: 'message' | 'call' | 'event';
    timestamp: Date;
    data: any;
  }[];
}

@Injectable()
export class ContextService {
  private readonly logger = new Logger(ContextService.name);
  private contextCache: Map<string, ConversationContext> = new Map();

  constructor(private prisma: PrismaService) {}

  /**
   * Initialise ou récupère le contexte pour une conversation
   */
  async getContext(identifiers: { conversationId?: string; callId?: string }): Promise<ConversationContext> {
    const { conversationId, callId } = identifiers;
    
    if (!conversationId && !callId) {
      throw new Error('Au moins un identifiant (conversationId ou callId) est requis');
    }

    // Recherche dans le cache en premier
    let contextId: string | undefined;
    
    // Si nous avons un conversationId, essayons de trouver le contexte associé
    if (conversationId) {
      const conversation = await this.prisma.chatConversation.findUnique({
        where: { id: conversationId },
        select: { metadata: true }
      });
      
      if ((conversation?.metadata as Record<string, any>)?.contextId) {
        contextId = (conversation.metadata as Record<string, any>).contextId;
      }
    }
    
    // Si nous avons un callId et pas encore de contextId, essayons de trouver le contexte associé
    if (callId && !contextId) {
      const call = await this.prisma.voiceCall.findUnique({
        where: { id: callId },
        select: { 
          metadata: true,
          conversationId: true 
        }
      });
      
      if ((call?.metadata as Record<string, any>)?.contextId) {
        contextId = (call.metadata as Record<string, any>).contextId;
      } else if (call?.conversationId) {
        // L'appel est lié à une conversation, récupérons le contexte de cette conversation
        const conversation = await this.prisma.chatConversation.findUnique({
          where: { id: call.conversationId },
          select: { metadata: true }
        });
        
        if ((conversation?.metadata as Record<string, any>)?.contextId) {
          contextId = (conversation.metadata as Record<string, any>).contextId;
        }
      }
    }
    
    // Si un contextId a été trouvé, essayons d'abord de le récupérer du cache
    if (contextId && this.contextCache.has(contextId)) {
      return this.contextCache.get(contextId);
    }
    
    // Si le contexte n'existe pas encore, créons-en un nouveau
    const newContext: ConversationContext = {
      contextId: contextId || `ctx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      conversationId,
      callId,
      lastUpdated: new Date(),
      variables: {},
      channelData: {},
      history: []
    };
    
    // Mettons à jour le cache
    this.contextCache.set(newContext.contextId, newContext);
    
    // Mettons à jour les entités associées avec l'ID du contexte
    await this.linkContextToEntities(newContext);
    
    return newContext;
  }

  /**
   * Met à jour le contexte d'une conversation ou d'un appel
   */
  async updateContext(contextId: string, updates: Partial<Omit<ConversationContext, 'contextId' | 'lastUpdated'>>): Promise<ConversationContext> {
    // Récupérer le contexte existant
    let context = this.contextCache.get(contextId);
    
    if (!context) {
      // Si le contexte n'est pas dans le cache, essayons de le récupérer via les entités associées
      if (updates.conversationId) {
        const result = await this.getContext({ conversationId: updates.conversationId });
        if (result.contextId !== contextId) {
          // Créer un nouveau contexte avec l'ID fourni
          context = {
            contextId,
            conversationId: updates.conversationId,
            callId: updates.callId,
            lastUpdated: new Date(),
            variables: updates.variables || {},
            channelData: updates.channelData || {},
            history: updates.history || []
          };
        } else {
          context = result;
        }
      } else if (updates.callId) {
        const result = await this.getContext({ callId: updates.callId });
        if (result.contextId !== contextId) {
          // Créer un nouveau contexte avec l'ID fourni
          context = {
            contextId,
            conversationId: updates.conversationId,
            callId: updates.callId,
            lastUpdated: new Date(),
            variables: updates.variables || {},
            channelData: updates.channelData || {},
            history: updates.history || []
          };
        } else {
          context = result;
        }
      } else {
        throw new Error('Contexte non trouvé et aucun identifiant fourni pour le récupérer');
      }
    }
    
    // Mise à jour des champs
    if (updates.variables) {
      context.variables = { ...context.variables, ...updates.variables };
    }
    
    if (updates.channelData) {
      context.channelData = {
        ...context.channelData,
        ...updates.channelData
      };
    }
    
    if (updates.history && updates.history.length > 0) {
      context.history = [...context.history, ...updates.history];
    }
    
    // Mise à jour du callId ou conversationId si fourni
    if (updates.callId && updates.callId !== context.callId) {
      context.callId = updates.callId;
      await this.linkCallToContext(updates.callId, contextId);
    }
    
    if (updates.conversationId && updates.conversationId !== context.conversationId) {
      context.conversationId = updates.conversationId;
      await this.linkConversationToContext(updates.conversationId, contextId);
    }
    
    context.lastUpdated = new Date();
    
    // Mettre à jour le cache
    this.contextCache.set(contextId, context);
    
    return context;
  }

  /**
   * Ajoute une entrée à l'historique du contexte
   */
  async addToHistory(contextId: string, entry: { type: 'message' | 'call' | 'event', data: any }): Promise<void> {
    const context = this.contextCache.get(contextId);
    
    if (!context) {
      this.logger.warn(`Tentative d'ajout à l'historique d'un contexte non trouvé: ${contextId}`);
      return;
    }
    
    context.history.push({
      ...entry,
      timestamp: new Date()
    });
    
    context.lastUpdated = new Date();
    this.contextCache.set(contextId, context);
  }

  /**
   * Lie le contexte aux entités associées (conversation, appel)
   */
  private async linkContextToEntities(context: ConversationContext): Promise<void> {
    const { contextId, conversationId, callId } = context;
    
    if (conversationId) {
      await this.linkConversationToContext(conversationId, contextId);
    }
    
    if (callId) {
      await this.linkCallToContext(callId, contextId);
    }
  }

  /**
   * Lie un contexte à une conversation
   */
  private async linkConversationToContext(conversationId: string, contextId: string): Promise<void> {
    try {
      const conversation = await this.prisma.chatConversation.findUnique({
        where: { id: conversationId },
        select: { metadata: true }
      });
      
      const metadata = conversation?.metadata || {};
      
      await this.prisma.chatConversation.update({
        where: { id: conversationId },
        data: {
          metadata: {
            ...((metadata as Record<string, any>) || {}),
            contextId
          }
        }
      });
    } catch (error) {
      this.logger.error(`Erreur lors de la liaison du contexte à la conversation: ${error.message}`, error.stack);
    }
  }

  /**
   * Lie un contexte à un appel
   */
  private async linkCallToContext(callId: string, contextId: string): Promise<void> {
    try {
      const call = await this.prisma.voiceCall.findUnique({
        where: { id: callId },
        select: { metadata: true }
      });
      
      const metadata = call?.metadata || {};
      
      await this.prisma.voiceCall.update({
        where: { id: callId },
        data: {
          metadata: {
            ...((metadata as Record<string, any>) || {}),
            contextId
          }
        }
      });
    } catch (error) {
      this.logger.error(`Erreur lors de la liaison du contexte à l'appel: ${error.message}`, error.stack);
    }
  }

  /**
   * Récupère le contexte pour un canal spécifique
   */
  async getChannelContext(channelType: 'chat' | 'voice' | 'sms', identifiers: { conversationId?: string; callId?: string }): Promise<Record<string, any>> {
    const context = await this.getContext(identifiers);
    
    // Retourner les données spécifiques au canal plus les variables génériques
    return {
      ...context.variables,
      ...(context.channelData[channelType] || {})
    };
  }

  /**
   * Migre le contexte d'un canal à un autre (par exemple, du chat vers l'appel)
   */
  async migrateContext(fromChannel: { type: 'chat' | 'voice', id: string }, toChannel: { type: 'chat' | 'voice', id: string }): Promise<ConversationContext> {
    let fromId: { conversationId?: string, callId?: string } = {};
    let toId: { conversationId?: string, callId?: string } = {};
    
    // Définir les identifiants sources
    if (fromChannel.type === 'chat') {
      fromId.conversationId = fromChannel.id;
    } else {
      fromId.callId = fromChannel.id;
    }
    
    // Définir les identifiants cibles
    if (toChannel.type === 'chat') {
      toId.conversationId = toChannel.id;
    } else {
      toId.callId = toChannel.id;
    }
    
    // Récupérer le contexte source
    const sourceContext = await this.getContext(fromId);
    
    // Mettre à jour le contexte avec l'identifiant cible
    return this.updateContext(sourceContext.contextId, toId);
  }

  /**
   * Marque une transition de contexte entre canaux
   */
  async markChannelTransition(contextId: string, fromChannel: 'chat' | 'voice', toChannel: 'chat' | 'voice', metadata?: any): Promise<void> {
    await this.addToHistory(contextId, {
      type: 'event',
      data: {
        event: 'channel_transition',
        fromChannel,
        toChannel,
        metadata
      }
    });
  }

  /**
   * Persiste le contexte en base de données
   * Note: Cette méthode sera appelée périodiquement ou lors de la fermeture de l'application
   */
  async persistContexts(): Promise<void> {
    try {
      this.logger.log(`Persistance de ${this.contextCache.size} contextes en base de données`);
      
      for (const [contextId, context] of this.contextCache.entries()) {
        // Mettre à jour les références
        if (context.conversationId) {
          await this.linkConversationToContext(context.conversationId, contextId);
          
          // Sauvegarder les données importantes dans les métadonnées de la conversation
          const conversation = await this.prisma.chatConversation.findUnique({
            where: { id: context.conversationId },
            select: { metadata: true }
          });
          
          const metadata = conversation?.metadata || {};
          await this.prisma.chatConversation.update({
            where: { id: context.conversationId },
            data: {
              metadata: {
                ...((metadata as Record<string, any>) || {}),
                contextId,
                contextVariables: context.variables,
                contextLastUpdated: context.lastUpdated,
                contextHistory: context.history.slice(-20) // Limiter à 20 entrées pour éviter des métadonnées trop volumineuses
              }
            }
          });
        }
        
        if (context.callId) {
          await this.linkCallToContext(context.callId, contextId);
          
          // Sauvegarder les données importantes dans les métadonnées de l'appel
          const call = await this.prisma.voiceCall.findUnique({
            where: { id: context.callId },
            select: { metadata: true }
          });
          
          const metadata = call?.metadata || {};
          await this.prisma.voiceCall.update({
            where: { id: context.callId },
            data: {
              metadata: {
                ...((metadata as Record<string, any>) || {}),
                contextId,
                contextVariables: context.variables,
                contextLastUpdated: context.lastUpdated,
                contextHistory: context.history.slice(-20) // Limiter à 20 entrées
              }
            }
          });
        }
      }
      
      this.logger.log('Persistance des contextes terminée');
    } catch (error) {
      this.logger.error(`Erreur lors de la persistance des contextes: ${error.message}`, error.stack);
    }
  }
}