import { Produtos } from '../../domain/entities/Produtos.js';
import { ProdutoResponseDto } from '../../domain/dtos/responses/produtos/ReadProdutosDto.js';

export function toProdutoResponse (produto: Produtos): ProdutoResponseDto {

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
