import {
  Inject,
  Injectable,
  InternalServerErrorException,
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




@Injectable()
export class LoginUseCase {

  constructor(
    @Inject(UserRepository)
      private readonly userRepo: IUserRepository,
    @Inject(PasswordHasher)
      private readonly hasher: IPasswordHasher,
    @Inject(TokenService)
      private readonly token: ITokenService,
    @Inject(AuthConfigPort)
      private readonly authConfig: IAuthConfig,
  ) {}


  async execute(dto: LoginDto): Promise<{accessToken: string}> {

    const email: Email = Email.criarEmail(dto.email);
    const user = await this.userRepo.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const passwordMatches = await this.hasher.compare(dto.password, user.props.password);

    if (!passwordMatches) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const secret = this.authConfig.getJwtSecret();

    const accessToken = await this.token.sign(
      { sub: user.id, role: user.props.role },
      secret
    );

    return { accessToken };
    

  }

}