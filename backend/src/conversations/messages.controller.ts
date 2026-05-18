import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

@ApiTags('messages')
@Controller('messages')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post('conversations/:conversationId')
  @ApiOperation({ summary: 'Create a new message in a conversation' })
  create(
    @Param('conversationId') conversationId: string,
    @Body() createMessageDto: CreateMessageDto,
    @Req() req: Request
  ) {
    const userId = req.user['id'];
    return this.messagesService.create(conversationId, createMessageDto, userId);
  }

  @Get('conversations/:conversationId')
  @ApiOperation({ summary: 'Get all messages for a conversation' })
  findAll(
    @Param('conversationId') conversationId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    return this.messagesService.findAll(conversationId, { page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a message by ID' })
  findOne(@Param('id') id: string) {
    return this.messagesService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Mark a message as deleted' })
  remove(@Param('id') id: string) {
    return this.messagesService.markAsDeleted(id);
  }
}