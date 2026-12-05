import { UserRole } from '../../domain/entities/value_objects/user-role.vo.js';

export interface ITokenService {
  signAccessToken(
    payload: { sub: string; role: UserRole; options?: { expiresIn: string } }
  ): string;
  generatedRefreshToken(): string;
  hashRefreshToken(token: string): string;
}

export const TokenService = Symbol('TokenService');
