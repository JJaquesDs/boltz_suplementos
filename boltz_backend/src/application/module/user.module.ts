import { Module } from '@nestjs/common';
import { PrismaUserRepository } from '../../infra/database/prisma/repository/users/PrismaUserRepository.js';
import { CreateUserUseCase } from '../use_cases/UsersUseCases/CreateUserCase.js';
import {PrismaModule} from "../../infra/database/prisma/modules/prisma.module.js";
import {UserController} from "../../infra/http/controllers/users/UserController.js";
import { UserRepository } from '../../domain/repositories/users/UserRepository.js';
import { PasswordHasher } from '../ports/PasswordHasher.js';
import { BcryptPasswordHasher } from '../../infra/security/BcryptPasswordHasher.js';
import { UpdateUserCase } from '../use_cases/UsersUseCases/UpdateUserCase.js';
import { BuscarUser } from '../helpers/BuscarUser.js';
import { AuthController } from '../../infra/http/controllers/users/AuthController.js';
import { LoginUseCase } from '../use_cases/LoginUsersUseCase/LoginUseCase.js';
import { AuthConfigPort } from '../ports/AuthConfigPort.js';
import { NestAuthConfigAdapter } from '../../infra/config/NestAuthConfigAdapter.js';
import { TokenService } from '../ports/TokenService.js';
import { JwtTokenService } from '../../infra/security/JwtTokenService.js';
import { RefreshTokenRepository } from '../../domain/repositories/users/RefreshTokenRepository.js';
import { PrismaRefreshTokenRepository } from '../../infra/database/prisma/repository/users/PrismaRefreshTokenRepository.js';
import { LogoutUseCase } from '../use_cases/LoginUsersUseCase/LogoutUseCase.js';
import { GuardarTentativasLogin } from '../ports/GuardarTentativasLogin.js';
import { GuardarTentativasNaMemoria } from '../../infra/security/GuardarTentativasNaMemoria.js';
import { PoliticaTentativasLogin } from '../auth/PoliticaTentativasLogin.js';
import { GetMeUseCase } from '../use_cases/LoginUsersUseCase/GetMeUseCase.js';
import { SecurityModule } from '../../infra/security/module/security.module.js';
import {RefreshTokenUseCase} from "../use_cases/LoginUsersUseCase/RefreshTokenUseCase.js";
import { LoggingModule } from '../../infra/logs/module/logger.module.js';
import { GetUsersUseCase } from '../use_cases/UsersUseCases/GetUsersUseCase.js';


@Module({
  imports: [
    PrismaModule,
    SecurityModule,
    LoggingModule
  ],
  controllers: [UserController, AuthController],
  providers: [
    CreateUserUseCase,
    RefreshTokenUseCase,
    UpdateUserCase,
    BuscarUser,
    LoginUseCase,
    GetMeUseCase,
    LogoutUseCase,
    GetUsersUseCase,
    PoliticaTentativasLogin,
    { provide: RefreshTokenRepository, useClass: PrismaRefreshTokenRepository },
    { provide: AuthConfigPort, useClass: NestAuthConfigAdapter },
    { provide: GuardarTentativasLogin, useClass: GuardarTentativasNaMemoria },
    { provide: TokenService, useClass: JwtTokenService },
    { provide: UserRepository, useClass: PrismaUserRepository },
    { provide: PasswordHasher, useClass: BcryptPasswordHasher },
  ],
})
export class UserModule {}