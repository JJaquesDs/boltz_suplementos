import { Inject, Injectable } from '@nestjs/common';
import { ProdutosRepository } from '../../../domain/repositories/produtos/ProdutosRepository.js';
import type { IProdutosRepository } from '../../../domain/repositories/produtos/ProdutosRepository.js';
import { CreateProdutoDto } from '../../../domain/dtos/requests/produtos/CreateProdutoDto.js';
import { ProdutoResponseDto } from '../../../domain/dtos/responses/produtos/ReadProdutosDto.js';
import { CodProdutoConflictException } from '../../exceptions/produtosExceptions/CodProdutoConflictException.js';
import { Produtos } from '../../../domain/entities/Produtos.js';
import { randomUUID } from 'node:crypto';
import { toProdutoResponse } from '../../mappers/ProdutoResponseMapper.js';


@Injectable()
export class CreateProdutoUseCase {

  constructor(
    @Inject(ProdutosRepository)
      private produtosRepo: IProdutosRepository
  ) {
  }

  async execute(dto: CreateProdutoDto): Promise<ProdutoResponseDto> {

      const codigo = await this.produtosRepo.findByCodigo(dto.codProduto);

      if (codigo) {
        throw new CodProdutoConflictException(
          'O código já existe em outro produto.',
        );
      }

      const produto = new Produtos(randomUUID(), {
        nomeProduto: dto.nomeProduto,
        codProduto: dto.codProduto,
        precoCusto: dto.precoCusto,
        precoVenda: dto.precoVenda,
        quantEstoque: dto.quantEstoque,
        saidasCombo: dto.saidasCombo,
        saidasInd: dto.saidasInd,
      });

      await this.produtosRepo.create(produto);

      return toProdutoResponse(produto);
  }

}