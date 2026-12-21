import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../domain/entities/value_objects/user-role.vo.js';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
