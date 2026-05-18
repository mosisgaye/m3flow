import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class QueryDto {
  @ApiProperty({ description: 'Query string to search for in the knowledge base' })
  @IsString()
  @IsNotEmpty()
  query: string;

  @ApiProperty({ description: 'ID of the knowledge base to search in' })
  @IsString()
  @IsNotEmpty()
  knowledgeBaseId: string;
}
