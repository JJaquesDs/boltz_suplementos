import { Inject, Injectable } from '@nestjs/common';
import {
  type IProdutosRepository,
  ProdutosRepository,
} from '../../../domain/repositories/produtos/ProdutosRepository.js';
import { ProdutoNotFoundException } from '../../exceptions/produtosExceptions/ProdutoNotFoundException.js';


@Injectable()
export class DeleteProdutoUseCase {
  
  constructor(
    @Inject(ProdutosRepository)
      private readonly produtosRepo: IProdutosRepository
  ) {
  }

  async execute(id: string): Promise<void> {

    const produto = await this.produtosRepo.findById(id);

    if (!produto) {
      throw new ProdutoNotFoundException('Produto não encontrado.');
    }

    await this.produtosRepo.delete(id);

  }
  
}