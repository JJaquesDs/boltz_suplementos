export type ProdutosProps = {
  nomeProduto: string;
  codProduto: string;
  precoCusto: number;
  precoVenda: number;
  quantEstoque: number;
  saidasInd: number;
  saidasCombo: number;
}

export class Produtos {

  constructor(
    private readonly _id: string,
    private readonly _props: ProdutosProps)
  {}

  get id(): string {
    return this._id;
  }

  get props(): ProdutosProps {
    return this._props;
  }
}