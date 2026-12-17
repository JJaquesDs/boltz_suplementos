import { Inject, Injectable } from '@nestjs/common';
import { ITokenService } from '../../application/ports/TokenService.js';
import jwt from 'jsonwebtoken';
import { UserRole, UserRoleVo } from '../../domain/entities/value_objects/user-role.vo.js';
import { createHash, randomBytes } from 'node:crypto';
import { AuthConfigPort } from '../../application/ports/AuthConfigPort.js';
import type { IAuthConfig } from '../../application/ports/AuthConfigPort.js';


@Injectable()
export class JwtTokenService implements ITokenService {
  constructor(
    @Inject(AuthConfigPort)
    private readonly authConfigPort: IAuthConfig,
  ) {}

  // assina o token
  assinarAccessToken(payload: { sub: string; role: UserRole }): string {
    return jwt.sign(payload, this.authConfigPort.getJwtSecret(), {
      expiresIn: `${this.authConfigPort.getJwtAccessTtl()}`,
    });
  }

  // gera o token hexadecimal de 32 bytes
  gerarRefreshToken(): string {
    return randomBytes(32).toString('hex');
  }

  // gera o hash com sha256 do refresh token com o resultado do código a cima
  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  verifyAccessToken(token: string) {

    const payload = jwt.verify(token, this.authConfigPort.getJwtSecret(), {
      algorithms: ['HS256'],
    });

    if(
      typeof payload === 'string' ||
      typeof payload.sub !== 'string' ||
      !Object.values(UserRoleVo).includes(payload.role)
    ){
      throw new Error('Payload inválido.');
    }

    return {sub: payload.sub, role: payload.role};
  }
}