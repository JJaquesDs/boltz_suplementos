import { Injectable } from '@nestjs/common';
import type {
  IUserRepository,
  UserRepository,
} from '../../../../domain/repositories/UserRepository.js';
import { PrismaService } from '../../../../prisma/prisma.service.js'; // import NORMAL, o Nest usa a classe
import { PrismaUserMapper } from '../mappers/PrismaUserMapper.js';
import type { User } from '../../../../domain/entities/User.js';
import type { Email } from '../../../../domain/entities/value_objects/email.vo.js';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const raw = await this.prisma.user.findUnique({ where: { id } });
    return raw ? PrismaUserMapper.toDomain(raw) : null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    const raw = await this.prisma.user.findUnique({
      where: { email: email.valor },
    });
    return raw ? PrismaUserMapper.toDomain(raw) : null;
  }

  async create(user: User): Promise<void> {
    await this.prisma.user.create({
      data: PrismaUserMapper.toPersistence(user),
    });
  }

  async update(user: User): Promise<void> {
    const { id, ...data } = PrismaUserMapper.toPersistence(user);

    await this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }
}
