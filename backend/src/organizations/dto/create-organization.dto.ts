// src/organizations/dto/create-organization.dto.ts
import { IsNotEmpty, IsString, IsOptional, Length } from 'class-validator';

export class CreateOrganizationDto {
  @IsNotEmpty({ message: 'Le nom de l\'organisation est requis' })
  @IsString()
  @Length(2, 100, { message: 'Le nom doit contenir entre 2 et 100 caractères' })
  name: string;

  @IsOptional()
  @IsString()
  description?: string;
}


