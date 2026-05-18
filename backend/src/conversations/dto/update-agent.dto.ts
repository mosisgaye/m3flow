import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, IsEnum, IsObject, IsArray, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AgentType, AgentVisibility, AgentStatus, PromptTemplateDto, AgentLanguageDto } from './create-agent.dto';

export class UpdateAgentDto {
  @ApiPropertyOptional({ description: 'Name of the agent' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Description of the agent' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Type of agent', enum: AgentType })
  @IsOptional()
  @IsEnum(AgentType)
  agentType?: AgentType;

  @ApiPropertyOptional({ description: 'Whether the agent is active', enum: AgentStatus })
  @IsOptional()
  @IsEnum(AgentStatus)
  status?: AgentStatus;

  @ApiPropertyOptional({ description: 'Agent profile ID for human agents' })
  @IsOptional()
  @IsUUID()
  agentProfileId?: string;

  @ApiPropertyOptional({ description: 'URL to the agent avatar' })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiPropertyOptional({ description: 'Icon name for the agent' })
  @IsOptional()
  @IsString()
  iconName?: string;

  @ApiPropertyOptional({ description: 'Prompt templates for agent responses' })
  @IsOptional()
  @IsObject()
  prompts?: Record<string, string>;

  @ApiPropertyOptional({ description: 'Predefined prompt templates' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PromptTemplateDto)
  promptTemplates?: PromptTemplateDto[];

  @ApiPropertyOptional({ description: 'Languages supported by the agent' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AgentLanguageDto)
  languages?: AgentLanguageDto[];

  @ApiPropertyOptional({ description: 'AI model to use' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ description: 'Knowledge base IDs to connect to the agent' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  knowledgeBaseIds?: string[];

  @ApiPropertyOptional({ description: 'Configuration for AI models' })
  @IsOptional()
  @IsObject()
  modelConfig?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Voice configuration for the agent' })
  @IsOptional()
  @IsObject()
  voiceConfig?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Description of the agent persona/personality' })
  @IsOptional()
  @IsString()
  persona?: string;

  @ApiPropertyOptional({ description: 'Visibility of the agent', enum: AgentVisibility })
  @IsOptional()
  @IsEnum(AgentVisibility)
  visibility?: AgentVisibility;

  @ApiPropertyOptional({ description: 'Webhook URLs for agent integrations' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  webhookUrls?: string[];
}
