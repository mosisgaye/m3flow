import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Req } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { MessagesService } from './messages.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

@ApiTags('conversations')
@Controller('conversations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ConversationsController {
  constructor(
    private readonly conversationsService: ConversationsService,
    private readonly messagesService: MessagesService
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new conversation' })
  create(@Body() createConversationDto: CreateConversationDto, @Req() req: Request) {
    const userId = req.user['id'];
    return this.conversationsService.create(createConversationDto, userId);
  }
  
  @Post('from-call/:callId')
  @ApiOperation({ summary: 'Create a new conversation from a voice call, transferring context' })
  createFromCall(
    @Param('callId') callId: string,
    @Body() createConversationDto: CreateConversationDto,
    @Req() req: Request
  ) {
    const userId = req.user['id'];
    return this.conversationsService.createFromCall(callId, createConversationDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all conversations for a workspace' })
  findAll(
    @Query('workspaceId') workspaceId: string,
    @Query('status') status?: string,
    @Query('agentId') agentId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    return this.conversationsService.findAll(workspaceId, {
      status,
      agentId,
      page,
      limit
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get conversation statistics for a workspace' })
  getStats(
    @Query('workspaceId') workspaceId: string,
    @Query('period') period?: string
  ) {
    return this.conversationsService.getConversationStats(workspaceId, period);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a conversation by ID' })
  findOne(@Param('id') id: string) {
    return this.conversationsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a conversation' })
  update(@Param('id') id: string, @Body() updateConversationDto: UpdateConversationDto) {
    return this.conversationsService.update(id, updateConversationDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a conversation' })
  remove(@Param('id') id: string) {
    return this.conversationsService.remove(id);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Add a message to a conversation' })
  addMessage(
    @Param('id') conversationId: string,
    @Body() createMessageDto: CreateMessageDto,
    @Req() req: Request
  ) {
    const userId = req.user['id'];
    return this.messagesService.create(conversationId, createMessageDto, userId);
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get messages for a conversation' })
  getMessages(
    @Param('id') conversationId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    return this.messagesService.findAll(conversationId, {
      page,
      limit
    });
  }
}