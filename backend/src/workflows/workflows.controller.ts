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
  UnauthorizedException
} from '@nestjs/common';
import { WorkflowsService } from './workflows.service';
import { WorkflowExecutionService } from './workflow-execution.service';
import { CreateWorkflowDto, UpdateWorkflowDto, ExecuteWorkflowDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('workflows')
@Controller('workflows')
@UseGuards(JwtAuthGuard)
export class WorkflowsController {
  constructor(
    private readonly workflowsService: WorkflowsService,
    private readonly workflowExecutionService: WorkflowExecutionService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new workflow' })
  @ApiResponse({ status: 201, description: 'The workflow has been successfully created.' })
  create(@Body() createWorkflowDto: CreateWorkflowDto, @Request() req) {
    return this.workflowsService.create(createWorkflowDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all workflows' })
  @ApiResponse({ status: 200, description: 'Return all workflows for the user\'s organization.' })
  async findAll(@Request() req) {
    try {
      console.log('GET /workflows endpoint called');
      console.log('User from request:', req.user);
      
      if (!req.user || !req.user.userId) {
        console.error('No user ID found in request');
        throw new UnauthorizedException('User not authenticated');
      }
      
      const result = await this.workflowsService.findAll(req.user.userId);
      return result;
    } catch (error) {
      console.error('Error in workflows.controller.findAll:', error);
      throw error;
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a workflow by ID' })
  @ApiResponse({ status: 200, description: 'Return the workflow.' })
  @ApiResponse({ status: 404, description: 'Workflow not found.' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.workflowsService.findOne(id, req.user.userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a workflow' })
  @ApiResponse({ status: 200, description: 'The workflow has been successfully updated.' })
  @ApiResponse({ status: 404, description: 'Workflow not found.' })
  update(
    @Param('id') id: string, 
    @Body() updateWorkflowDto: UpdateWorkflowDto,
    @Request() req,
  ) {
    return this.workflowsService.update(id, updateWorkflowDto, req.user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a workflow' })
  @ApiResponse({ status: 200, description: 'The workflow has been successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Workflow not found.' })
  remove(@Param('id') id: string, @Request() req) {
    return this.workflowsService.remove(id, req.user.userId);
  }

  @Post(':id/execute')
  @ApiOperation({ summary: 'Execute a workflow manually' })
  @ApiResponse({ status: 200, description: 'The workflow has been successfully executed.' })
  @ApiResponse({ status: 404, description: 'Workflow not found.' })
  execute(@Param('id') id: string, @Body() executeWorkflowDto: ExecuteWorkflowDto, @Request() req) {
    // Assurer que l'ID du workflow est correctement défini
    executeWorkflowDto.workflowId = id;
    return this.workflowExecutionService.executeWorkflow(executeWorkflowDto, req.user.userId);
  }

  @Get(':id/runs')
  @ApiOperation({ summary: 'Get execution history for a workflow' })
  @ApiResponse({ status: 200, description: 'Return the execution history.' })
  @ApiResponse({ status: 404, description: 'Workflow not found.' })
  findRuns(@Param('id') id: string, @Request() req) {
    return this.workflowsService.findRuns(id, req.user.userId);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle workflow active status' })
  @ApiResponse({ status: 200, description: 'The workflow status has been successfully toggled.' })
  @ApiResponse({ status: 404, description: 'Workflow not found.' })
  toggleStatus(@Param('id') id: string, @Body('isActive') isActive: boolean, @Request() req) {
    return this.workflowsService.toggleWorkflowStatus(id, isActive, req.user.userId);
  }
}