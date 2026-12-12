import { Injectable } from '@nestjs/common';
import type { IGuardarTentativasLogin , FalhaInstantanea } from '../../application/ports/GuardarTentativasLogin.js';
import { Interval } from '@nestjs/schedule';

export const MAX_KEYS = 50_000;
export const MAX_ERROS_KEY = 100;
export const MAX_TEMP_MS = 60 * 60 * 1000; // 1h

@Injectable()
export class GuardarTentativasNaMemoria implements IGuardarTentativasLogin {

  // Armazena as entradas
  private readonly entradas = new Map<string, number[]>();

  registrarFalhas(key: string): Promise<void> {

    // recupera os valores, se não houver, usa um number[] vazio
    const marcaTemporal = this.entradas.get(key) ?? [];

    // registra a nova tentativa
    marcaTemporal.push(Date.now());
    // limita as tentativas por usuário (shift() retira primeiro valor)
    if (marcaTemporal.length > MAX_ERROS_KEY) marcaTemporal.shift();

    // deleta e seta a chave para o fim do map, vira a chave mais recente
    this.entradas.delete(key);
    this.entradas.set(key, marcaTemporal);

    if (this.entradas.size > MAX_KEYS) {

      // pega a primeira (mais antiga) e deleta para não estourar limite
      const ultimoRecente = this.entradas.keys().next().value;
      if (ultimoRecente !== undefined) this.entradas.delete(ultimoRecente);
    }

    return Promise.resolve();
  }

  getFalhas(key: string, janelaMs: number): Promise<FalhaInstantanea> {

    // recupera os valores
    const marcaTempo = this.entradas.get(key);
    // se não houver dados, zera falhas instantâneas
    if (!marcaTempo) return Promise.resolve({ contador: 0, maisAntigo: null });

    const limite = Date.now() - janelaMs;
    const recente = marcaTempo.filter((t) => t > limite);

    if (recente.length === 0) {
      this.entradas.delete(key);
      return Promise.resolve({ contador: 0, maisAntigo: null });
    }

    if (recente.length !== marcaTempo.length) this.entradas.set(key, recente);

    return Promise.resolve({
      contador: recente.length,
      maisAntigo: recente[0] ?? null,
    });
  }

  reset(key: string): Promise<void> {
    this.entradas.delete(key);
    return Promise.resolve();
  }

  @Interval(60_000)
  varrer(): void {
    const limite: number = Date.now() - MAX_TEMP_MS;
    for (const [key, marcaTempo] of this.entradas) {
      const ultimo: number = marcaTempo[marcaTempo.length - 1];

      if (ultimo === undefined || ultimo < limite) this.entradas.delete(key);
    }
  }
}