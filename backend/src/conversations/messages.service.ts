import { Injectable, Logger, NotFoundException, forwardRef, Inject } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { ConversationsService } from './conversations.service';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);
  
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => ConversationsService))
    private conversationsService: any // Pour éviter l'erreur de dépendance circulaire
  ) {}

  async create(conversationId: string, createMessageDto: any, userId?: string) {
    const { content, contentType, senderType, replyToId, metadata } = createMessageDto;
    
    try {
      // For WebSocket demo, we'll just create a simple message object
      const message = {
        id: Math.random().toString(36).substring(2, 15),
        conversationId,
        content,
        contentType: contentType || 'text',
        senderType: senderType || 'user',
        senderId: userId,
        timestamp: new Date(),
        sentAt: new Date().toISOString(),
        replyToId,
        metadata
      };
      
      this.logger.log(`Created message: ${JSON.stringify(message)}`);
      
      return message;
    } catch (error) {
      this.logger.error(`Error creating message: ${error.message}`);
      throw error;
    }
  }

  async findAll(conversationId: string, options: { page?: number; limit?: number } = {}) {
    const { page = 1, limit = 50 } = options;
    const skip = (page - 1) * limit;
    
    const [data, total] = await Promise.all([
      this.prisma.conversationMessage.findMany({
        where: {
          conversationId,
          isDeleted: false
        },
        skip,
        take: +limit,
        orderBy: {
          sentAt: 'asc'
        },
        include: {
          sender: {
            select: {
              id: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  avatarUrl: true
                }
              }
            }
          },
          replyTo: {
            include: {
              sender: {
                select: {
                  id: true,
                  profile: {
                    select: {
                      firstName: true,
                      lastName: true
                    }
                  }
                }
              }
            }
          }
        }
      }),
      this.prisma.conversationMessage.count({
        where: {
          conversationId,
          isDeleted: false
        }
      })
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
    return this.prisma.conversationMessage.findUnique({
      where: { id },
      include: {
        sender: {
          select: {
            id: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
                avatarUrl: true
              }
            }
          }
        },
        replyTo: true
      }
    });
  }

  async markAsDeleted(id: string) {
    return this.prisma.conversationMessage.update({
      where: { id },
      data: { isDeleted: true }
    });
  }
}