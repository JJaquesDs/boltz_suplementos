import { UserRole } from '../../domain/entities/value_objects/user-role.vo.js';

export interface ITokenService {
  sign(payload: { sub: string, role: UserRole, options?: {expiresIn: string}}, secret: string): Promise<string>;
}

export const TokenService = Symbol("TokenService");