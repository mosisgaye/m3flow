import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Req } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';

@ApiTags('workspaces')
@Controller('workspaces')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new workspace' })
  create(
    @Body() createWorkspaceDto: any,
    @Req() req: Request
  ) {
    const userId = req.user['id'];
    return this.workspacesService.create({
      ...createWorkspaceDto,
      ownerId: userId
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all workspaces for current user' })
  findAll(
    @Req() req: Request,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    const userId = req.user['id'];
    return this.workspacesService.findAll(userId, { page, limit });
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get a workspace by slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.workspacesService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a workspace by ID' })
  findOne(@Param('id') id: string) {
    return this.workspacesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a workspace' })
  update(
    @Param('id') id: string,
    @Body() updateWorkspaceDto: any
  ) {
    return this.workspacesService.update(id, updateWorkspaceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a workspace' })
  remove(@Param('id') id: string) {
    return this.workspacesService.remove(id);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get workspace members' })
  getMembers(@Param('id') id: string) {
    return this.workspacesService.getMembers(id);
  }

  @Post(':id/members')
  @ApiOperation({ summary: 'Add a member to the workspace' })
  addMember(
    @Param('id') id: string,
    @Body() addMemberDto: any
  ) {
    return this.workspacesService.addMember(id, addMemberDto);
  }

  @Delete(':id/members/:userId')
  @ApiOperation({ summary: 'Remove a member from the workspace' })
  removeMember(
    @Param('id') id: string,
    @Param('userId') userId: string
  ) {
    return this.workspacesService.removeMember(id, userId);
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Get workspace statistics' })
  getStats(@Param('id') id: string) {
    return this.workspacesService.getWorkspaceStats(id);
  }
}