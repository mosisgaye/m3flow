import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateKnowledgeBaseDto {
  @ApiProperty({ description: 'Name of the knowledge base' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: 'Description of the knowledge base' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Organization ID that owns this knowledge base' })
  @IsString()
  @IsNotEmpty()
  organizationId: string;
  
  @ApiPropertyOptional({ description: 'ID of the user creating this knowledge base' })
  @IsString()
  @IsUUID()
  @IsOptional()
  createdById?: string;
}
