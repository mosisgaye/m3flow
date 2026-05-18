// src/documents/dto/create-version.dto.ts
import { IsOptional, IsString } from 'class-validator';

export class CreateVersionDto {
  @IsOptional()
  @IsString()
  content?: string;

  // Note: le fichier sera géré par multer et n'est pas nécessaire dans ce DTO
}