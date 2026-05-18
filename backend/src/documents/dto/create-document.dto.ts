// src/documents/dto/create-document.dto.ts
import { IsNotEmpty, IsOptional, IsString, MaxLength, IsArray, IsBoolean } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateDocumentDto {
  @IsNotEmpty({ message: 'Le titre est requis' })
  @IsString()
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map(tag => tag.trim());
    }
    return value;
  })
  tags?: string[];

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isFavorite?: boolean;

  @IsOptional()
  @IsString()
  folderId?: string;

  // Note: le fichier sera géré par multer et n'est pas nécessaire dans ce DTO
}