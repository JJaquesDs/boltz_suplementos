import { Module } from '@nestjs/common';
import { PrismaModule } from '../../infra/database/prisma/modules/prisma.module.js';
import { ProdutoController } from '../../infra/http/controllers/produtos/ProdutoController.js';
import { CreateProdutoUseCase } from '../use_cases/ProdutosUseCases/CreateProdutoUseCase.js';
import { GetAllProdutosUseCase } from '../use_cases/ProdutosUseCases/GetAllProdutosUseCase.js';
import { ProdutosRepository } from '../../domain/repositories/produtos/ProdutosRepository.js';
import { PrismaProdutosRepository } from '../../infra/database/prisma/repository/produtos/PrismaProdutosRepository.js';
import { SecurityModule } from '../../infra/security/module/security.module.js';
import { TokenService } from '../ports/TokenService.js';
import { JwtTokenService } from '../../infra/security/JwtTokenService.js';
import { AuthConfigPort } from '../ports/AuthConfigPort.js';
import { NestAuthConfigAdapter } from '../../infra/config/NestAuthConfigAdapter.js';
import { UpdateProdutosUseCase } from '../use_cases/ProdutosUseCases/UpdateProdutosUseCase.js';
import { DeleteProdutoUseCase } from '../use_cases/ProdutosUseCases/DeleteProdutoUseCase.js';

@Module({
  imports: [PrismaModule, SecurityModule],
  controllers: [ProdutoController],
  providers: [
    CreateProdutoUseCase,
    GetAllProdutosUseCase,
    UpdateProdutosUseCase,
    DeleteProdutoUseCase,
    { provide: ProdutosRepository, useClass: PrismaProdutosRepository },
    { provide: TokenService, useClass: JwtTokenService },
    { provide: AuthConfigPort, useClass: NestAuthConfigAdapter },
  ],
})
export class ProdutoModule {}