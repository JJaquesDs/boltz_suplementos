import {
  Body,
  Controller, Delete,
  Get,
  HttpCode,
  HttpStatus, Param, Patch,
  Post,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { CodProdConflictExceptionFilter } from '../../filters/produtosFilters/CodProdConflictExceptionFilter.js';
import { CreateProdutoUseCase } from '../../../../application/use_cases/ProdutosUseCases/CreateProdutoUseCase.js';
import { CreateProdutoDto } from '../../../../domain/dtos/requests/produtos/CreateProdutoDto.js';
import { ProdutoResponseDto } from '../../../../domain/dtos/responses/produtos/ReadProdutosDto.js';
import { GetAllProdutosUseCase } from '../../../../application/use_cases/ProdutosUseCases/GetAllProdutosUseCase.js';
import { JwtGuard } from '../../guards/JwtGuard.js';
import type { AuthenticatedActor } from '../../../../domain/auth/AuthenticatedActor.js';
import { Roles } from '../../decorators/RolesUser.js';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { CurrentUser } from '../../decorators/CurrentUser.js';
import { RolesGuard } from '../../guards/RolesGuard.js';
import { UpdateProdutosUseCase } from '../../../../application/use_cases/ProdutosUseCases/UpdateProdutosUseCase.js';
import { UpdateProdutoDto } from '../../../../domain/dtos/requests/produtos/UpdateProdutoDto.js';
import {DeleteProdutoUseCase} from "../../../../application/use_cases/ProdutosUseCases/DeleteProdutoUseCase.js";


@Controller('/produtos')
@UseFilters(CodProdConflictExceptionFilter)
export class ProdutoController {
  constructor(
    private readonly createProdUseCase: CreateProdutoUseCase,
    private readonly getAllProdUseCase: GetAllProdutosUseCase,
    private readonly updateProdUseCase: UpdateProdutosUseCase,
    private readonly deleteProdUseCase: DeleteProdutoUseCase,
  ) {}

  @Post('/create')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN)
  async create(
    @CurrentUser() actor: AuthenticatedActor,
    @Body() dto: CreateProdutoDto,
  ): Promise<ProdutoResponseDto> {
    return await this.createProdUseCase.execute(dto);
  }

  @Get('/all')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN)
  async getAll(
    @CurrentUser() actor: AuthenticatedActor,
  ): Promise<ProdutoResponseDto[]> {
    return await this.getAllProdUseCase.execute();
  }

  @Patch('/update/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProdutoDto,
    @CurrentUser() actor: AuthenticatedActor,
  ): Promise<ProdutoResponseDto> {
    return this.updateProdUseCase.execute(id, dto);
  }

  @Delete('delete/:id')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN)
  async delete(
      @Param('id') id: string,
      @CurrentUser() actor: AuthenticatedActor,
  ): Promise<void> {
    return this.deleteProdUseCase.execute(id);
  }

}