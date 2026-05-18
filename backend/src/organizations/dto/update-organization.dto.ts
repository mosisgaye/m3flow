// src/organizations/dto/update-organization.dto.ts
import { IsString, IsOptional, Length } from 'class-validator';

export class UpdateOrganizationDto {
  @IsOptional()
  @IsString()
  @Length(2, 100, { message: 'Le nom doit contenir entre 2 et 100 caractères' })
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
