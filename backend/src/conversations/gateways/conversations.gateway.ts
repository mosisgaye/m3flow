import { WebSocketGateway, SubscribeMessage, MessageBody, ConnectedSocket, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { UseGuards, Injectable, Logger } from '@nestjs/common';
import { WsJwtGuard } from '../../common/guards/ws-jwt.guard';
import { ConversationsService } from '../conversations.service';
import { MessagesService } from '../messages.service';
import { WebSocketEvents } from '../models/conversation.model';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:3000'],
    credentials: true
  },
  namespace: 'conversations'
})
export class ConversationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients = new Map<string, Socket>();
  private readonly logger = new Logger(ConversationsGateway.name);
  
  constructor(
    private jwtService: JwtService,
    private conversationsService: ConversationsService,
    private messagesService: MessagesService
  ) {}

  async handleConnection(client: Socket) {
    try {
      // Authentification par token JWT
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      if (!token) {
        this.logger.warn('Connection attempt without token');
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      const userId = payload.sub;
      
      // Stocker l'ID utilisateur dans les données du socket
      client.data.userId = userId;
      
      // Enregistrer le client dans notre map
      this.connectedClients.set(userId, client);
      
      // Récupérer et rejoindre toutes les conversations actives de l'utilisateur
      const activeConversations = await this.conversationsService.findAllForUser(userId);
      if (activeConversations?.data) {
        activeConversations.data.forEach(conv => {
          client.join(`conversation:${conv.id}`);
          this.logger.debug(`User ${userId} joined conversation:${conv.id}`);
        });
      }
      
      this.logger.log(`Client connected: ${userId}`);
    } catch (error) {
      this.logger.error('Connection error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      this.connectedClients.delete(userId);
      this.logger.log(`Client disconnected: ${userId}`);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('joinConversation')
  handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string }
  ) {
    const userId = client.data.userId;
    const { conversationId } = data;
    
    // Vérifier si l'utilisateur a accès à cette conversation
    this.conversationsService.checkUserAccess(conversationId, userId)
      .then(hasAccess => {
        if (hasAccess) {
          client.join(`conversation:${conversationId}`);
          this.logger.debug(`User ${userId} joined conversation:${conversationId}`);
          
          return this.server.to(`conversation:${conversationId}`).emit('userJoined', {
            userId,
            conversationId,
            timestamp: new Date()
          });
        }
        throw new Error('Unauthorized');
      })
      .catch(error => {
        client.emit('error', { message: 'Cannot join conversation', error: error.message });
      });
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('leaveConversation')
  handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string }
  ) {
    const { conversationId } = data;
    const userId = client.data.userId;
    
    client.leave(`conversation:${conversationId}`);
    this.logger.debug(`User ${userId} left conversation:${conversationId}`);
    
    return this.server.to(`conversation:${conversationId}`).emit('userLeft', {
      userId,
      conversationId,
      timestamp: new Date()
    });
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: any // CreateMessageDto
  ) {
    try {
      const userId = client.data.userId;
      const { conversationId } = data;
      
      // Vérification des droits et validation
      const hasAccess = await this.conversationsService.checkUserAccess(conversationId, userId);
      if (!hasAccess) {
        throw new Error('Unauthorized');
      }
      
      // Sauvegarder le message dans la base de données
      const message = await this.messagesService.create(conversationId, {
        ...data,
        contentType: data.contentType || 'text',
        senderType: data.senderType || 'user'
      }, userId);
      
      // Emettre le message à tous les membres de la conversation
      this.server.to(`conversation:${conversationId}`).emit('messageReceived', message);
      
      // Si la conversation possède un agent AI, simuler une réponse
      const conversation = await this.conversationsService.findOne(conversationId);
      if (conversation?.agentId && data.senderType === 'user') {
        setTimeout(async () => {
          // Simuler un délai de réponse
          const agentTypingEvent = {
            agentId: conversation.agentId,
            conversationId,
            status: 'typing',
            timestamp: new Date()
          };
          
          this.server.to(`conversation:${conversationId}`).emit('agentStatus', agentTypingEvent);
          
          setTimeout(async () => {
            // Créer et envoyer une réponse générée
            const aiResponse = await this.messagesService.create(
              conversationId,
              {
                content: 'Cette réponse est générée automatiquement par l\'agent IA.',
                contentType: 'text',
                senderType: 'agent',
                metadata: { isAutomated: true }
              },
              null // pas d'userId pour message d'agent
            );
            
            this.server.to(`conversation:${conversationId}`).emit('messageReceived', aiResponse);
            
            // Mettre fin au statut "typing"
            this.server.to(`conversation:${conversationId}`).emit('agentStatus', {
              ...agentTypingEvent,
              status: 'idle'
            });
          }, 2000); // Délai pour la réponse
        }, 1000); // Délai avant de commencer à "taper"
      }
      
      return message;
    } catch (error) {
      this.logger.error('Failed to send message:', error);
      client.emit('error', {
        message: 'Failed to send message',
        error: error.message
      });
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('typing')
  handleTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string, isTyping: boolean }
  ) {
    const { conversationId, isTyping } = data;
    const userId = client.data.userId;
    
    this.logger.debug(`User ${userId} typing status in ${conversationId}: ${isTyping}`);
    
    return this.server.to(`conversation:${conversationId}`).emit('userTyping', {
      userId,
      conversationId,
      isTyping,
      timestamp: new Date()
    });
  }

  // Méthode pour notifier les utilisateurs des mises à jour
  notifyConversationUpdated(conversationId: string, data: any) {
    this.server.to(`conversation:${conversationId}`).emit('conversationUpdated', data);
  }

  // Méthode pour envoyer une notification de reconnexion à un client spécifique
  sendReconnectionInfo(userId: string, data: any) {
    const client = this.connectedClients.get(userId);
    if (client) {
      client.emit('reconnectInfo', data);
    }
  }
}