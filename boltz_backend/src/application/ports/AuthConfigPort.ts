export interface IAuthConfig {
  getJwtSecret(): string;
}

export const
    AuthConfigPort = Symbol('AuthConfigPort');