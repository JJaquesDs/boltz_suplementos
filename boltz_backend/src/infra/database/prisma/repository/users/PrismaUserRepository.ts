import { Injectable } from '@nestjs/common';
import type {
  IUserRepository
} from '../../../../../domain/repositories/users/UserRepository.js';
import { PrismaService } from '../../../../../prisma/prisma.service.js';
import { PrismaUserMapper } from '../../mappers/PrismaUserMapper.js';
import type { User } from '../../../../../domain/entities/User.js';
import type { Email } from '../../../../../domain/entities/value_objects/email.vo.js';
import { Prisma } from '../../../../../generated/prisma/client.js';
import { EmailConflictException } from '../../../../../application/exceptions/EmailConflictException.js';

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

  async findAll(): Promise<User[]> {

    const usersList = await this.prisma.user.findMany({})

    return usersList.map(PrismaUserMapper.toDomain);

  }

  async create(user: User): Promise<void> {
    try {
      await this.prisma.user.create({
        data: PrismaUserMapper.toPersistence(user),
      });
    } catch (error) {
      // tratando erro do prisma para índice único caso haja duas criações com o mesmo usuário simultaneamente
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'){
        throw new EmailConflictException('Email já cadastrado.');
      }
    }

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
