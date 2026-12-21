import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException, } from '@nestjs/common';
import { TokenService } from '../../../application/ports/TokenService.js';
import  type { ITokenService } from '../../../application/ports/TokenService.js';
import { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';

@Injectable()
export class JwtGuard implements CanActivate {

  constructor(
    @Inject(TokenService) private readonly tokenService: ITokenService,
  ) {}

  canActivate(context: ExecutionContext): boolean {


    const request = context.switchToHttp().getRequest();
    const authHeader:string | undefined = request.headers?.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token não informado.');
    }

    const token = authHeader.slice(7).trim();

    try {
      const decoded = this.tokenService.verifyAccessToken(token);
      request.user = {
        id: decoded.sub,
        role: decoded.role,
      } satisfies AuthenticatedActor;
      return true;
    }catch (error) {
      console.log('[JwtGuard] authHeader:', JSON.stringify(authHeader));
      throw new UnauthorizedException('Token inválido ou expirado.');
    }
  }
}