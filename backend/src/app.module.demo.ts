// src/app.module.demo.ts - Simple demo version
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// WebSocket demo
import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';

// Create a simple WebSocket gateway
@Injectable()
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL?.split(',') || ['http://localhost:3000'],
    credentials: true
  },
  namespace: 'conversations'
})
export class DemoGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients = new Map<string, Socket>();
  private readonly logger = new Logger(DemoGateway.name);

  async handleConnection(client: Socket) {
    try {
      const userId = 'demo-user-' + Math.random().toString(36).substring(7);
      
      // Store user ID in socket data
      client.data.userId = userId;
      
      // Store client in map
      this.connectedClients.set(userId, client);
      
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

  @SubscribeMessage('joinConversation')
  handleJoinConversation(client: Socket, data: { conversationId: string }) {
    const userId = client.data.userId;
    const { conversationId } = data;
    
    client.join(`conversation:${conversationId}`);
    this.logger.log(`User ${userId} joined conversation:${conversationId}`);
    
    return this.server.to(`conversation:${conversationId}`).emit('userJoined', {
      userId,
      conversationId,
      timestamp: new Date()
    });
  }

  @SubscribeMessage('leaveConversation')
  handleLeaveConversation(client: Socket, data: { conversationId: string }) {
    const { conversationId } = data;
    const userId = client.data.userId;
    
    client.leave(`conversation:${conversationId}`);
    this.logger.log(`User ${userId} left conversation:${conversationId}`);
    
    return this.server.to(`conversation:${conversationId}`).emit('userLeft', {
      userId,
      conversationId,
      timestamp: new Date()
    });
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(client: Socket, data: any) {
    try {
      const userId = client.data.userId;
      const { conversationId, content } = data;
      
      // Create a message object
      const message = {
        id: Math.random().toString(36).substring(7),
        conversationId,
        content,
        contentType: data.contentType || 'text',
        senderType: data.senderType || 'user',
        senderId: userId,
        timestamp: new Date(),
        sentAt: new Date().toISOString()
      };
      
      // Send to all clients in the conversation
      this.server.to(`conversation:${conversationId}`).emit('messageReceived', message);
      
      // Simulate an AI response
      if (data.senderType === 'user') {
        setTimeout(() => {
          // Simulate typing
          this.server.to(`conversation:${conversationId}`).emit('agentStatus', {
            agentId: 'demo-agent',
            conversationId,
            status: 'typing',
            timestamp: new Date()
          });
          
          setTimeout(() => {
            // Send AI response
            const aiResponse = {
              id: Math.random().toString(36).substring(7),
              conversationId,
              content: `This is an automated response to: "${content}"`,
              contentType: 'text',
              senderType: 'agent',
              senderId: 'demo-agent',
              timestamp: new Date(),
              sentAt: new Date().toISOString()
            };
            
            this.server.to(`conversation:${conversationId}`).emit('messageReceived', aiResponse);
            
            // Set agent status back to idle
            this.server.to(`conversation:${conversationId}`).emit('agentStatus', {
              agentId: 'demo-agent',
              conversationId,
              status: 'idle',
              timestamp: new Date()
            });
          }, 2000);
        }, 1000);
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

  @SubscribeMessage('typing')
  handleTyping(client: Socket, data: { conversationId: string, isTyping: boolean }) {
    const { conversationId, isTyping } = data;
    const userId = client.data.userId;
    
    this.logger.log(`User ${userId} typing status in ${conversationId}: ${isTyping}`);
    
    return this.server.to(`conversation:${conversationId}`).emit('userTyping', {
      userId,
      username: 'User-' + userId.substring(0, 4),
      conversationId,
      isTyping,
      timestamp: new Date()
    });
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    JwtModule.register({
      secret: 'demo-secret',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    DemoGateway
  ],
})
export class AppModuleDemo {}