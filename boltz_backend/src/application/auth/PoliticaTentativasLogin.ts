import { Inject, Injectable } from '@nestjs/common';
import { GuardarTentativasLogin } from '../ports/GuardarTentativasLogin.js';
import type { IGuardarTentativasLogin } from '../ports/GuardarTentativasLogin.js';

export const POLITICA_LOGIN = {

  // janela de 15min
  janelaMs: 15 * 60  * 1000,
  //limite de email + IP
  par: 5,
  // limite IP
  ip: 50,
  // limite por email
  email: 10

} as const;


// Livre pra tentar ou bloqueado após (segundos)
export type DecisaoLogin =
  | { bloqueado: false } | { bloqueado: true; tentarApos: number}

// Criando interface para implementação para dar certo nos testes
export interface IPoliticaTentativasLogin {
  checar(email: string, ip: string): Promise<DecisaoLogin>;
  registraErro(email: string, ip: string): Promise<void>;
  registerSuccess(email: string, ip: string): Promise<void>;
  sinalDeAtaque(email: string): Promise<{alerta: boolean, falhas: number}>
}


@Injectable()
export class PoliticaTentativasLogin implements IPoliticaTentativasLogin {
  constructor(
    @Inject(GuardarTentativasLogin)
    private readonly guardarTentLogin: IGuardarTentativasLogin,
  ) {}

  private parChave(email: string, ip: string) {
    return `pares:${email}|${ip}`;
  }
  private ipChave(ip: string) {
    return `ip:${ip}`;
  }
  private emailChave(email: string) {
    return `email:${email}`;
  }

  async registraErro(email: string, ip: string) {
    await this.guardarTentLogin.registrarFalhas(this.parChave(email, ip));
    await this.guardarTentLogin.registrarFalhas(this.ipChave(ip));
    await this.guardarTentLogin.registrarFalhas(this.emailChave(email));
  }

  /** Registra sucesso, mas so zera par email e ip, ip continua registrado erro
   * Isso se dá pelo fato de um atacante acessar a conta para zerar os erros no IP
   **/
  async registerSuccess(email: string, ip: string) {
    await this.guardarTentLogin.reset(this.parChave(email, ip));
  }

  async checar(email: string, ip: string): Promise<DecisaoLogin> {
    const parErro = await this.guardarTentLogin.getFalhas(
      this.parChave(email, ip),
      POLITICA_LOGIN.janelaMs,
    );

    const ipErro = await this.guardarTentLogin.getFalhas(
      this.ipChave(ip),
      POLITICA_LOGIN.janelaMs,
    );

    // tempo de espera
    const espera: number[] = [];

    if (parErro.contador >= POLITICA_LOGIN.par && parErro.maisAntigo !== null) {
      espera.push(parErro.maisAntigo + POLITICA_LOGIN.janelaMs - Date.now());
    }

    if (ipErro.contador >= POLITICA_LOGIN.ip && ipErro.maisAntigo !== null) {
      espera.push(ipErro.maisAntigo + POLITICA_LOGIN.janelaMs - Date.now());
    }

    if (espera.length === 0) return { bloqueado: false };

    const maisLongo = Math.max(...espera);

    return {
      bloqueado: true,
      tentarApos: Math.max(1, Math.ceil(maisLongo / 1000)),
    };
  }

  // para enviar os alerta de sinal de um ataque a uma conta
  async sinalDeAtaque(
    email: string,
  ): Promise<{ alerta: boolean; falhas: number }> {
    const { contador } = await this.guardarTentLogin.getFalhas(
      this.emailChave(email),
      POLITICA_LOGIN.janelaMs,
    );
    return { alerta: contador === POLITICA_LOGIN.email, falhas: contador };
  }
}
