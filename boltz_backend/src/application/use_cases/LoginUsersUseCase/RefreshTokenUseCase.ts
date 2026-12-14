import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserRepository } from '../../../domain/repositories/UserRepository.js';
import type { IUserRepository } from '../../../domain/repositories/UserRepository.js';
import { TokenService } from '../../ports/TokenService.js';
import type { ITokenService } from '../../ports/TokenService.js';
import { RefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';
import type { IRefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';
import { REFRESH_TOKEN_TTL_MS, REUSO_MAX_MS } from '../../auth/constants.js';
import { RegistroSeguranca } from '../../ports/RegistroSeguranca.js';
import type { IRegistroSeguranca } from '../../ports/RegistroSeguranca.js';

@Injectable()
export class RefreshTokenUseCase {

  constructor(
    @Inject(UserRepository)
    private readonly userRepo: IUserRepository,
    @Inject(TokenService)
    private readonly tokenService: ITokenService,
    @Inject(RefreshTokenRepository)
    private readonly refreshTokenRepo: IRefreshTokenRepository,
    @Inject(RegistroSeguranca)
    private readonly registroSeguranca: IRegistroSeguranca
  ) {}

  async execute(
    tokenBruto: string | undefined,
    ip: string
  ): Promise<{ accessToken: string; refreshToken: string, refreshTokenExpiresAt: Date }> {
    // se não veio token pelo cookie, lança erro
    if (!tokenBruto) throw new UnauthorizedException('Sessão inválida.');

    // cria o token
    const tokenHash = this.tokenService.hashRefreshToken(tokenBruto);

    // busca se existe um token no banco
    const armazenado = await this.refreshTokenRepo.findByHash(tokenHash);

    // se não existe, lança erro
    if (!armazenado) throw new UnauthorizedException('Sessão inválida.');

    // if (armazenado.revokedAt) {
    //   // verifica se o token já foi usado e revoga toda a família
    //   const tkNaTolerancia = Date.now() - armazenado.revokedAt.getTime() < REUSO_MAX_MS;
    //   if(!tkNaTolerancia) await this.refreshTokenRepo.revogarFamilia(armazenado.familyId);
    //
    //   throw new UnauthorizedException('Sessão inválida.')
    // }
    if (armazenado.revokedAt) {
      const reusoImediato =
        Date.now() - armazenado.revokedAt.getTime() < REUSO_MAX_MS;

      if (!reusoImediato) {
        await this.refreshTokenRepo.revogarFamilia(armazenado.familyId);
        this.registroSeguranca.registrar({
          evento: 'reuso_de_token',
          userId: armazenado.userId,
          familyId: armazenado.familyId,
          ip,
        });
      }
      throw new UnauthorizedException('Sessão inválida');
    }

    // se já expirou, lança erro
    if (armazenado.expiresAt.getTime() <= Date.now())
      throw new UnauthorizedException('Sessão inválida.');

    // verifica se tem um usuário
    const user = await this.userRepo.findById(armazenado.userId);
    if (!user) throw new UnauthorizedException('Sessão inválida.');

    // assina o token de acesso
    const accessToken = this.tokenService.assinarAccessToken({
      sub: user.id,
      role: user.props.role,
    });

    // gera o refresh token
    const refreshToken = this.tokenService.gerarRefreshToken();

    // tempo de expiração do token nunca ultrapassa o limite da sessao
    const expiraEm = new Date(
      Math.min(Date.now() + REFRESH_TOKEN_TTL_MS, armazenado.sessionExpiresAt.getTime())
    );

    // rotaciona o token, cria caso não houver ou atualiza a data de revogação
    const rotated = await this.refreshTokenRepo.rotate(armazenado.id, {
      userId: user.id,
      familyId: armazenado.familyId,
      tokenHash: this.tokenService.hashRefreshToken(refreshToken), // cria o hash do token para salvar no banco
      expiresAt: expiraEm,
      sessionExpiresAt: armazenado.sessionExpiresAt
    });

    if (!rotated) throw new UnauthorizedException('Sessão inválida.');

    this.registroSeguranca.registrar({ evento: 'sessao_renovada', userId: user.id, ip });

    return { accessToken, refreshToken, refreshTokenExpiresAt: expiraEm };
  }
}