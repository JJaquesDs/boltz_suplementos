import { InvalidEmailException } from '../../../application/exceptions/InvalidEmailException.js';

export class Email {
  private readonly _valor: string;

  private constructor(valor: string) {
    this._valor = valor;
  }

  public static criarEmail(email: string): Email {
    const emailLimpo = email.toLowerCase();
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!regex.test(email)) {
      throw new InvalidEmailException('Email inválido');
    }

    return new Email(emailLimpo);
  }

  public get valor(): string{
    return this._valor;
  }
}