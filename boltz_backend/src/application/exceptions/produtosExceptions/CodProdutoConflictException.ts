export class CodProdutoConflictException extends Error {
  public readonly campo?: string;

  constructor(mensagem: string, campo?: string, opcoes?: ErrorOptions) {
    super(mensagem, opcoes);

    this.name = 'CodProdutoConflictException';
    this.campo = campo;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}