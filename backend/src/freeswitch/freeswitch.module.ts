// src/freeswitch/freeswitch.module.ts
import { Module } from '@nestjs/common';
import { FreeSwitchController } from './freeswitch.controller';
import { FreeSwitchService } from './freeswitch.service';
import { ConversationsModule } from '../conversations/conversations.module';
import { PrismaModule } from '../database/prisma.module';

@Module({
  imports: [
    PrismaModule,
    ConversationsModule, // Importe tous vos services voice existants
  ],
  controllers: [FreeSwitchController],
  providers: [FreeSwitchService],
  exports: [FreeSwitchService],
})
export class FreeSwitchModule {}