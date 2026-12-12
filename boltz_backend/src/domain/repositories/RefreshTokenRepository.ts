export type NewRefreshToken = {
  userId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
  sessionExpiresAt: Date;
};

export type StoredRefreshToken = NewRefreshToken & {
  id: string;
  revokedAt: Date | null;
}

export interface IRefreshTokenRepository {

  create(dados: NewRefreshToken): Promise<void>;

  // Encontrar token pelo hash
  findByHash(tokenHash: string): Promise<StoredRefreshToken | null>;

  // Rotação dos tokens
  rotate(idAntigo: string, proximo: NewRefreshToken): Promise<boolean>;

  // revoga toda a família de tokens caso vaze um
  revogarFamilia(familyId: string): Promise<void>;

  //deleta tokens expirados do banco para a tabela não crescer infinitamente
  deletarExpirados(antes: Date): Promise<number>;

}

export const RefreshTokenRepository = Symbol('RefreshTokenRepository');