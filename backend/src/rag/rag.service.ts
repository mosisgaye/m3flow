import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { VectorDBService } from './vectordb.service';
import { EmbeddingsService } from './embeddings.service';
import { DocumentProcessorService } from './document-processor.service';
import { promises as fs } from 'fs';
import * as path from 'path';
import * as os from 'os';

@Injectable()
export class RagService {
  private readonly logger = new Logger(RagService.name);
  
  constructor(
    private readonly prisma: PrismaService,
    private readonly vectorDB: VectorDBService,
    private readonly embeddings: EmbeddingsService,
    private readonly documentProcessor: DocumentProcessorService,
  ) {}

  async query(query: string, knowledgeBaseId: string) {
    this.logger.log(`Querying: "${query}" against knowledge base ${knowledgeBaseId}`);
    
    // 1. Get vector embedding for the query
    const queryEmbedding = await this.embeddings.createEmbedding(query);
    
    // 2. Search for similar chunks in the vector database
    const similarChunks = await this.vectorDB.searchSimilar(knowledgeBaseId, queryEmbedding, 5);
    
    // 3. Get the full context from the chunks
    const context = similarChunks.map(chunk => chunk.text).join('\n\n');
    
    // 4. Generate answer using LLM with RAG
    const answer = await this.generateRAGResponse(query, context);
    
    // 5. Return results with citations
    return {
      answer,
      sources: similarChunks.map(chunk => ({
        text: chunk.text,
        metadata: chunk.metadata,
        similarity: chunk.similarity,
      })),
    };
  }

  async processDocument(knowledgeBaseId: string, file: Express.Multer.File) {
    this.logger.log(`Processing document for knowledge base ${knowledgeBaseId}`);
    
    // 1. Validate knowledge base exists
    const knowledgeBase = await this.prisma.chatKnowledgeSource.findUnique({
      where: { id: knowledgeBaseId },
    });
    
    if (!knowledgeBase) {
      throw new NotFoundException(`Knowledge base with ID ${knowledgeBaseId} not found`);
    }
    
    // 2. Save file temporarily
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'rag-'));
    const filePath = path.join(tempDir, file.originalname);
    await fs.writeFile(filePath, file.buffer);
    
    // 3. Create document record
    const document = await this.prisma.chatKnowledgeDocument.create({
      data: {
        title: file.originalname,
        content: '',
        fileType: path.extname(file.originalname).substring(1),
        knowledgeSourceId: knowledgeBaseId,
      },
    });
    
    // 4. Process document asynchronously
    this.processDocumentAsync(document.id, filePath, knowledgeBaseId);
    
    return {
      id: document.id,
      status: 'PROCESSING',
      message: 'Document upload started. Processing in progress.',
    };
  }

  private async processDocumentAsync(documentId: string, filePath: string, knowledgeBaseId: string) {
    try {
      // 1. Parse document to extract text
      const extractedText = await this.documentProcessor.extractText(filePath);
      
      // 2. Chunk the text
      const chunks = await this.documentProcessor.chunkText(extractedText);
      
      // 3. Create embeddings and store in vector DB
      let chunkCount = 0;
      for (const [index, chunk] of chunks.entries()) {
        const embedding = await this.embeddings.createEmbedding(chunk);
        
        await this.vectorDB.storeEmbedding({
          id: `${documentId}-chunk-${index}`,
          text: chunk,
          embedding,
          metadata: {
            documentId,
            knowledgeBaseId,
            chunkIndex: index,
          },
        });
        chunkCount++;
      }
      
      // 4. Update document status
      await this.prisma.chatKnowledgeDocument.update({
        where: { id: documentId },
        data: {
          chunkCount,
          updatedAt: new Date(),
        },
      });
      
      // 5. Clean up temp file
      await fs.unlink(filePath);
      this.logger.log(`Document ${documentId} processed successfully with ${chunkCount} chunks`);
    } catch (error) {
      this.logger.error(`Error processing document ${documentId}: ${error.message}`, error.stack);
      
      // Update document status to error
      await this.prisma.chatKnowledgeDocument.update({
        where: { id: documentId },
        data: {
          metadata: { 
            error: error.message,
            processingStatus: 'FAILED'
          },
        },
      });
      
      // Try to clean up temp file if it exists
      try {
        await fs.unlink(filePath);
      } catch (e) {
        // Ignore cleanup errors
      }
    }
  }

  private async generateRAGResponse(query: string, context: string) {
    // This would typically call an LLM API (OpenAI, Claude, etc.)
    // For simplicity, we're just returning a mock response
    return `Here is an answer based on the retrieved documents: The information you're asking about is related to ${query}. Based on the context, I can tell you that ${context.substring(0, 200)}... [Additional AI-generated content would go here]`;
  }

  async getDocuments(knowledgeBaseId: string, filters?: { status?: string; type?: string }) {
    const where = {
      knowledgeSourceId: knowledgeBaseId,
      ...(filters?.type ? { fileType: filters.type } : {}),
    };

    const documents = await this.prisma.chatKnowledgeDocument.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return documents;
  }

  async getDocument(knowledgeBaseId: string, documentId: string) {
    const document = await this.prisma.chatKnowledgeDocument.findFirst({
      where: {
        id: documentId,
        knowledgeSourceId: knowledgeBaseId,
      },
    });

    if (!document) {
      throw new NotFoundException(`Document with ID ${documentId} not found in knowledge base ${knowledgeBaseId}`);
    }

    return document;
  }

  async deleteDocument(knowledgeBaseId: string, documentId: string) {
    // 1. Check if document exists
    const document = await this.getDocument(knowledgeBaseId, documentId);

    // 2. Delete document chunks from vector DB
    await this.vectorDB.deleteByMetadata({
      documentId,
      knowledgeSourceId: knowledgeBaseId,
    });

    // 3. Delete document from database
    await this.prisma.chatKnowledgeDocument.delete({
      where: { id: documentId },
    });

    return { id: documentId, deleted: true };
  }

  async reindexKnowledgeBase(knowledgeBaseId: string) {
    // 1. Validate knowledge base exists
    const knowledgeBase = await this.prisma.chatKnowledgeSource.findUnique({
      where: { id: knowledgeBaseId },
    });

    if (!knowledgeBase) {
      throw new NotFoundException(`Knowledge base with ID ${knowledgeBaseId} not found`);
    }

    // 2. Set knowledge base to reindexing state
    await this.prisma.chatKnowledgeSource.update({
      where: { id: knowledgeBaseId },
      data: { status: 'PROCESSING' },
    });

    // 3. Start reindexing process asynchronously
    this.reindexKnowledgeBaseAsync(knowledgeBaseId);

    return {
      id: knowledgeBaseId,
      status: 'PROCESSING',
      message: 'Reindexing started',
    };
  }

  private async reindexKnowledgeBaseAsync(knowledgeBaseId: string) {
    try {
      // 1. Delete all vectors for this knowledge base
      await this.vectorDB.deleteByMetadata({ knowledgeSourceId: knowledgeBaseId });

      // 2. Get all processed documents
      const documents = await this.prisma.chatKnowledgeDocument.findMany({
        where: {
          knowledgeSourceId: knowledgeBaseId,
        },
      });

      // 3. Update knowledge base document count
      await this.prisma.chatKnowledgeSource.update({
        where: { id: knowledgeBaseId },
        data: { fileCount: documents.length },
      });

      // 4. Reindex each document
      // In a real system, you might want to use a queue here
      for (const document of documents) {
        // This is simplified - in a real system, you would retrieve the document content again
        // from your document storage and reprocess it
        await this.prisma.chatKnowledgeDocument.update({
          where: { id: document.id },
          data: { 
            metadata: { 
              ...(document.metadata as Record<string, any> || {}),
              processingStatus: 'PROCESSING' 
            } 
          },
        });

        // Mock document processing - in a real system, you would reprocess the document
        await new Promise(resolve => setTimeout(resolve, 1000));

        await this.prisma.chatKnowledgeDocument.update({
          where: { id: document.id },
          data: { 
            metadata: { 
              ...(document.metadata as Record<string, any> || {}),
              processingStatus: 'PROCESSED' 
            } 
          },
        });
      }

      // 5. Update knowledge base status
      await this.prisma.chatKnowledgeSource.update({
        where: { id: knowledgeBaseId },
        data: { status: 'ACTIVE' },
      });

      this.logger.log(`Reindexing completed for knowledge base ${knowledgeBaseId}`);
    } catch (error) {
      this.logger.error(`Error reindexing knowledge base ${knowledgeBaseId}: ${error.message}`, error.stack);

      // Update knowledge base status to error
      await this.prisma.chatKnowledgeSource.update({
        where: { id: knowledgeBaseId },
        data: { 
          status: 'FAILED',
          config: {
            error: error.message
          }
        },
      });
    }
  }
}
