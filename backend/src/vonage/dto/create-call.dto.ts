import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateCallDto {
  @ApiProperty({ description: 'Destination phone number' })
  @IsString()
  to: string;

  @ApiProperty({ description: 'Caller ID phone number', required: false })
  @IsOptional()
  @IsString()
  callerId?: string;

  @ApiProperty({ description: 'Webhook URL for call events' })
  @IsString()
  webhookUrl: string;

  @ApiProperty({ description: 'Event URL for call status updates', required: false })
  @IsOptional()
  @IsString()
  eventUrl?: string;

  @ApiProperty({ description: 'Custom data to attach to call', required: false })
  @IsOptional()
  customData?: any;
}
