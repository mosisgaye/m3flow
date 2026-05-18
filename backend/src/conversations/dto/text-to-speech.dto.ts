import { IsString, IsOptional, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TextToSpeechDto {
  @ApiProperty({
    description: 'The text that will be converted to speech',
    example: 'Hello, this is a test of the ElevenLabs text to speech API integration.'
  })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({
    description: 'The voice ID to use for speech synthesis',
    example: '21m00Tcm4TlvDq8ikWAM',
    required: false
  })
  @IsString()
  @IsOptional()
  voiceId?: string;

  @ApiProperty({
    description: 'The model ID to use for speech synthesis',
    example: 'eleven_monolingual_v1',
    required: false
  })
  @IsString()
  @IsOptional()
  model?: string;
}