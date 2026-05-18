import { Injectable, Logger, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { ContextService } from './context.service';

@Injectable()
export class ConversationsService {
  private readonly logger = new Logger(ConversationsService.name);
  
  constructor(
    private prisma: PrismaService,
    private contextService: ContextService
  ) {}

  async create(createConversationDto: CreateConversationDto, userId: string) {
    const { workspaceId, agentId, title, metadata = {}, tags, contextData } = createConversationDto;
    
    // Créer la conversation
    const conversation = await this.prisma.chatConversation.create({
      data: {
        workspaceId,
        agentId,
        title,
        metadata,
        tags: tags || [],
        status: 'ACTIVE',
        startedAt: new Date()
      },
      include: {
        agent: true,
        messages: {
          take: 1,
          orderBy: {
            sentAt: 'desc'
          }
        }
      }
    });
    
    // Initialiser le contexte si des données sont fournies
    try {
      const context = await this.contextService.getContext({ conversationId: conversation.id });
      
      // Mettre à jour le contexte avec les données fournies si nécessaire
      if (contextData) {
        await this.contextService.updateContext(context.contextId, {
          variables: contextData,
          conversationId: conversation.id,
          channelData: {
            chat: contextData
          }
        });
      }
      
      // Enregistrer le contextId dans les métadonnées de la conversation
      await this.prisma.chatConversation.update({
        where: { id: conversation.id },
        data: {
          metadata: {
            ...metadata,
            contextId: context.contextId
          }
        }
      });
      
      this.logger.debug(`Contexte initialisé pour la conversation ${conversation.id} avec contextId ${context.contextId}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'initialisation du contexte: ${error.message}`, error.stack);
    }
    
    return conversation;
  }

  /**
   * Crée une nouvelle conversation à partir d'un appel vocal
   * Cette méthode permet de transférer le contexte d'un appel vers une nouvelle conversation
   */
  async createFromCall(callId: string, createConversationDto: CreateConversationDto, userId: string) {
    const { workspaceId, agentId, title, metadata = {}, tags } = createConversationDto;
    
    // Récupérer le contexte de l'appel
    const callContext = await this.contextService.getContext({ callId });
    
    // Créer la conversation
    const conversation = await this.prisma.chatConversation.create({
      data: {
        workspaceId,
        agentId,
        title: title || `Conversation suite à l'appel ${callId}`,
        metadata: {
          ...metadata,
          contextId: callContext.contextId,
          fromCallId: callId
        },
        tags: tags || [],
        status: 'ACTIVE',
        startedAt: new Date()
      },
      include: {
        agent: true,
        messages: {
          take: 1,
          orderBy: {
            sentAt: 'desc'
          }
        }
      }
    });
    
    // Marquer la transition du canal vocal vers le chat
    await this.contextService.markChannelTransition(
      callContext.contextId,
      'voice',
      'chat',
      { userId, conversationId: conversation.id }
    );
    
    // Mettre à jour le contexte avec l'ID de la nouvelle conversation
    await this.contextService.updateContext(callContext.contextId, {
      conversationId: conversation.id
    });
    
    this.logger.log(`Nouvelle conversation ${conversation.id} créée à partir de l'appel ${callId} avec contexte partagé`);
    
    return conversation;
  }

  async findAll(workspaceId: string, filters: any = {}) {
    const { status, agentId, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;
    
    const where = {
      workspaceId,
      ...(status && { status }),
      ...(agentId && { agentId })
    };

    const [data, total] = await Promise.all([
      this.prisma.chatConversation.findMany({
        where,
        skip,
        take: +limit,
        orderBy: {
          startedAt: 'desc'
        },
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
              agentType: true
            }
          },
          messages: {
            take: 1,
            orderBy: {
              sentAt: 'desc'
            }
          }
        }
      }),
      this.prisma.chatConversation.count({ where })
    ]);

    return {
      data,
      meta: {
        total,
        page: +page,
        limit: +limit,
        totalPages: Math.ceil(total / +limit)
      }
    };
  }

  async findOne(id: string) {
    // For WebSocket demo purposes, return a mocked conversation
    return {
      id,
      title: `Conversation ${id}`,
      status: 'ACTIVE',
      agentId: 'agent-1',
      startedAt: new Date(),
      updatedAt: new Date()
    };
  }

  async update(id: string, updateConversationDto: UpdateConversationDto) {
    const { title, status, agentId, metadata, tags } = updateConversationDto;
    
    const data: any = {};
    if (title !== undefined) data.title = title;
    if (status !== undefined) data.status = status;
    if (agentId !== undefined) data.agentId = agentId;
    if (metadata !== undefined) data.metadata = metadata;
    if (tags !== undefined) data.tags = tags;
    
    // Si on termine la conversation, ajouter la date de fin
    if (status === 'ENDED') {
      data.endedAt = new Date();
    }
    
    return this.prisma.chatConversation.update({
      where: { id },
      data,
      include: {
        agent: true
      }
    });
  }

  async remove(id: string) {
    // Note: Une suppression logique serait préférable dans un système de production
    return this.prisma.chatConversation.delete({
      where: { id }
    });
  }
  
  async getConversationStats(workspaceId: string, period: string = 'week') {
    let dateFilter: Date;
    const now = new Date();
    
    switch (period) {
      case 'day':
        dateFilter = new Date(now.setDate(now.getDate() - 1));
        break;
      case 'week':
        dateFilter = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        dateFilter = new Date(now.setMonth(now.getMonth() - 1));
        break;
      case 'year':
        dateFilter = new Date(now.setFullYear(now.getFullYear() - 1));
        break;
      default:
        dateFilter = new Date(now.setDate(now.getDate() - 7));
    }
    
    const [total, active, ended, messagesCount, averageMessagesPerConversation] = await Promise.all([
      this.prisma.chatConversation.count({
        where: { 
          workspaceId,
          startedAt: { gte: dateFilter }
        }
      }),
      this.prisma.chatConversation.count({
        where: { 
          workspaceId,
          status: 'ACTIVE',
          startedAt: { gte: dateFilter }
        }
      }),
      this.prisma.chatConversation.count({
        where: { 
          workspaceId,
          status: 'ENDED',
          startedAt: { gte: dateFilter }
        }
      }),
      this.prisma.conversationMessage.count({
        where: {
          conversation: {
            workspaceId,
            startedAt: { gte: dateFilter }
          }
        }
      }),
      this.prisma.$queryRaw`
        SELECT COALESCE(AVG(message_count), 0) as average
        FROM (
          SELECT c.id, COUNT(m.id) as message_count
          FROM "ChatConversation" c
          LEFT JOIN "ConversationMessage" m ON c."id" = m."conversationId"
          WHERE c."workspaceId" = ${workspaceId}
          AND c."startedAt" >= ${dateFilter}
          GROUP BY c.id
        ) as conversation_messages
      `
    ]);
    
    return {
      total,
      active,
      ended,
      messagesCount,
      averageMessagesPerConversation: Number(averageMessagesPerConversation[0]?.average || 0)
    };
  }
  
  async findAllForUser(userId: string, filters: any = {}) {
    try {
      // For WebSocket demo purposes, return mocked conversations
      const mockConversations = [
        {
          id: '1',
          title: 'Technical Support',
          status: 'ACTIVE',
          agentId: 'agent-1',
          agent: {
            id: 'agent-1',
            name: 'Support Bot',
            agentType: 'AI',
            avatarUrl: '/avatars/bot.jpg'
          },
          messages: [
            {
              id: 'm1',
              conversationId: '1',
              content: 'How can I help you?',
              contentType: 'text',
              senderType: 'agent',
              timestamp: new Date(),
              sentAt: new Date().toISOString()
            }
          ],
          startedAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '2',
          title: 'Sales Inquiry',
          status: 'ACTIVE',
          agentId: 'agent-2',
          agent: {
            id: 'agent-2',
            name: 'Sales Agent',
            agentType: 'HUMAN',
            avatarUrl: '/avatars/sales.jpg'
          },
          messages: [
            {
              id: 'm2',
              conversationId: '2',
              content: 'I\'d like to know more about your pricing.',
              contentType: 'text',
              senderType: 'user',
              timestamp: new Date(),
              sentAt: new Date().toISOString()
            }
          ],
          startedAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      return {
        data: mockConversations,
        meta: {
          total: 2,
          page: 1,
          limit: 20,
          totalPages: 1
        }
      };
    } catch (error) {
      this.logger.error(`Error finding conversations for user ${userId}:`, error);
      throw error;
    }
  }
  
  async checkUserAccess(conversationId: string, userId: string): Promise<boolean> {
    // For WebSocket demo, we'll just allow all access
    this.logger.log(`Checking access for user ${userId} to conversation ${conversationId}`);
    return true;
  }
  
  // Add a method to process new messages
  async processNewMessage(message: any) {
    this.logger.log(`Processing new message: ${JSON.stringify(message)}`);
    // This would contain logic to handle the message, such as AI processing or other business logic
    return message;
  }
}