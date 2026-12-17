import type { StringValue } from 'ms';

export interface IAuthConfig {
  getJwtSecret(): string;
  getJwtAccessTtl(): StringValue | number;
}

export const
    AuthConfigPort = Symbol('AuthConfigPort');