import {
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import type { IUserRepository } from '../../../domain/repositories/UserRepository.js';
import { UserRepository } from '../../../domain/repositories/UserRepository.js';
import type { IPasswordHasher } from '../../ports/PasswordHasher.js';
import { PasswordHasher } from '../../ports/PasswordHasher.js';
import { LoginDto } from '../../../domain/dtos/requests/LoginDto.js';
import { Email } from '../../../domain/entities/value_objects/email.vo.js';
import type { ITokenService } from '../../ports/TokenService.js';
import { TokenService } from '../../ports/TokenService.js';
import { RefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';
import type { IRefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';
import {
  REFRESH_TOKEN_TTL_MS,
  SESSION_MAX_TEMP_MS,
} from '../../auth/constants.js';
import { PoliticaTentativasLogin } from '../../auth/PoliticaTentativasLogin.js';
import type { IPoliticaTentativasLogin } from '../../auth/PoliticaTentativasLogin.js';
import { LoginAttemptsException } from '../../exceptions/LoginAttemptsException.js';



@Injectable()
export class LoginUseCase {

  constructor(
    @Inject(UserRepository)
      private readonly userRepo: IUserRepository,
    @Inject(PasswordHasher)
      private readonly hasher: IPasswordHasher,
    @Inject(TokenService)
      private readonly tokenService: ITokenService,
    @Inject(RefreshTokenRepository)
      private readonly refreshTokenRepo: IRefreshTokenRepository,
    @Inject(PoliticaTentativasLogin)
      private readonly politicaLogin: IPoliticaTentativasLogin,
  ) {}


  async execute(dto: LoginDto, ip: string): Promise<{
    accessToken: string,
    refreshToken: string,
    refreshTokenExpiresAt: Date,
  }> {

    const email: Email = Email.criarEmail(dto.email);

    // se o usuário tiver bloqueado, não chega ao bcrypt e consultas em banco
    const decisao = await this.politicaLogin.checar(email.valor, ip);
    if(decisao.bloqueado) throw new LoginAttemptsException(decisao.tentarApos);

    const user = await this.userRepo.findByEmail(email);
    // se não tem usuário com email registra erro e lança exception
    if (!user) {
      await this.politicaLogin.registraErro(email.valor, ip);
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // se errar a senha, registra erro e lança exception
    const passwordMatches = await this.hasher.comparar(dto.password, user.props.password);
    if (!passwordMatches) {

      await this.politicaLogin.registraErro(email.valor, ip);
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Se tudo ok. Registra o sucesso (porém caso haja erros antigos o IP n zera contagem)
    await this.politicaLogin.registerSuccess(email.valor, ip);


    // Gera o access token e o refresh token
    const accessToken = this.tokenService.assinarAccessToken({
      sub: user.id,
      role: user.props.role
    })
    const refreshToken = this.tokenService.gerarRefreshToken();
    const tokenHash = this.tokenService.hashRefreshToken(refreshToken)
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);


    await this.refreshTokenRepo.create({
      userId: user.id,
      familyId: randomUUID(),
      tokenHash: tokenHash,
      expiresAt,
      sessionExpiresAt: new Date(Date.now() + SESSION_MAX_TEMP_MS)
    });

    return { accessToken, refreshToken, refreshTokenExpiresAt: expiresAt };

  }

}