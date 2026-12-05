import { Injectable } from '@nestjs/common';
import type { IRefreshTokenRepository } from '../../../../domain/repositories/RefreshTokenRepository.js';
import { PrismaService } from '../../../../prisma/prisma.service.js';

@Injectable()
export class PrismaRefreshTokenRepository implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void> {
    await this.prisma.refreshToken.create({ data });
  }

}
