import { Module } from '@nestjs/common';
import { PrismaUserRepository } from '../database/prisma/repository/PrismaRepository.js';
import { CreateUserUseCase } from '../../application/use_cases/UsersUseCases/CreateUserCase.js';
import {PrismaModule} from "../database/prisma/modules/prisma.module.js";
import {UserController} from "../http/controllers/UserController.js";
import { UserRepository } from '../../domain/repositories/UserRepository.js';
import { PasswordHasher } from '../../application/ports/PasswordHasher.js';
import { BcryptPasswordHasher } from '../security/BcryptPasswordHasher.js';
import { UpdateUserCase } from '../../application/use_cases/UsersUseCases/UpdateUserCase.js';
import { UserFind } from '../../application/helpers/UserFind.js';
import { AuthController } from '../http/controllers/AuthController.js';
import { LoginUseCase } from '../../application/use_cases/UsersUseCases/LoginUseCase.js';
import { AuthConfigPort } from '../../application/ports/AuthConfigPort.js';
import { NestAuthConfigAdapter } from '../config/NestAuthConfigAdapter.js';
import { TokenService } from '../../application/ports/TokenService.js';
import { JwtTokenService } from '../security/JwtTokenService.js';
import { RefreshTokenRepository } from '../../domain/repositories/RefreshTokenRepository.js';
import { PrismaRefreshTokenRepository } from '../database/prisma/repository/PrismaRefreshTokenRepository.js';


@Module({
  imports: [PrismaModule],
  controllers: [
    UserController,
    AuthController,
  ],
  providers: [
    CreateUserUseCase,
    UpdateUserCase,
    UserFind,
    LoginUseCase,
    { provide: TokenService, useClass: JwtTokenService },
    { provide: AuthConfigPort, useClass: NestAuthConfigAdapter},
    { provide: UserRepository, useClass: PrismaUserRepository },
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
    { provide: RefreshTokenRepository, useClass: PrismaRefreshTokenRepository },
  ],
})
export class UserModule {}