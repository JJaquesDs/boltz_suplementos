import { Inject, Injectable } from '@nestjs/common';
import { type IProdutosRepository, ProdutosRepository } from '../../../domain/repositories/produtos/ProdutosRepository.js';
import { ProdutoResponseDto } from '../../../domain/dtos/responses/produtos/ReadProdutosDto.js';
import { toProdutoResponse } from '../../mappers/ProdutoResponseMapper.js';

@Injectable()
export class GetAllProdutosUseCase {
  constructor(
    @Inject(ProdutosRepository)
      private produtosRepo: IProdutosRepository,
  ) {}


  async execute(): Promise<ProdutoResponseDto[]>  {

    const produtos = await this.produtosRepo.findAll();

    return produtos.map(toProdutoResponse);

  }
}