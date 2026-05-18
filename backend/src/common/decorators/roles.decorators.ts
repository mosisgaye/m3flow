// src/common/decorators/roles.decorators.ts
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export enum Role {
  USER = 'user',
  ADMIN = 'admin',
  SUPER_ADMIN = 'superadmin',
}

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);