import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateKnowledgeBaseDto } from './dto/create-knowledge-base.dto';
import { UpdateKnowledgeBaseDto } from './dto/update-knowledge-base.dto';

@Injectable()
export class KnowledgeBaseService {
  private readonly logger = new Logger(KnowledgeBaseService.name);
  
  constructor(private readonly prisma: PrismaService) {}

  async create(createKnowledgeBaseDto: CreateKnowledgeBaseDto) {
    this.logger.log(`Creating knowledge base: ${createKnowledgeBaseDto.name}`);
    
    // Create the knowledge base in the database
    const knowledgeBase = await this.prisma.chatKnowledgeSource.create({
      data: {
        name: createKnowledgeBaseDto.name,
        description: createKnowledgeBaseDto.description,
        status: 'ACTIVE',
        sourceType: 'CUSTOM',
        config: {},
        workspaceId: createKnowledgeBaseDto.organizationId,
        createdById: createKnowledgeBaseDto.createdById || '00000000-0000-0000-0000-000000000000', // Default creator ID if not provided
      },
    });
    
    return knowledgeBase;
  }

  async findAll() {
    return await this.prisma.chatKnowledgeSource.findMany({
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findAllByOrganization(organizationId: string) {
    return await this.prisma.chatKnowledgeSource.findMany({
      where: { workspaceId: organizationId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const knowledgeBase = await this.prisma.chatKnowledgeSource.findUnique({
      where: { id },
      include: {
        documents: {
          select: {
            id: true,
            title: true,
            fileType: true,
            chunkCount: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10, // Just include the 10 most recent documents
        },
      },
    });
    
    if (!knowledgeBase) {
      throw new NotFoundException(`Knowledge base with ID ${id} not found`);
    }
    
    return knowledgeBase;
  }

  async update(id: string, updateKnowledgeBaseDto: UpdateKnowledgeBaseDto) {
    // Check if knowledge base exists
    await this.findOne(id);
    
    // Update the knowledge base
    this.logger.log(`Updating knowledge base ${id}`);
    const updated = await this.prisma.chatKnowledgeSource.update({
      where: { id },
      data: {
        name: updateKnowledgeBaseDto.name,
        description: updateKnowledgeBaseDto.description,
      },
    });
    
    return updated;
  }

  async remove(id: string) {
    // Check if knowledge base exists
    await this.findOne(id);
    
    // Delete the knowledge base
    this.logger.log(`Deleting knowledge base ${id}`);
    await this.prisma.chatKnowledgeSource.delete({
      where: { id },
    });
    
    return { id, deleted: true };
  }

  async getStats(id: string) {
    // Check if knowledge base exists
    const knowledgeBase = await this.findOne(id);
    
    // Get document counts by type
    const typeCounts = await this.prisma.chatKnowledgeDocument.groupBy({
      by: ['fileType'],
      where: { knowledgeSourceId: id },
      _count: true,
    });
    
    // For status, we'll use a simpler approach as ChatKnowledgeDocuments don't have status field
    const documentCount = await this.prisma.chatKnowledgeDocument.count({
      where: { knowledgeSourceId: id }
    });
    
    // For status stats, we'll create a simplified object
    const statusStats = {
      active: documentCount,
      processing: 0,
      error: 0
    };
    
    const typeStats = {};
    typeCounts.forEach(item => {
      typeStats[item.fileType.toLowerCase()] = item._count;
    });
    
    return {
      id: knowledgeBase.id,
      name: knowledgeBase.name,
      documentCount: documentCount,
      status: knowledgeBase.status || 'ACTIVE',
      statusStats,
      typeStats,
      createdAt: knowledgeBase.createdAt,
      updatedAt: knowledgeBase.updatedAt,
    };
  }
}
