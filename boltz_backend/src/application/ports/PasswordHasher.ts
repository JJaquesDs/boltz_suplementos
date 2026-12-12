export interface IPasswordHasher {
  hash(plain: string): Promise<string>;
  comparar(plain: string, hashed: string): Promise<boolean>;
}

export const PasswordHasher = Symbol('PasswordHasher');