// src/organizations/dto/invite-member.dto.ts
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class InviteMemberDto {
  @IsNotEmpty({ message: 'L\'email est requis' })
  @IsEmail({}, { message: 'Format d\'email invalide' })
  email: string;

  @IsOptional()
  @IsString()
  role?: string = 'member'; // Rôle par défaut: member
}