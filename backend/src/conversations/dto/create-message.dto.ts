import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsUUID } from 'class-validator';

export enum ContentType {
  TEXT = 'text',
  HTML = 'html',
  MARKDOWN = 'markdown',
  JSON = 'json',
  VOICE = 'voice'
}

export enum SenderType {
  USER = 'user',
  AGENT = 'agent',
  SYSTEM = 'system'
}

export class CreateMessageDto {
  @ApiProperty({ description: 'The content of the message' })
  @IsNotEmpty()
  @IsString()
  content: string;

  @ApiPropertyOptional({ description: 'The type of content', enum: ContentType, default: ContentType.TEXT })
  @IsOptional()
  @IsEnum(ContentType)
  contentType?: ContentType = ContentType.TEXT;

  @ApiProperty({ description: 'The type of sender', enum: SenderType })
  @IsNotEmpty()
  @IsEnum(SenderType)
  senderType: SenderType;

  @ApiPropertyOptional({ description: 'The ID of the message this is replying to' })
  @IsOptional()
  @IsUUID()
  replyToId?: string;

  @ApiPropertyOptional({ description: 'Additional metadata for the message' })
  @IsOptional()
  metadata?: Record<string, any>;
}