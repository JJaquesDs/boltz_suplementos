import { Inject, Injectable } from '@nestjs/common';
import { TokenService } from '../../ports/TokenService.js';
import type { ITokenService } from '../../ports/TokenService.js';
import { RefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';
import type { IRefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';


@Injectable()
export class LogoutUseCase {

  constructor(
    @Inject(TokenService) private readonly tokenService: ITokenService,
    @Inject(RefreshTokenRepository) private readonly refreshTokenRepository: IRefreshTokenRepository,
  ) {}

  async execute(tokenBruto: string | undefined): Promise<void> {

    if (!tokenBruto) return;


    // encontra o token pelo hash através da criação do refresh token com hash
    const armazenado =  await this.refreshTokenRepository.findByHash(
      this.tokenService.hashRefreshToken(tokenBruto)
    );

    // se achar o hash armazenado atualiza a data de revogação
    if (armazenado) await this.refreshTokenRepository.revogarFamilia(armazenado.familyId)

  }

}