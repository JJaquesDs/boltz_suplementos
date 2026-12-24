import type { User } from '../../entities/User.js';
import type { Email } from '../../entities/value_objects/email.vo.js';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;

  findByEmail(email: Email): Promise<User | null>;

  findAll(): Promise<User[]>;

  create(user: User): Promise<void>;

  update(user: User): Promise<void>;

  delete(id: string): Promise<void>;
}

export const UserRepository = Symbol('UserRepository');
