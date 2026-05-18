import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsUUID, IsEnum, IsObject, IsArray, IsBoolean, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum AgentType {
  AI = 'AI',
  HUMAN = 'HUMAN',
  HYBRID = 'HYBRID',
  CALLER = 'CALLER'
}

export enum AgentVisibility {
  PUBLIC = 'PUBLIC',
  WORKSPACE = 'WORKSPACE',
  PRIVATE = 'PRIVATE'
}

export enum AgentStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE'
}

export class PromptTemplateDto {
  @ApiProperty({ description: 'Template name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Template content' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ description: 'Available variables in the template' })
  @IsOptional()
  @IsArray()
  variables?: string[];
}

export class AgentLanguageDto {
  @ApiProperty({ description: 'Language code (e.g., en, fr, es)' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ description: 'Language name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Whether this is the primary language' })
  @IsBoolean()
  isPrimary: boolean;
}

export class CreateAgentDto {
  @ApiProperty({ description: 'The workspace ID this agent belongs to' })
  @IsNotEmpty()
  @IsUUID()
  workspaceId: string;

  @ApiProperty({ description: 'Name of the agent' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: 'Description of the agent' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Type of agent', enum: AgentType })
  @IsNotEmpty()
  @IsEnum(AgentType)
  agentType: AgentType;

  @ApiPropertyOptional({ description: 'Status of the agent', enum: AgentStatus })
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

  @ApiPropertyOptional({ description: 'Visibility of the agent', enum: AgentVisibility, default: AgentVisibility.WORKSPACE })
  @IsOptional()
  @IsEnum(AgentVisibility)
  visibility?: AgentVisibility;

  @ApiPropertyOptional({ description: 'Webhook URLs for agent integrations' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  webhookUrls?: string[];

  @ApiPropertyOptional({ description: 'Call scripts for outbound calls' })
  @IsOptional()
  @IsObject()
  callScripts?: Record<string, string>;

  @ApiPropertyOptional({ description: 'Phone capabilities configuration' })
  @IsOptional()
  @IsObject()
  phoneConfig?: {
    provider: string; // PhoneProvider
    capabilities: string[]; // PhoneCapability[]
    maxConcurrentCalls?: number;
    autoDialMode?: boolean;
    callerId?: string;
  };
}
