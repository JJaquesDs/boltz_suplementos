import { Inject, Injectable } from '@nestjs/common';
import { TokenService } from '../../ports/TokenService.js';
import type { ITokenService } from '../../ports/TokenService.js';
import { RefreshTokenRepository } from '../../../domain/repositories/users/RefreshTokenRepository.js';
import type { IRefreshTokenRepository } from '../../../domain/repositories/users/RefreshTokenRepository.js';
import { RegistroSeguranca } from '../../ports/RegistroSeguranca.js';
import type { IRegistroSeguranca } from '../../ports/RegistroSeguranca.js';


@Injectable()
export class LogoutUseCase {

  constructor(
    @Inject(TokenService)
      private readonly tokenService: ITokenService,
    @Inject(RefreshTokenRepository)
      private readonly refreshTokenRepository: IRefreshTokenRepository,
    @Inject(RegistroSeguranca)
      private readonly registroSeguranca: IRegistroSeguranca
  ) {}

  async execute(tokenBruto: string | undefined, ip: string): Promise<void> {

    if (!tokenBruto) return;


    // encontra o token pelo hash através da criação do refresh token com hash
    const armazenado =  await this.refreshTokenRepository.findByHash(
      this.tokenService.hashRefreshToken(tokenBruto)
    );

    // se achar o hash armazenado atualiza a data de revogação
    if (armazenado) {
      await this.refreshTokenRepository.revogarFamilia(armazenado.familyId)

      this.registroSeguranca.registrar({evento: 'logout', userId: armazenado.userId, ip})
    }

  }

}