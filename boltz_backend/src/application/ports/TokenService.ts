import { UserRole } from '../../domain/entities/value_objects/user-role.vo.js';

/**
 * Interface de contrato para serviços de tokens
 * **/


export interface ITokenService {

  assinarAccessToken(
    payload: { sub: string; role: UserRole; options?: { expiraEm: string } }
  ): string;

  gerarRefreshToken(): string;

  hashRefreshToken(token: string): string;

  verifyAccessToken(token: string): {sub: string, role: UserRole};
}

export const TokenService = Symbol('TokenService');
