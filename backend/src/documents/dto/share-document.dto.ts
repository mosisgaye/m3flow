// src/documents/dto/share-document.dto.ts
import { IsEmail, IsNotEmpty, IsOptional, IsString, IsUUID, IsIn, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class ShareDocumentDto {
  @IsOptional()
  @IsEmail({}, { message: 'Veuillez entrer un email valide' })
  email?: string;

  @IsOptional()
  @IsUUID('4')
  userId?: string;

  @IsNotEmpty({ message: 'La permission est requise' })
  @IsString()
  @IsIn(['view', 'edit'], { message: 'La permission doit être "view" ou "edit"' })
  permission: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  expiresAt?: Date;
}