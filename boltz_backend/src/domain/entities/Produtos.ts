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
    private readonly _props: ProdutosProps,
  ) {}

  // Definindo a regra de atualização na própria classe, ela tem a "responsabilidade" e regra de se alterar
  update(
    data: Partial<
      Pick<
        ProdutosProps,
        | 'nomeProduto'
        | 'codProduto'
        | 'precoCusto'
        | 'precoVenda'
        | 'quantEstoque'
        | 'saidasInd'
        | 'saidasCombo'
      >
    >,
  ) {
    if (data.nomeProduto !== undefined) this._props.nomeProduto = data.nomeProduto;
    if (data.codProduto !== undefined) this._props.codProduto = data.codProduto;
    if (data.precoCusto !== undefined) this._props.precoCusto = data.precoCusto;
    if (data.precoVenda !== undefined) this._props.precoVenda = data.precoVenda;
    if (data.quantEstoque !== undefined) this._props.quantEstoque = data.quantEstoque;
    if (data.saidasInd !== undefined) this._props.saidasInd = data.saidasInd;
  }

  get id(): string {
    return this._id;
  }

  get props(): ProdutosProps {
    return this._props;
  }
}