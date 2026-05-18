// src/freeswitch/freeswitch.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { VoiceCallsService } from '../conversations/voice-calls.service';
import { ContextService } from '../conversations/context.service';
import { OutboundCallsService } from '../conversations/outbound-calls.service';
import { ConfigService } from '@nestjs/config';

export interface CallStats {
  totalCalls: number;
  activeCalls: number;
  completedCalls: number;
  failedCalls: number;
  averageDuration: number;
  successRate: number;
}

export interface CustomerInfo {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  tier?: 'VIP' | 'Premium' | 'Standard';
  call_count?: number;
  last_interaction?: Date;
  context_id?: string;
}

@Injectable()
export class FreeSwitchService {
  private readonly logger = new Logger(FreeSwitchService.name);
  private callStats: Map<string, any> = new Map();

  constructor(
    private readonly prisma: PrismaService,
    private readonly voiceCallsService: VoiceCallsService,
    private readonly contextService: ContextService,
    private readonly outboundCallsService: OutboundCallsService,
    private readonly configService: ConfigService,
  ) {}

  // =============================================================
  // ROUTAGE DES APPELS
  // =============================================================

  /**
   * Route un appel vers l'assistant IA
   */
  async routeToAI(caller: string, dest: string, uuid?: string) {
    this.logger.log(`🤖 Routing to AI: ${caller} → ${dest} (${uuid})`);
    
    try {
      // Lookup client pour contexte
      const customer = await this.lookupCustomer(caller);
      
      // Créer ou récupérer contexte
      const context = await this.contextService.getContext({
        callId: uuid || `fs_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
      });
      
      // Enrichir contexte avec données client et appel
      await this.contextService.updateContext(context.contextId, {
        variables: {
          caller,
          dest,
          uuid,
          customer_data: customer,
          call_type: 'ai_assistant',
          started_at: new Date().toISOString()
        },
        channelData: {
          voice: {
            freeswitch_uuid: uuid,
            caller_number: caller,
            destination: dest,
            provider: 'freeswitch'
          }
        }
      });
      
      // Décision de routage basée sur le profil client
      if (customer?.tier === 'VIP') {
        this.logger.log(`🌟 VIP Client detected: ${customer.name} - Direct to agent`);
        
        return {
          action: "play_and_transfer",
          audio_file: "sounds/vip_welcome.wav",
          transfer_destination: "1001 XML default", // Premier agent VIP
          context_id: context.contextId
        };
      }
      
      // Client standard : IA d'abord
      return {
        action: "ai_conversation",
        context: {
          context_id: context.contextId,
          customer_name: customer?.name || 'Client',
          customer_tier: customer?.tier || 'Standard',
          call_history: customer?.call_count || 0,
          last_interaction: customer?.last_interaction,
          uuid: uuid
        }
      };
      
    } catch (error) {
      this.logger.error(`AI Routing Error: ${error.message}`, error.stack);
      
      return {
        action: "play_and_transfer",
        audio_file: "sounds/technical_difficulty.wav",
        transfer_destination: "1001 XML default",
        error: error.message
      };
    }
  }

  /**
   * Route un appel vers un agent humain
   */
  async routeToAgent(caller: string, dest: string, uuid?: string) {
    this.logger.log(`👤 Routing to Agent: ${caller} → ${dest} (${uuid})`);
    
    try {
      // Lookup client
      const customer = await this.lookupCustomer(caller);
      
      // Créer contexte enrichi pour l'agent
      const context = await this.contextService.getContext({
        callId: uuid || `fs_agent_${Date.now()}`
      });
      
      await this.contextService.updateContext(context.contextId, {
        variables: {
          caller,
          dest,
          uuid,
          customer_data: customer,
          call_type: 'agent_direct',
          agent_extension: dest,
          started_at: new Date().toISOString()
        },
        channelData: {
          voice: {
            freeswitch_uuid: uuid,
            agent_extension: dest,
            caller_number: caller,
            context_available: true
          }
        }
      });
      
      // Enregistrer l'appel dans les stats
      await this.recordCallEvent('agent_direct', caller, dest, uuid);
      
      return {
        action: "immediate_transfer",
        destination: `${dest} XML default`,
        context_id: context.contextId
      };
      
    } catch (error) {
      this.logger.error(`Agent Routing Error: ${error.message}`, error.stack);
      
      return {
        action: "immediate_transfer",
        destination: `${dest} XML default`,
        error: error.message
      };
    }
  }

  /**
   * Route un appel de campagne
   */
  async routeToCampaign(caller: string, dest: string, uuid?: string) {
    this.logger.log(`📞 Routing to Campaign: ${caller} → ${dest} (${uuid})`);
    
    try {
      // Extraire l'ID de campagne
      const campaignId = dest.replace('campaign_', '');
      
      // Créer contexte campagne
      const context = await this.contextService.getContext({
        callId: uuid || `fs_campaign_${Date.now()}`
      });
      
      await this.contextService.updateContext(context.contextId, {
        variables: {
          caller,
          dest,
          uuid,
          campaign_id: campaignId,
          call_type: 'campaign',
          started_at: new Date().toISOString()
        },
        channelData: {
          voice: {
            freeswitch_uuid: uuid,
            campaign_id: campaignId,
            caller_number: caller
          }
        }
      });
      
      return {
        action: "campaign_bridge",
        campaign_id: campaignId,
        context_id: context.contextId,
        bridge_data: {
          campaignId,
          phoneNumber: caller,
          uuid,
          source: 'freeswitch'
        }
      };
      
    } catch (error) {
      this.logger.error(`Campaign Routing Error: ${error.message}`, error.stack);
      
      return {
        action: "play_and_transfer",
        audio_file: "sounds/campaign_error.wav",
        transfer_destination: "9196 XML default",
        error: error.message
      };
    }
  }

  // =============================================================
  // LOOKUP ET ENRICHISSEMENT
  // =============================================================

  /**
   * Lookup client CRM complet
   */
  async lookupCustomer(phone: string): Promise<CustomerInfo | null> {
    try {
      // Nettoyer le numéro
      const cleanPhone = phone.replace(/\D/g, '');
      
      this.logger.log(`🔍 Customer Lookup: ${phone} (cleaned: ${cleanPhone})`);
      
      // Recherche dans la base utilisateurs
      const user = await this.prisma.user.findFirst({
        where: {
          OR: [
            { phone: { contains: cleanPhone } },
            { phone: { contains: phone } },
          ]
        },
        select: {
          id: true,
          email: true,
          phone: true,
          profile: {
            select: {
              firstName: true,
              lastName: true,
            }
          }
        }
      });

      if (user) {
        // Enrichir avec historique d'appels
        const callHistory = await this.getCallHistory(user.id);
        const tier = this.determineCustomerTier(user);
        const fullName = user.profile
          ? `${user.profile.firstName || ''} ${user.profile.lastName || ''}`.trim()
          : undefined;

        const customerInfo: CustomerInfo = {
          id: user.id,
          name: fullName || undefined,
          email: user.email,
          phone: user.phone,
          tier,
          call_count: callHistory.total,
          last_interaction: callHistory.lastCall
        };

        this.logger.log(`✅ Customer found: ${fullName || user.email} (${tier})`);
        return customerInfo;
      }
      
      // Si pas trouvé dans users, chercher dans conversations/appels récents
      const recentCall = await this.prisma.voiceCall.findFirst({
        where: {
          metadata: {
            path: ['caller_number'],
            equals: phone
          }
        },
        orderBy: {
          startedAt: 'desc'
        },
        include: {
          agent: true
        }
      });

      if (recentCall) {
        this.logger.log(`📞 Recent call found for ${phone}`);
        return {
          phone,
          tier: 'Standard',
          call_count: 1,
          last_interaction: recentCall.startedAt
        };
      }
      
      this.logger.log(`❌ No customer found for ${phone}`);
      return null;
      
    } catch (error) {
      this.logger.error(`Customer Lookup Error: ${error.message}`, error.stack);
      return null;
    }
  }

  /**
   * Historique d'appels client
   */
  private async getCallHistory(userId: string) {
    try {
      const calls = await this.prisma.voiceCall.findMany({
        where: {
          // Adapter selon votre modèle de liaison user ↔ calls
          metadata: {
            path: ['customer_id'],
            equals: userId
          }
        },
        orderBy: {
          startedAt: 'desc'
        },
        take: 10
      });

      return {
        total: calls.length,
        lastCall: calls[0]?.startedAt || null,
        calls: calls
      };

    } catch (error) {
      this.logger.error(`Call History Error: ${error.message}`, error.stack);
      return { total: 0, lastCall: null, calls: [] };
    }
  }

  /**
   * Déterminer le tier client
   */
  private determineCustomerTier(user: any): 'VIP' | 'Premium' | 'Standard' {
    // Logique business pour déterminer le niveau
    if (user.email?.includes('vip') || user.email?.includes('premium')) {
      return 'VIP';
    }
    
    if (user.email?.includes('enterprise') || user.name?.toLowerCase().includes('ceo')) {
      return 'Premium';
    }
    
    return 'Standard';
  }

  // =============================================================
  // TRAITEMENT IA
  // =============================================================

  /**
   * Traitement conversation IA
   */
  async processAIConversation(data: {
    audio?: string;
    text?: string;
    contextId?: string;
    uuid?: string;
  }) {
    try {
      this.logger.log(`🧠 Processing AI conversation: ${data.contextId}`);
      
      // Récupérer le contexte
      let context = null;
      if (data.contextId) {
        try {
          // Vous devrez adapter cette partie selon votre ContextService
          context = await this.contextService.getContext({
            callId: data.uuid || data.contextId
          });
        } catch (error) {
          this.logger.warn(`Context not found: ${data.contextId}`);
        }
      }
      
      // Pour l'instant, traitement simple
      // Vous pouvez étendre avec votre logique IA/RAG
      const responseText = this.generateAIResponse(data.text, context);
      
      // Générer TTS via votre service existant
      try {
        const ttsResult = await this.voiceCallsService.textToSpeech(responseText);
        
        // Sauvegarder l'audio temporairement (vous pouvez adapter)
        const audioPath = `/tmp/ai_response_${Date.now()}.wav`;
        
        return {
          action: "continue",
          response_text: responseText,
          response_audio: audioPath,
          next_action: "listen_for_response"
        };
        
      } catch (ttsError) {
        this.logger.error(`TTS Error: ${ttsError.message}`);
        
        return {
          action: "continue",
          response_text: responseText,
          response_audio: null,
          next_action: "transfer_to_agent"
        };
      }
      
    } catch (error) {
      this.logger.error(`AI Processing Error: ${error.message}`, error.stack);
      
      return {
        action: "error",
        message: "Je rencontre des difficultés techniques.",
        next_action: "transfer_to_agent"
      };
    }
  }

  /**
   * Générer réponse IA simple (à étendre avec votre système RAG)
   */
  private generateAIResponse(text: string, context: any): string {
    // Réponses de base - vous pouvez intégrer votre système RAG ici
    const responses = [
      "Bonjour ! Je suis votre assistant IA. Comment puis-je vous aider aujourd'hui ?",
      "Je comprends votre demande. Laissez-moi vérifier les informations disponibles.",
      "Merci pour votre patience. Je vais vous mettre en relation avec un agent spécialisé.",
      "Parfait ! Je vais traiter votre demande immédiatement."
    ];
    
    // Logique simple basée sur le contexte
    if (context?.variables?.customer_tier === 'VIP') {
      return "Bonjour ! En tant que client VIP, je vais immédiatement vous mettre en relation avec notre équipe dédiée.";
    }
    
    if (text?.toLowerCase().includes('urgence')) {
      return "Je comprends que c'est urgent. Je vais vous connecter directement avec un agent.";
    }
    
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // =============================================================
  // GESTION DES ÉVÉNEMENTS
  // =============================================================

  /**
   * Gestion des événements FreeSWITCH
   */
  async handleEvent(eventData: {
    eventName: string;
    uuid: string;
    eventData?: Record<string, any>;
  }) {
    try {
      this.logger.log(`📡 Processing Event: ${eventData.eventName} - ${eventData.uuid}`);
      
      switch (eventData.eventName) {
        case 'CHANNEL_CREATE':
          await this.handleChannelCreate(eventData);
          break;
          
        case 'CHANNEL_ANSWER':
          await this.handleChannelAnswer(eventData);
          break;
          
        case 'CHANNEL_HANGUP':
          await this.handleChannelHangup(eventData);
          break;
          
        case 'DTMF':
          await this.handleDTMF(eventData);
          break;
          
        default:
          this.logger.debug(`Unhandled event: ${eventData.eventName}`);
      }
      
    } catch (error) {
      this.logger.error(`Event Handler Error: ${error.message}`, error.stack);
    }
  }

  private async handleChannelCreate(eventData: any) {
    // Appel créé
    await this.recordCallEvent('channel_create', null, null, eventData.uuid);
  }

  private async handleChannelAnswer(eventData: any) {
    // Appel connecté
    await this.recordCallEvent('channel_answer', null, null, eventData.uuid);
  }

  private async handleChannelHangup(eventData: any) {
    // Appel terminé
    await this.recordCallEvent('channel_hangup', null, null, eventData.uuid);
  }

  private async handleDTMF(eventData: any) {
    // Touche pressée
    this.logger.log(`🔢 DTMF: ${eventData.eventData?.digit} - ${eventData.uuid}`);
  }

  // =============================================================
  // STATISTIQUES ET MONITORING
  // =============================================================

  /**
   * Enregistrer événement d'appel
   */
  private async recordCallEvent(
    eventType: string,
    caller?: string,
    destination?: string,
    uuid?: string
  ) {
    try {
      const event = {
        type: eventType,
        uuid,
        caller,
        destination,
        timestamp: new Date().toISOString()
      };
      
      // Stocker en mémoire pour stats temps réel
      const key = uuid || `${eventType}_${Date.now()}`;
      this.callStats.set(key, event);
      
      // Nettoyer les anciens events (garder seulement 1000)
      if (this.callStats.size > 1000) {
        const firstKey = this.callStats.keys().next().value;
        this.callStats.delete(firstKey);
      }
      
    } catch (error) {
      this.logger.error(`Record Call Event Error: ${error.message}`, error.stack);
    }
  }

  /**
   * Obtenir les statistiques
   */
  async getStats(): Promise<CallStats> {
    try {
      const events = Array.from(this.callStats.values());
      
      const createEvents = events.filter(e => e.type === 'channel_create');
      const answerEvents = events.filter(e => e.type === 'channel_answer');
      const hangupEvents = events.filter(e => e.type === 'channel_hangup');
      
      const successRate = createEvents.length > 0 
        ? (answerEvents.length / createEvents.length) * 100 
        : 0;
      
      return {
        totalCalls: createEvents.length,
        activeCalls: answerEvents.length - hangupEvents.length,
        completedCalls: hangupEvents.length,
        failedCalls: Math.max(0, createEvents.length - answerEvents.length),
        averageDuration: 0, // À calculer selon vos besoins
        successRate: Math.round(successRate * 100) / 100
      };
      
    } catch (error) {
      this.logger.error(`Get Stats Error: ${error.message}`, error.stack);
      
      return {
        totalCalls: 0,
        activeCalls: 0,
        completedCalls: 0,
        failedCalls: 0,
        averageDuration: 0,
        successRate: 0
      };
    }
  }

  // =============================================================
  // UTILITAIRES
  // =============================================================

  /**
   * Nettoyer les ressources
   */
  onModuleDestroy() {
    this.callStats.clear();
  }
}