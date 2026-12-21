import type { IProdutosRepository } from '../../../../../domain/repositories/produtos/ProdutosRepository.js';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../../prisma/prisma.service.js';
import { Produtos } from '../../../../../domain/entities/Produtos.js';
import { PrismaProdutoMapper } from '../../mappers/PrismaProdutoMapper.js';

@Injectable()
export class PrismaProdutosRepository implements IProdutosRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Produtos | null> {
    const bruto = await this.prisma.produto.findUnique({
      where: { id },
    });
    return bruto ? PrismaProdutoMapper.toDomain(bruto) : null;
  }

  async findByCodigo(codigo: string): Promise<Produtos | null> {
    const bruto = await this.prisma.produto.findUnique({
      where: { codProduto: codigo },
    });

    return bruto ? PrismaProdutoMapper.toDomain(bruto) : null;
  }

  async findAll(): Promise<Produtos[]> {

    const produtosLista = await this.prisma.produto.findMany({})

    return produtosLista.map(PrismaProdutoMapper.toDomain);
  }

  async create(produto: Produtos): Promise<void> {
      await this.prisma.produto.create({
        data: PrismaProdutoMapper.toPersistence(produto),
      });
  }

  async update(produto: Produtos): Promise<void> {
    const { id, ...data } = PrismaProdutoMapper.toPersistence(produto);

    await this.prisma.produto.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.produto.delete({ where: { id } });
  }
}