// src/documents/documents.controller.ts
import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Request,
    UseInterceptors,
    UploadedFile,
    HttpCode,
    HttpStatus,
    Query,
  } from '@nestjs/common';
  import { FileInterceptor } from '@nestjs/platform-express';
  import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
  import { DocumentsService } from './documents.service';
  import { CreateDocumentDto } from './dto/create-document.dto';
  import { UpdateDocumentDto } from './dto/update-document.dto';
  import { ShareDocumentDto } from './dto/share-document.dto';
  import { CreateVersionDto } from './dto/create-version.dto';
  import { CreateFolderDto } from './dto/create-folder.dto';
  import { UpdateFolderDto } from './dto/update-folder.dto';
  
  @Controller('documents')
  @UseGuards(JwtAuthGuard)
  export class DocumentsController {
    constructor(private readonly documentsService: DocumentsService) {}
  
    @Post()
    @UseInterceptors(FileInterceptor('file'))
    async create(
      @Body() createDocumentDto: CreateDocumentDto,
      @UploadedFile() file: Express.Multer.File,
      @Request() req,
    ) {
      return this.documentsService.create(createDocumentDto, req.user.sub, file);
    }
  
    @Get()
    async findAll(
      @Request() req,
      @Query('category') category?: string,
      @Query('tag') tag?: string,
      @Query('favorite') favorite?: string,
      @Query('archived') archived?: string,
      @Query('folderId') folderId?: string
    ) {
      const filters = {
        category,
        tag,
        isFavorite: favorite === 'true',
        isArchived: archived === 'true',
        folderId
      };
      
      return this.documentsService.findAll(req.user.sub, filters);
    }
  
    @Get('shared-with-me')
    async findSharedWithMe(@Request() req) {
      return this.documentsService.findSharedWithMe(req.user.sub);
    }
  
    @Get('shared-by-me')
    async findSharedByMe(@Request() req) {
      return this.documentsService.findSharedByMe(req.user.sub);
    }
  
    @Get(':id')
    async findOne(@Param('id') id: string, @Request() req) {
      // Incrémenter le compteur de vues lors de l'accès au document
      return this.documentsService.findOne(id, req.user.sub, true);
    }
  
    @Patch(':id')
    async update(
      @Param('id') id: string,
      @Body() updateDocumentDto: UpdateDocumentDto,
      @Request() req,
    ) {
      return this.documentsService.update(id, updateDocumentDto, req.user.sub);
    }
  
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(
      @Param('id') id: string, 
      @Request() req,
      @Query('permanent') permanent?: string
    ) {
      // Si permanent=true, supprimer définitivement, sinon archiver
      const isPermanent = permanent === 'true';
      await this.documentsService.remove(id, req.user.sub, isPermanent);
      return;
    }
  
    @Get(':id/versions')
    async findVersions(@Param('id') id: string, @Request() req) {
      return this.documentsService.findVersions(id, req.user.sub);
    }
  
    @Post(':id/versions')
    @UseInterceptors(FileInterceptor('file'))
    async createVersion(
      @Param('id') id: string,
      @Body() createVersionDto: CreateVersionDto,
      @UploadedFile() file: Express.Multer.File,
      @Request() req,
    ) {
      return this.documentsService.createVersion(id, createVersionDto, req.user.sub, file);
    }
  
    @Get(':id/versions/:versionId')
    async findVersion(
      @Param('id') id: string,
      @Param('versionId') versionId: string,
      @Request() req,
    ) {
      return this.documentsService.findVersion(id, versionId, req.user.sub);
    }
  
    @Post(':id/share')
    async shareDocument(
      @Param('id') id: string,
      @Body() shareDocumentDto: ShareDocumentDto,
      @Request() req,
    ) {
      return this.documentsService.shareDocument(id, shareDocumentDto, req.user.sub);
    }
  
    @Get(':id/shares')
    async findShares(@Param('id') id: string, @Request() req) {
      return this.documentsService.findShares(id, req.user.sub);
    }
  
    @Patch(':id/shares/:shareId')
    async updateShare(
      @Param('id') id: string,
      @Param('shareId') shareId: string,
      @Body() data: { permission?: string; isActive?: boolean },
      @Request() req,
    ) {
      return this.documentsService.updateShare(id, shareId, data, req.user.sub);
    }
  
    @Delete(':id/shares/:shareId')
    @HttpCode(HttpStatus.NO_CONTENT)
    async removeShare(
      @Param('id') id: string,
      @Param('shareId') shareId: string,
      @Request() req,
    ) {
      await this.documentsService.removeShare(id, shareId, req.user.sub);
      return;
    }
    
    // Endpoints pour les dossiers
    @Post('folders')
    async createFolder(
      @Body() createFolderDto: CreateFolderDto,
      @Request() req,
    ) {
      return this.documentsService.createFolder(createFolderDto, req.user.sub);
    }
    
    @Get('folders')
    async findAllFolders(
      @Request() req,
      @Query('parentId') parentId?: string,
    ) {
      return this.documentsService.findAllFolders(req.user.sub, parentId);
    }
    
    @Get('folders/:id')
    async findOneFolder(
      @Param('id') id: string,
      @Request() req,
    ) {
      return this.documentsService.findOneFolder(id, req.user.sub);
    }
    
    @Patch('folders/:id')
    async updateFolder(
      @Param('id') id: string,
      @Body() updateFolderDto: UpdateFolderDto,
      @Request() req,
    ) {
      return this.documentsService.updateFolder(id, updateFolderDto, req.user.sub);
    }
    
    @Delete('folders/:id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async removeFolder(
      @Param('id') id: string,
      @Request() req,
    ) {
      await this.documentsService.removeFolder(id, req.user.sub);
      return;
    }
    
    // Endpoints pour les catégories
    @Get('categories')
    async getAllCategories(
      @Request() req,
    ) {
      return this.documentsService.getAllCategories(req.user.sub);
    }
    
    // Endpoints pour les tags
    @Get('tags')
    async getAllTags(
      @Request() req,
    ) {
      return this.documentsService.getAllTags(req.user.sub);
    }
  }