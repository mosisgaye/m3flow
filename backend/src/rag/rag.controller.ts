import { Controller, Get, Post, Body, Param, Delete, UploadedFile, UseInterceptors, BadRequestException, Query, Patch } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RagService } from './rag.service';
import { KnowledgeBaseService } from './knowledge-base.service';
import { CreateKnowledgeBaseDto } from './dto/create-knowledge-base.dto';
import { UpdateKnowledgeBaseDto } from './dto/update-knowledge-base.dto';
import { QueryDto } from './dto/query.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';

@ApiTags('rag')
@Controller('rag')
export class RagController {
  constructor(
    private readonly ragService: RagService,
    private readonly knowledgeBaseService: KnowledgeBaseService,
  ) {}

  @Post('query')
  @ApiOperation({ summary: 'Query the RAG system' })
  @ApiResponse({ status: 200, description: 'Returns the answer and relevant sources' })
  async query(@Body() queryDto: QueryDto) {
    return await this.ragService.query(queryDto.query, queryDto.knowledgeBaseId);
  }

  @Get('knowledge-bases')
  @ApiOperation({ summary: 'Get all knowledge bases' })
  @ApiResponse({ status: 200, description: 'Returns all knowledge bases' })
  async getAllKnowledgeBases() {
    return await this.knowledgeBaseService.findAll();
  }

  @Get('knowledge-bases/:id')
  @ApiOperation({ summary: 'Get a knowledge base by ID' })
  @ApiResponse({ status: 200, description: 'Returns the knowledge base' })
  @ApiResponse({ status: 404, description: 'Knowledge base not found' })
  async getKnowledgeBase(@Param('id') id: string) {
    return await this.knowledgeBaseService.findOne(id);
  }

  @Post('knowledge-bases')
  @ApiOperation({ summary: 'Create a new knowledge base' })
  @ApiResponse({ status: 201, description: 'Knowledge base created successfully' })
  async createKnowledgeBase(@Body() createKnowledgeBaseDto: CreateKnowledgeBaseDto) {
    return await this.knowledgeBaseService.create(createKnowledgeBaseDto);
  }

  @Patch('knowledge-bases/:id')
  @ApiOperation({ summary: 'Update a knowledge base' })
  @ApiResponse({ status: 200, description: 'Knowledge base updated successfully' })
  @ApiResponse({ status: 404, description: 'Knowledge base not found' })
  async updateKnowledgeBase(
    @Param('id') id: string,
    @Body() updateKnowledgeBaseDto: UpdateKnowledgeBaseDto,
  ) {
    return await this.knowledgeBaseService.update(id, updateKnowledgeBaseDto);
  }

  @Delete('knowledge-bases/:id')
  @ApiOperation({ summary: 'Delete a knowledge base' })
  @ApiResponse({ status: 200, description: 'Knowledge base deleted successfully' })
  @ApiResponse({ status: 404, description: 'Knowledge base not found' })
  async deleteKnowledgeBase(@Param('id') id: string) {
    return await this.knowledgeBaseService.remove(id);
  }

  @Post('knowledge-bases/:id/documents')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a document to a knowledge base' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Document uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file type or size' })
  async uploadDocument(
    @Param('id') knowledgeBaseId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    return await this.ragService.processDocument(knowledgeBaseId, file);
  }

  @Get('knowledge-bases/:id/documents')
  @ApiOperation({ summary: 'Get all documents in a knowledge base' })
  @ApiResponse({ status: 200, description: 'Returns all documents in the knowledge base' })
  async getDocuments(
    @Param('id') knowledgeBaseId: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
  ) {
    return await this.ragService.getDocuments(knowledgeBaseId, { status, type });
  }

  @Get('knowledge-bases/:id/documents/:documentId')
  @ApiOperation({ summary: 'Get a document by ID' })
  @ApiResponse({ status: 200, description: 'Returns the document' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async getDocument(
    @Param('id') knowledgeBaseId: string,
    @Param('documentId') documentId: string,
  ) {
    return await this.ragService.getDocument(knowledgeBaseId, documentId);
  }

  @Delete('knowledge-bases/:id/documents/:documentId')
  @ApiOperation({ summary: 'Delete a document from a knowledge base' })
  @ApiResponse({ status: 200, description: 'Document deleted successfully' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  async deleteDocument(
    @Param('id') knowledgeBaseId: string,
    @Param('documentId') documentId: string,
  ) {
    return await this.ragService.deleteDocument(knowledgeBaseId, documentId);
  }

  @Post('knowledge-bases/:id/reindex')
  @ApiOperation({ summary: 'Reindex all documents in a knowledge base' })
  @ApiResponse({ status: 202, description: 'Reindexing started' })
  async reindexKnowledgeBase(@Param('id') knowledgeBaseId: string) {
    return await this.ragService.reindexKnowledgeBase(knowledgeBaseId);
  }
}
