import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString } from 'class-validator';

export class VonageAnswerWebhookDto {
  @ApiProperty({ description: 'Unique identifier for the call' })
  @IsString()
  uuid: string;

  @ApiProperty({ description: 'Unique identifier for the conversation' })
  @IsString()
  conversation_uuid: string;

  @ApiProperty({ description: 'Phone number that made the call' })
  @IsString()
  from: string;

  @ApiProperty({ description: 'Phone number that received the call' })
  @IsString()
  to: string;

  @ApiProperty({ description: 'Call direction', enum: ['inbound', 'outbound'] })
  @IsString()
  direction: string;

  @ApiProperty({ description: 'Timestamp when call started' })
  @IsDateString()
  timestamp: string;

  @ApiProperty({ description: 'Call status when webhook triggered' })
  @IsString()
  status: string;

  @ApiProperty({ description: 'Additional custom data', required: false })
  @IsOptional()
  custom_data?: any;
}
