import { Injectable } from '@nestjs/common';
import type {
  IRefreshTokenRepository,
  NewRefreshToken,
  StoredRefreshToken,
} from '../../../../../domain/repositories/users/RefreshTokenRepository.js';
import { PrismaService } from '../../../../../prisma/prisma.service.js';

@Injectable()
export class PrismaRefreshTokenRepository implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: NewRefreshToken): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        userId: data.userId,
        familyId: data.familyId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
        sessionExpiresAt: data.sessionExpiresAt,
      },
    });
  }

  // encontra o token pelo hash
  async findByHash(tokenHash: string): Promise<StoredRefreshToken | null> {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  /** Rotaciona o token
   * Se não houver token no banco, cria um e se houver, apenas atualiza a data de revogação
   */
  async rotate(
    oldId: string,
    next: NewRefreshToken,
  ): Promise<boolean> {
    // usando a transação, pois se o callback lança erro o prisma faz o rollback
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.refreshToken.updateMany({
        where: { id: oldId, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      // alguém chegou antes, não cria nada
      if (count !== 1) return false;

      // cria o token com os dados do usuário
      await tx.refreshToken.create({ data: next });
      return true;
    });
  }

  async revogarFamilia(familyId: string): Promise<void> {

    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });

  };

  async deletarExpirados(before: Date): Promise<number> {

    const { count } = await this.prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: before} }
    });

    return count;
  }
}
