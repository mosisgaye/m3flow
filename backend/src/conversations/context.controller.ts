import { Controller, Get, Post, Body, Param, Query, UseGuards, NotFoundException, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ContextService } from './context.service';

@ApiTags('context')
@Controller('context')
@UseGuards(JwtAuthGuard)
export class ContextController {
  constructor(private readonly contextService: ContextService) {}

  @Get(':contextId')
  @ApiOperation({ summary: 'Récupérer un contexte par son ID' })
  @ApiParam({ name: 'contextId', description: 'ID du contexte' })
  @ApiResponse({ status: 200, description: 'Contexte trouvé' })
  @ApiResponse({ status: 404, description: 'Contexte non trouvé' })
  async getContext(@Param('contextId') contextId: string) {
    try {
      // On ne peut pas récupérer directement par l'ID du contexte car il est lié à des entités
      // Nous devrons donc d'abord trouver une entité liée à ce contexte
      const conversation = await this.findConversationByContextId(contextId);
      if (conversation) {
        return this.contextService.getContext({ conversationId: conversation.id });
      }
      
      const call = await this.findCallByContextId(contextId);
      if (call) {
        return this.contextService.getContext({ callId: call.id });
      }
      
      throw new NotFoundException(`Contexte avec l'ID ${contextId} non trouvé`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erreur lors de la récupération du contexte: ${error.message}`);
    }
  }

  @Get('conversation/:conversationId')
  @ApiOperation({ summary: 'Récupérer le contexte pour une conversation' })
  @ApiParam({ name: 'conversationId', description: 'ID de la conversation' })
  @ApiResponse({ status: 200, description: 'Contexte trouvé' })
  @ApiResponse({ status: 404, description: 'Conversation non trouvée' })
  async getConversationContext(@Param('conversationId') conversationId: string) {
    return this.contextService.getContext({ conversationId });
  }

  @Get('call/:callId')
  @ApiOperation({ summary: 'Récupérer le contexte pour un appel' })
  @ApiParam({ name: 'callId', description: 'ID de l\'appel' })
  @ApiResponse({ status: 200, description: 'Contexte trouvé' })
  @ApiResponse({ status: 404, description: 'Appel non trouvé' })
  async getCallContext(@Param('callId') callId: string) {
    return this.contextService.getContext({ callId });
  }

  @Get('channel/:channelType')
  @ApiOperation({ summary: 'Récupérer le contexte pour un canal spécifique' })
  @ApiParam({ name: 'channelType', description: 'Type de canal (chat, voice, sms)' })
  @ApiQuery({ name: 'conversationId', required: false, description: 'ID de la conversation' })
  @ApiQuery({ name: 'callId', required: false, description: 'ID de l\'appel' })
  @ApiResponse({ status: 200, description: 'Contexte du canal trouvé' })
  @ApiResponse({ status: 400, description: 'Paramètres invalides' })
  async getChannelContext(
    @Param('channelType') channelType: 'chat' | 'voice' | 'sms',
    @Query('conversationId') conversationId?: string,
    @Query('callId') callId?: string
  ) {
    if (!conversationId && !callId) {
      throw new BadRequestException('conversationId ou callId est requis');
    }
    
    if (channelType !== 'chat' && channelType !== 'voice' && channelType !== 'sms') {
      throw new BadRequestException('channelType doit être chat, voice ou sms');
    }
    
    return this.contextService.getChannelContext(channelType, { conversationId, callId });
  }

  @Post('migrate')
  @ApiOperation({ summary: 'Migrer un contexte d\'un canal à un autre' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        fromChannel: {
          type: 'object',
          properties: {
            type: { type: 'string', enum: ['chat', 'voice'] },
            id: { type: 'string' }
          }
        },
        toChannel: {
          type: 'object',
          properties: {
            type: { type: 'string', enum: ['chat', 'voice'] },
            id: { type: 'string' }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Contexte migré avec succès' })
  @ApiResponse({ status: 400, description: 'Paramètres invalides' })
  async migrateContext(
    @Body() data: {
      fromChannel: { type: 'chat' | 'voice', id: string },
      toChannel: { type: 'chat' | 'voice', id: string }
    }
  ) {
    const { fromChannel, toChannel } = data;
    
    if (!fromChannel || !toChannel || !fromChannel.id || !toChannel.id) {
      throw new BadRequestException('fromChannel et toChannel sont requis avec leurs identifiants');
    }
    
    return this.contextService.migrateContext(fromChannel, toChannel);
  }

  @Post(':contextId/update')
  @ApiOperation({ summary: 'Mettre à jour un contexte' })
  @ApiParam({ name: 'contextId', description: 'ID du contexte' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        variables: {
          type: 'object',
          additionalProperties: true
        },
        channelData: {
          type: 'object',
          properties: {
            chat: { type: 'object', additionalProperties: true },
            voice: { type: 'object', additionalProperties: true },
            sms: { type: 'object', additionalProperties: true }
          }
        }
      }
    }
  })
  @ApiResponse({ status: 200, description: 'Contexte mis à jour avec succès' })
  @ApiResponse({ status: 404, description: 'Contexte non trouvé' })
  async updateContext(
    @Param('contextId') contextId: string,
    @Body() data: {
      variables?: Record<string, any>,
      channelData?: {
        chat?: Record<string, any>,
        voice?: Record<string, any>,
        sms?: Record<string, any>
      }
    }
  ) {
    try {
      // On doit d'abord trouver une entité liée à ce contexte pour pouvoir le mettre à jour
      const conversation = await this.findConversationByContextId(contextId);
      const call = await this.findCallByContextId(contextId);
      
      if (!conversation && !call) {
        throw new NotFoundException(`Contexte avec l'ID ${contextId} non trouvé`);
      }
      
      return this.contextService.updateContext(contextId, {
        conversationId: conversation?.id,
        callId: call?.id,
        ...data
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erreur lors de la mise à jour du contexte: ${error.message}`);
    }
  }

  private async findConversationByContextId(contextId: string) {
    // Pour SQLite - recherche tous et filtrer manuellement
    const allConversations = await this.contextService['prisma'].chatConversation.findMany({
      take: 100 // Limite raisonnable
    });
    
    const filtered = allConversations.filter(conv => {
      try {
        const metadata = conv.metadata as any;
        return metadata?.contextId === contextId;
      } catch {
        return false;
      }
    });

    return filtered[0] || null;
  }

  private async findCallByContextId(contextId: string) {
    // Pour SQLite - recherche tous et filtrer manuellement
    const allCalls = await this.contextService['prisma'].voiceCall.findMany({
      take: 100 // Limite raisonnable
    });
    
    const filtered = allCalls.filter(call => {
      try {
        const metadata = call.metadata as any;
        return metadata?.contextId === contextId;
      } catch {
        return false;
      }
    });

    return filtered[0] || null;
  }
}