import { Module } from '@nestjs/common';
import { RagService } from './rag.service';
import { RagController } from './rag.controller';
import { VectorDBService } from './vectordb.service';
import { EmbeddingsService } from './embeddings.service';
import { DocumentProcessorService } from './document-processor.service';
import { PrismaModule } from '../database/prisma.module';
import { KnowledgeBaseService } from './knowledge-base.service';

@Module({
  imports: [PrismaModule],
  controllers: [RagController],
  providers: [
    RagService,
    VectorDBService,
    EmbeddingsService,
    DocumentProcessorService,
    KnowledgeBaseService,
  ],
  exports: [RagService, KnowledgeBaseService],
})
export class RagModule {}