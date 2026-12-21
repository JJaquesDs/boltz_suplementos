// roles.guard.ts
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';
import { UserRole } from '../../../domain/entities/value_objects/user-role.vo.js';
import { ROLES_KEY } from '../decorators/RolesUser.js';
import { ForbiddenActionException } from '../../../application/exceptions/ForbiddenActionException.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const actor = request.user as AuthenticatedActor | undefined;

    if (!actor || !requiredRoles.includes(actor.role)) {
      throw new ForbiddenActionException(
        'Acesso permitido apenas para ADMIN ou SUPERUSER',
      );
    }

    return true;
  }
}
