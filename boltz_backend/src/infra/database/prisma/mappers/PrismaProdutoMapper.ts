import {
  Produto as PrismaProduto,
} from '../../../../generated/prisma/client.js';
import { Produtos } from '../../../../domain/entities/Produtos.js';

export class PrismaProdutoMapper {
  static toDomain(bruto: PrismaProduto): Produtos {
    return new Produtos(bruto.id, {
      nomeProduto: bruto.nomeProduto,
      codProduto: bruto.codProduto,
      precoCusto: bruto.precoCusto,
      precoVenda: bruto.precoVenda,
      quantEstoque: bruto.quantEstoque,
      saidasInd: bruto.saidasInd ?? 0,
      saidasCombo: bruto.saidasCombo ?? 0,
    });
  }

  static toPersistence(produto: Produtos){

    return {
      id: produto.id,
      nomeProduto: produto.props.nomeProduto,
      codProduto: produto.props.codProduto,
      precoCusto: produto.props.precoCusto,
      precoVenda: produto.props.precoVenda,
      quantEstoque: produto.props.quantEstoque,
      saidasInd: produto.props.saidasInd ?? 0,
      saidasCombo: produto.props.saidasCombo ?? 0,
    };

  }

}