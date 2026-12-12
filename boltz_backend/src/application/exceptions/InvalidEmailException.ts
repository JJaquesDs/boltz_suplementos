export class InvalidEmailException extends Error {

  public readonly campo?: string;

  constructor(mensagem: string, campo?: string, opcoes?: ErrorOptions) {
    super(mensagem, opcoes);
    this.name = "InvalidEmailException";
    this.campo = campo;
    Object.setPrototypeOf(this, new.target.prototype);

  }

}