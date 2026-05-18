import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { ConversationsService } from './conversations.service';
import { ConversationsController } from './conversations.controller';
import { PrismaModule } from '../database/prisma.module';
import { MessagesService } from './messages.service';
import { AgentsService } from './agents.service';
import { WorkspacesService } from './workspaces.service';
import { MessagesController } from './messages.controller';
import { AgentsController } from './agents.controller';
import { WorkspacesController } from './workspaces.controller';
import { VoiceCallsService } from './voice-calls.service';
import { OutboundCallsService } from './outbound-calls.service';
import { VoiceCallsController } from './voice-calls.controller';
import { CallsController } from './calls.controller';
import { KnowledgeService } from './knowledge.service';
import { ConversationsGateway } from './gateways/conversations.gateway';
import { ContextService } from './context.service';
import { ContextController } from './context.controller';
import { ContextCleanupService } from './context-cleanup.service';

@Module({
  imports: [
    PrismaModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
    }),
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
  ],
  controllers: [
    ConversationsController,
    MessagesController,
    AgentsController,
    WorkspacesController,
    VoiceCallsController,
    CallsController,
    ContextController
  ],
  providers: [
    ConversationsService, 
    MessagesService, 
    AgentsService,
    VoiceCallsService,
    OutboundCallsService,
    WorkspacesService,
    KnowledgeService,
    ConversationsGateway,
    ContextService,
    ContextCleanupService
  ],
  exports: [
    ConversationsService, 
    MessagesService, 
    AgentsService,
    VoiceCallsService,
    OutboundCallsService,
    WorkspacesService,
    KnowledgeService,
    ConversationsGateway,
    ContextService
  ]
})
export class ConversationsModule {}