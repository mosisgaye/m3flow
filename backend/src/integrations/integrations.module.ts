// src/integrations/integrations.module.ts
import { Module } from '@nestjs/common';
import { RagModule } from '../rag/rag.module';
import { ConversationsModule } from '../conversations/conversations.module';

@Module({
  imports: [
    RagModule,
  
    ConversationsModule,
   
  ],

})
export class IntegrationsModule {}