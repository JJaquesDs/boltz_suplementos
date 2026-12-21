import { randomUUID } from 'node:crypto';
import {
  IRefreshTokenRepository,
  NewRefreshToken,
  StoredRefreshToken,
} from '../../src/domain/repositories/users/RefreshTokenRepository.js';

export class InMemoryRefreshTokenRepository implements IRefreshTokenRepository {
  public items: StoredRefreshToken[] = [];

  async create(data: NewRefreshToken) {
    this.items.push({ ...data, id: randomUUID(), revokedAt: null });
  }

  async findByHash(tokenHash: string) {
    const t = this.items.find((x) => x.tokenHash === tokenHash);
    return t ? { ...t } : null; // CÓPIA: o banco devolve um retrato, não o objeto vivo
  }

  async rotate(oldId: string, next: NewRefreshToken) {
    const antigo = this.items.find(
      (x) => x.id === oldId && x.revokedAt === null,
    );
    if (!antigo) return false; // alguém chegou antes
    antigo.revokedAt = new Date();
    this.items.push({ ...next, id: randomUUID(), revokedAt: null });
    return true;
  }

  async revogarFamilia(familyId: string) {
    for (const t of this.items) {
      if (t.familyId === familyId && t.revokedAt === null)
        t.revokedAt = new Date();
    }
  }

  async deletarExpirados(antes: Date) {
    /* filtre os vencidos e devolva quantos saíram */
  }
}
