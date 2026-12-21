import { Module } from '@nestjs/common';
import { JwtGuard } from '../../http/guards/JwtGuard.js';
import { RefreshTokenUseCase } from '../../../application/use_cases/LoginUsersUseCase/RefreshTokenUseCase.js';
import { RefreshTokenCleanJob } from '../../jobs/RefreshTokenCleanJob.js';
import { LimparRefTokenExpUseCase } from '../../../application/use_cases/LoginUsersUseCase/LimparRefTokenExpUseCase.js';
import { PoliticaTentativasLogin } from '../../../application/auth/PoliticaTentativasLogin.js';
import { GuardarTentativasLogin } from '../../../application/ports/GuardarTentativasLogin.js';
import { GuardarTentativasNaMemoria } from '../GuardarTentativasNaMemoria.js';
import { AuthConfigPort } from '../../../application/ports/AuthConfigPort.js';
import { NestAuthConfigAdapter } from '../../config/NestAuthConfigAdapter.js';
import { TokenService } from '../../../application/ports/TokenService.js';
import { JwtTokenService } from '../JwtTokenService.js';
import { UserRepository } from '../../../domain/repositories/users/UserRepository.js';
import { PrismaUserRepository } from '../../database/prisma/repository/users/PrismaUserRepository.js';
import { PrismaRefreshTokenRepository } from '../../database/prisma/repository/users/PrismaRefreshTokenRepository.js';
import { RefreshTokenRepository } from '../../../domain/repositories/users/RefreshTokenRepository.js';
import {PrismaModule} from "../../database/prisma/modules/prisma.module.js";
import { RegistroSeguranca } from '../../../application/ports/RegistroSeguranca.js';
import { PinoRegistroSeguranca } from '../../logs/PinoRegistroSeguranca.js';
import { LoggingModule } from '../../logs/module/logger.module.js';
import { PINO_LOGGER } from '../../logs/Logger.js';
import { RolesGuard } from '../../http/guards/RolesGuard.js';

@Module({
  imports: [PrismaModule, LoggingModule],
  controllers: [],
  providers: [
    JwtGuard,
    RolesGuard,
    RefreshTokenUseCase,
    RefreshTokenCleanJob,
    LimparRefTokenExpUseCase,
    PoliticaTentativasLogin,
    { provide: GuardarTentativasLogin, useClass: GuardarTentativasNaMemoria },
    { provide: AuthConfigPort, useClass: NestAuthConfigAdapter },
    { provide: TokenService, useClass: JwtTokenService },
    { provide: UserRepository, useClass: PrismaUserRepository },
    { provide: RefreshTokenRepository, useClass: PrismaRefreshTokenRepository },
  ],
})
export class SecurityModule {}