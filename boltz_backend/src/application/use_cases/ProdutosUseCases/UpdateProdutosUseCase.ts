import { HttpException, Inject, Injectable } from '@nestjs/common';
import { UpdateProdutoDto } from '../../../domain/dtos/requests/produtos/UpdateProdutoDto.js';
import { ProdutoResponseDto } from '../../../domain/dtos/responses/produtos/ReadProdutosDto.js';
import { type IProdutosRepository, ProdutosRepository } from '../../../domain/repositories/produtos/ProdutosRepository.js';
import { ProdutoNotFoundException } from '../../exceptions/produtosExceptions/ProdutoNotFoundException.js';
import { toProdutoResponse } from '../../mappers/ProdutoResponseMapper.js';
import { Produtos } from '../../../domain/entities/Produtos.js';
import {
  CodProdConflictExceptionFilter
} from '../../../infra/http/filters/produtosFilters/CodProdConflictExceptionFilter.js';
import { CodProdutoConflictException } from '../../exceptions/produtosExceptions/CodProdutoConflictException.js';


@Injectable()
export class UpdateProdutosUseCase {
  constructor(
    @Inject(ProdutosRepository) private readonly prodRepo: IProdutosRepository,
  ) {}

  async execute(
    targetProdId: string,
    dto: UpdateProdutoDto
  ): Promise<ProdutoResponseDto>  {

    const produto = await this.prodRepo.findById(targetProdId);

    if (!produto) {
      throw new ProdutoNotFoundException('Produto não encontrado.');
    }

    // se já houver produto com código lança exception
    const codigo = dto.codProduto
      ? await this.resolveCod(dto.codProduto, produto.id)
      : undefined;

    produto.update({
      nomeProduto: dto.nomeProduto,
      codProduto: dto.codProduto,
      precoCusto: dto.precoCusto,
      precoVenda: dto.precoVenda,
      quantEstoque: dto.quantEstoque,
      saidasInd: dto.saidasInd,
      saidasCombo: dto.saidasCombo,
    });

    await this.prodRepo.update(produto);

    return toProdutoResponse(produto)
  }

  async resolveCod(codBruto: string, atualProdId: string): Promise<Produtos | null>  {

    const existente = await this.prodRepo.findByCodigo(codBruto);

    if (existente && existente.id !== atualProdId) {
      throw new CodProdutoConflictException('Código já foi cadastrado.')
    }

    return existente
  }

}