import { User } from '../../../../domain/entities/User.js';
import { UserRole } from '../../../../domain/entities/value_objects/user-role.vo.js';

import {
  User as PrismaUser,
} from '../../../../generated/prisma/client.js';

export class PrismaUserMapper {
  static toDomain(raw: PrismaUser): User {
    return new User(raw.id, {
      name: raw.name,
      email: raw.email,
      contato: raw.contato,
      password: raw.password,
      role: raw.role as UserRole,
      isAtivo: true,
    });
  }

  static toPersistence(user: User) {
    return {
      id: user.id,
      name: user.props.name,
      email: user.props.email,
      contato: user.props.contato,
      password: user.props.password,
      role: user.props.role,
      isAtivo: true,
    };
  }
}