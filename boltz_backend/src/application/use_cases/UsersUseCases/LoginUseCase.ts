import {
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { IUserRepository } from '../../../domain/repositories/UserRepository.js';
import { UserRepository } from '../../../domain/repositories/UserRepository.js';
import type { IPasswordHasher } from '../../ports/PasswordHasher.js';
import { PasswordHasher } from '../../ports/PasswordHasher.js';
import { LoginDto } from '../../../domain/dtos/requests/LoginDto.js';
import { Email } from '../../../domain/entities/value_objects/email.vo.js';
import type { ITokenService } from '../../ports/TokenService.js';
import { TokenService } from '../../ports/TokenService.js';
import { AuthConfigPort } from '../../ports/AuthConfigPort.js';
import type { IAuthConfig } from '../../ports/AuthConfigPort.js';
import { RefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';
import type { IRefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';
import { REFRESH_TOKEN_TTL_MS } from '../../auth/constants.js';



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
      private readonly refreshTokenRepo: IRefreshTokenRepository
  ) {}


  async execute(dto: LoginDto): Promise<{accessToken: string, refreshToken: string}> {

    const email: Email = Email.criarEmail(dto.email);
    const user = await this.userRepo.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const passwordMatches = await this.hasher.compare(dto.password, user.props.password);

    if (!passwordMatches) {
      throw new UnauthorizedException('Credenciais inválidas');
    }


    const accessToken = this.tokenService.signAccessToken({
      sub: user.id,
      role: user.props.role
    })
    const refreshToken = this.tokenService.generatedRefreshToken();
    const tokenHash = this.tokenService.hashRefreshToken(refreshToken)

    await this.refreshTokenRepo.create({
      userId: user.id,
      tokenHash: tokenHash,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS)
    })

    return { accessToken, refreshToken };

  }

}