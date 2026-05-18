import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsUUID, IsArray } from 'class-validator';

export class CreateConversationDto {
  @ApiProperty({ description: 'The workspace ID this conversation belongs to' })
  @IsNotEmpty()
  @IsUUID()
  workspaceId: string;

  @ApiPropertyOptional({ description: 'The ID of the agent for this conversation' })
  @IsOptional()
  @IsUUID()
  agentId?: string;

  @ApiPropertyOptional({ description: 'A title for the conversation' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'Additional metadata for the conversation' })
  @IsOptional()
  metadata?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Tags to categorize the conversation' })
  @IsOptional()
  @IsArray()
  tags?: string[];
  
  @ApiPropertyOptional({ description: 'Initial context data for this conversation' })
  @IsOptional()
  contextData?: Record<string, any>;
}