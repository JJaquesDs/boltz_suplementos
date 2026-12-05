export interface IRefreshTokenRepository {

  create(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<void>;

}

export const RefreshTokenRepository = Symbol('RefreshTokenRepository');