import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsDateString } from 'class-validator';

export class VonageEventWebhookDto {
  @ApiProperty({ description: 'Unique identifier for the call' })
  @IsString()
  uuid: string;

  @ApiProperty({ description: 'Unique identifier for the conversation' })
  @IsString()
  conversation_uuid: string;

  @ApiProperty({ description: 'Current call status' })
  @IsString()
  status: string;

  @ApiProperty({ description: 'Call direction', enum: ['inbound', 'outbound'] })
  @IsString()
  direction: string;

  @ApiProperty({ description: 'Timestamp of the event' })
  @IsDateString()
  timestamp: string;

  @ApiProperty({ description: 'Phone number that made the call', required: false })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiProperty({ description: 'Phone number that received the call', required: false })
  @IsOptional()
  @IsString()
  to?: string;

  @ApiProperty({ description: 'Call duration in seconds', required: false })
  @IsOptional()
  @IsString()
  duration?: string;

  @ApiProperty({ description: 'Call start time', required: false })
  @IsOptional()
  @IsDateString()
  start_time?: string;

  @ApiProperty({ description: 'Call end time', required: false })
  @IsOptional()
  @IsDateString()
  end_time?: string;

  @ApiProperty({ description: 'Call rate', required: false })
  @IsOptional()
  @IsString()
  rate?: string;

  @ApiProperty({ description: 'Call price', required: false })
  @IsOptional()
  @IsString()
  price?: string;

  @ApiProperty({ description: 'Network details', required: false })
  @IsOptional()
  network?: any;

  @ApiProperty({ description: 'Additional custom data', required: false })
  @IsOptional()
  custom_data?: any;
}
