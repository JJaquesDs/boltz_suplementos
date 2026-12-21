import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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


@Controller('/produtos')
@UseFilters(CodProdConflictExceptionFilter)
export class ProdutoController {

  constructor(
    private readonly createProdUseCase: CreateProdutoUseCase,
    private readonly getAllProdUseCase: GetAllProdutosUseCase
  ) {
  }

  @Post('/create')
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtGuard)
  async create(
    @Body() dto: CreateProdutoDto
  ): Promise<ProdutoResponseDto> {

    return await this.createProdUseCase.execute(dto);

  }

  @Get('/all')
  @UseGuards(JwtGuard)
  async getAll(): Promise<ProdutoResponseDto[]> {

    return await this.getAllProdUseCase.execute();
  }




}