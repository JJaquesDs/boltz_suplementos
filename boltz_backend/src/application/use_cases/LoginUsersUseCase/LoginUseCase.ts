import {
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import type { IUserRepository } from '../../../domain/repositories/users/UserRepository.js';
import { UserRepository } from '../../../domain/repositories/users/UserRepository.js';
import type { IPasswordHasher } from '../../ports/PasswordHasher.js';
import { PasswordHasher } from '../../ports/PasswordHasher.js';
import { LoginDto } from '../../../domain/dtos/requests/users/LoginDto.js';
import { Email } from '../../../domain/entities/value_objects/email.vo.js';
import type { ITokenService } from '../../ports/TokenService.js';
import { TokenService } from '../../ports/TokenService.js';
import { RefreshTokenRepository } from '../../../domain/repositories/users/RefreshTokenRepository.js';
import type { IRefreshTokenRepository } from '../../../domain/repositories/users/RefreshTokenRepository.js';
import {
  REFRESH_TOKEN_TTL_MS,
  SESSION_MAX_TEMP_MS,
} from '../../auth/constants.js';
import { PoliticaTentativasLogin } from '../../auth/PoliticaTentativasLogin.js';
import type { IPoliticaTentativasLogin } from '../../auth/PoliticaTentativasLogin.js';
import { LoginAttemptsException } from '../../exceptions/LoginAttemptsException.js';
import { RegistroSeguranca } from '../../ports/RegistroSeguranca.js';
import type { IRegistroSeguranca } from '../../ports/RegistroSeguranca.js';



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
    @Inject(RegistroSeguranca)
      private readonly registroSeguranca: IRegistroSeguranca,
  ) {}

  // para registrar falhas de login no logger
  private async registrarFalhaLog(
    email: string,
    ip: string,
    motivo: 'usuario_inexistente' | 'senha_errada' | 'usuario_inativo',
    inicio: number,
  ): Promise<void> {

    // registra o erro na política de login
    await this.politicaLogin.registraErro(email, ip);
    // registra o erro nos logs
    this.registroSeguranca.registrar({
      evento: 'login_falhou', email, ip, motivo, duracaoMs: Math.round(performance.now() - inicio),
    });

    const sinal = await this.politicaLogin.sinalDeAtaque(email);
    if (sinal.alerta) {
      this.registroSeguranca.registrar({
        evento: 'conta_sob_ataque',
        email,
        falhas: sinal.falhas,
      });
    }
  }


  async execute(dto: LoginDto, ip: string): Promise<{
    accessToken: string,
    refreshToken: string,
    refreshTokenExpiresAt: Date,
  }> {

    // marcando instante inicial para logs
    const inicio = performance.now();
    const email: Email = Email.criarEmail(dto.email);

    // se o usuário tiver bloqueado, não chega ao bcrypt e consultas em banco
    const decisao = await this.politicaLogin.checar(email.valor, ip);
    if(decisao.bloqueado) {

      // registra no log
      this.registroSeguranca.registrar({
        evento: 'login_bloqueado', email: email.valor, ip, tentarApos: decisao.tentarApos
      });
      throw new LoginAttemptsException(decisao.tentarApos);
    }

    const user = await this.userRepo.findByEmail(email);
    // se não tem usuário com email registra erro e lança exception
    if (!user) {

      // registra erro na política e no log
      await this.registrarFalhaLog(email.valor, ip, 'usuario_inexistente', inicio);

      throw new UnauthorizedException('Credenciais inválidas.');
    }

    // se errar a senha, registra erros e lança exception
    const passwordMatches = await this.hasher.comparar(dto.password, user.props.password);
    if (!passwordMatches) {

      // registrando erro no log e na política
      await this.registrarFalhaLog(email.valor, ip, 'senha_errada', inicio);

      throw new UnauthorizedException('Credenciais inválidas.');
    }

    // verifica se o usuário está ativo (após a senha para não descobrirem situação da conta)
    if (!user.props.isAtivo){
      await this.registrarFalhaLog(email.valor, ip, 'usuario_inativo', inicio);
      throw new UnauthorizedException('Credenciais inválidas.')
    }

    // Se tudo ok. Registra o sucesso (porém caso haja erros antigos o IP não zera contagem)
    await this.politicaLogin.registerSuccess(email.valor, ip);

    // registrando sucesso e tempo da ação
    this.registroSeguranca.registrar({
      evento: 'login_sucesso', userId: user.id, ip, duracaoMs: Math.round(performance.now() - inicio)
    })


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