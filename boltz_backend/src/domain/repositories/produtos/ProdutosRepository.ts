import { Produtos } from '../../entities/Produtos.js';

export interface IProdutosRepository {
  findById(id: string): Promise<Produtos | null>;

  findByCodigo(cod: string): Promise<Produtos | null>;

  findAll(): Promise<Produtos[]>;

  create(produto: Produtos): Promise<void>;

  update(produto: Produtos): Promise<void>;

  delete(id: string): Promise<void>;
}

export const ProdutosRepository = Symbol('ProdutosRepository');