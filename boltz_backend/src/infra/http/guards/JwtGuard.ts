import type { UserRole } from '../../../generated/prisma/enums.js';
import jwt from 'jsonwebtoken'

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';

type JwtPayload = {
  sub: string;
  role: UserRole;
};

@Injectable()
export class JwtGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean {

    const request = context.switchToHttp().getRequest();
    const authHeader:string | undefined = request.headers?.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token não informado.');
    }

    const token = authHeader.slice(7).trim();
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new UnauthorizedException('Segredo JWT não configurado')
    }

    try{
      const decoded = jwt.verify(token, secret) as JwtPayload;

      const actor: AuthenticatedActor = {
        id: decoded.sub,
        role: decoded.role
      };

      request.user = actor;
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido ou expirado');
    }



  }
}