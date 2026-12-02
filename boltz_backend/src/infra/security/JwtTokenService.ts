import { Injectable } from '@nestjs/common';
import { ITokenService } from '../../application/ports/TokenService.js';
import jwt from 'jsonwebtoken';
import { UserRole } from '../../domain/entities/value_objects/user-role.vo.js';


@Injectable()
export class JwtTokenService implements ITokenService {
  async sign( payload: {sub: string, role: UserRole}, secretKey: string , options?: {expiresIn: string}): Promise<string> {
    return jwt.sign(payload, secretKey, {expiresIn: '15min'});
  }
}