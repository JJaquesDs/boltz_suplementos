import { Inject, Injectable } from '@nestjs/common';
import { ITokenService } from '../../application/ports/TokenService.js';
import jwt from 'jsonwebtoken';
import { UserRole } from '../../domain/entities/value_objects/user-role.vo.js';
import { createHash, randomBytes } from 'node:crypto';
import { AuthConfigPort } from '../../application/ports/AuthConfigPort.js';
import type { IAuthConfig } from '../../application/ports/AuthConfigPort.js';


@Injectable()
export class JwtTokenService implements ITokenService {

  constructor(
    @Inject(AuthConfigPort)
    private readonly authConfigPort: IAuthConfig
  ) {}

  signAccessToken(
    payload: {
      sub: string; role: UserRole
    }): string {
    return jwt.sign(payload, this.authConfigPort.getJwtSecret(), { expiresIn: '15min' });
  }

  generatedRefreshToken(): string {
    return randomBytes(32).toString('hex');
  }

  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }


}