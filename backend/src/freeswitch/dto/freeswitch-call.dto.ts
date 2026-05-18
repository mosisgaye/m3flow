// src/freeswitch/dto/freeswitch-call.dto.ts
import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class FreeSwitchCallStartDto {
  @ApiProperty({ description: 'Caller phone number' })
  @IsString()
  caller: string;

  @ApiProperty({ description: 'Destination number/extension' })
  @IsString()
  dest: string;

  @ApiPropertyOptional({ description: 'FreeSWITCH call UUID' })
  @IsOptional()
  @IsString()
  uuid?: string;

  @ApiPropertyOptional({ description: 'Additional call metadata' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class FreeSwitchBridgeDto {
  @ApiProperty({ description: 'Phone number to call' })
  @IsString()
  phoneNumber: string;

  @ApiProperty({ description: 'Agent ID to assign' })
  @IsString()
  agentId: string;

  @ApiPropertyOptional({ description: 'Caller ID to use' })
  @IsOptional()
  @IsString()
  callerId?: string;

  @ApiPropertyOptional({ description: 'Conversation ID to link' })
  @IsOptional()
  @IsString()
  conversationId?: string;

  @ApiPropertyOptional({ description: 'Context data to transfer' })
  @IsOptional()
  @IsObject()
  contextData?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Campaign ID if this is a campaign call' })
  @IsOptional()
  @IsString()
  campaignId?: string;
}

export class FreeSwitchEventDto {
  @ApiProperty({ description: 'Event name' })
  @IsString()
  eventName: string;

  @ApiProperty({ description: 'Call UUID' })
  @IsString()
  uuid: string;

  @ApiPropertyOptional({ description: 'Event data' })
  @IsOptional()
  @IsObject()
  eventData?: Record<string, any>;
}