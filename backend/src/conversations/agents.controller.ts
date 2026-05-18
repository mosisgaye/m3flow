import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, NotFoundException, BadRequestException } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { CreateAgentDto } from './dto/create-agent.dto';
import { UpdateAgentDto } from './dto/update-agent.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiQuery, ApiParam, ApiResponse } from '@nestjs/swagger';

@ApiTags('agents')
@Controller('agents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new agent' })
  @ApiResponse({ status: 201, description: 'The agent has been successfully created.' })
  @ApiResponse({ status: 400, description: 'Invalid input data.' })
  @ApiResponse({ status: 404, description: 'Workspace not found.' })
  create(@Body() createAgentDto: CreateAgentDto) {
    return this.agentsService.create(createAgentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all agents for a workspace' })
  @ApiQuery({ name: 'workspaceId', required: true, description: 'ID of the workspace' })
  @ApiQuery({ name: 'agentType', required: false, description: 'Filter by agent type (AI, HUMAN, HYBRID)' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Filter by active status (true, false)' })
  @ApiQuery({ name: 'visibility', required: false, description: 'Filter by visibility (PUBLIC, WORKSPACE, PRIVATE)' })
  @ApiQuery({ name: 'search', required: false, description: 'Search term for name or description' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number for pagination', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of items per page', type: Number })
  @ApiResponse({ status: 200, description: 'Returns all agents matching the criteria.' })
  @ApiResponse({ status: 404, description: 'Workspace not found.' })
  findAll(
    @Query('workspaceId') workspaceId: string,
    @Query('agentType') agentType?: string,
    @Query('isActive') isActive?: string,
    @Query('visibility') visibility?: string,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    if (!workspaceId) {
      throw new BadRequestException('workspaceId is required');
    }
    
    return this.agentsService.findAll(workspaceId, {
      agentType,
      isActive,
      visibility,
      search,
      page,
      limit
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get agent statistics for a workspace' })
  @ApiQuery({ name: 'workspaceId', required: true, description: 'ID of the workspace' })
  @ApiResponse({ status: 200, description: 'Returns statistics about agents in the workspace.' })
  @ApiResponse({ status: 404, description: 'Workspace not found.' })
  getStats(@Query('workspaceId') workspaceId: string) {
    if (!workspaceId) {
      throw new BadRequestException('workspaceId is required');
    }
    
    return this.agentsService.getAgentStats(workspaceId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an agent by ID' })
  @ApiParam({ name: 'id', description: 'The ID of the agent to retrieve' })
  @ApiResponse({ status: 200, description: 'Returns the agent details.' })
  @ApiResponse({ status: 404, description: 'Agent not found.' })
  findOne(@Param('id') id: string) {
    return this.agentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an agent' })
  @ApiParam({ name: 'id', description: 'The ID of the agent to update' })
  @ApiResponse({ status: 200, description: 'The agent has been successfully updated.' })
  @ApiResponse({ status: 404, description: 'Agent not found.' })
  update(@Param('id') id: string, @Body() updateAgentDto: UpdateAgentDto) {
    return this.agentsService.update(id, updateAgentDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an agent' })
  @ApiParam({ name: 'id', description: 'The ID of the agent to delete' })
  @ApiResponse({ status: 200, description: 'The agent has been successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Agent not found.' })
  @ApiResponse({ status: 409, description: 'Cannot delete agent with active conversations.' })
  remove(@Param('id') id: string) {
    return this.agentsService.remove(id);
  }

  @Post(':id/knowledge-sources/:sourceId')
  @ApiOperation({ summary: 'Add a knowledge source to an agent' })
  @ApiParam({ name: 'id', description: 'The ID of the agent' })
  @ApiParam({ name: 'sourceId', description: 'The ID of the knowledge source to add' })
  @ApiQuery({ name: 'priority', required: false, description: 'Priority level for this knowledge source', type: Number })
  @ApiResponse({ status: 200, description: 'The knowledge source has been added to the agent.' })
  @ApiResponse({ status: 404, description: 'Agent or knowledge source not found.' })
  addKnowledgeSource(
    @Param('id') id: string,
    @Param('sourceId') sourceId: string,
    @Query('priority') priority?: number
  ) {
    return this.agentsService.addKnowledgeSource(id, sourceId, priority);
  }

  @Delete(':id/knowledge-sources/:sourceId')
  @ApiOperation({ summary: 'Remove a knowledge source from an agent' })
  @ApiParam({ name: 'id', description: 'The ID of the agent' })
  @ApiParam({ name: 'sourceId', description: 'The ID of the knowledge source to remove' })
  @ApiResponse({ status: 200, description: 'The knowledge source has been removed from the agent.' })
  @ApiResponse({ status: 404, description: 'Agent not found.' })
  removeKnowledgeSource(
    @Param('id') id: string,
    @Param('sourceId') sourceId: string
  ) {
    return this.agentsService.removeKnowledgeSource(id, sourceId);
  }
}