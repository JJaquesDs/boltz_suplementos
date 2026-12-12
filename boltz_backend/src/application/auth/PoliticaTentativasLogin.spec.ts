import { GuardarTentativasNaMemoria } from '../../infra/security/GuardarTentativasNaMemoria.js';
import {
  POLITICA_LOGIN,
  PoliticaTentativasLogin,
} from './PoliticaTentativasLogin.js';
import {it} from "vitest";

describe('PoliticaTentativasLogin', () => {
  let armazenamento: GuardarTentativasNaMemoria;
  let politica: PoliticaTentativasLogin;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T13:00:00Z')); // 10h em Brasília
    armazenamento = new GuardarTentativasNaMemoria();
    politica = new PoliticaTentativasLogin(armazenamento);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('Bloqueia na 5° falha do mesmo email e ip', async () => {
    for (let i = 0; i < 4; i++) {
      await politica.registraErro('a@a.com', '1.1.1.1');
    }
    expect((await politica.checar('a@a.com', '1.1.1.1')).bloqueado).toBe(false);

    await politica.registraErro('a@a.com', '1.1.1.1');
    expect((await politica.checar('a@a.com', '1.1.1.1')).bloqueado).toBe(true);
  });

  it('Bloqueia na 50° falha do mesmo ip', async () => {

    for (let i = 0; i < POLITICA_LOGIN.ip - 1; i++) {
      await politica.registraErro(`user${i}@a.com`,'1.1.1.1');
    }

    // erro 49 ainda n bloqueia
    expect((await politica.checar('outro@a.com','1.1.1.1')).bloqueado).toBe(false);

    // erro 50 bloqueia
    await politica.registraErro('user50@a.com', '1.1.1.1');
    expect((await politica.checar('a@a.com', '1.1.1.1')).bloqueado).toBe(true);

  })

  it('Tempo de espera de acordo com primeira falha', async () => {
    await politica.registraErro('a@a.com', '1.1.1.1');

    vi.advanceTimersByTime(60_000);

    for (let i = 0; i < 4; i++) {
      await politica.registraErro('a@a.com', '1.1.1.1');
    }

    const decisao = await politica.checar('a@a.com', '1.1.1.1');

    // a 1° falha tem 1 min de idade: faltam (15 - 1 min) para ela sair
    const tempoEmEsperaReal = (POLITICA_LOGIN.janelaMs - 60_000) / 1000;

    expect(decisao).toEqual({
      bloqueado: true,
      tentarApos: tempoEmEsperaReal,
    });
  });

  it('Acertar um login com email não vai desbloquear o ip', async () => {

    for (let i = 0; i < POLITICA_LOGIN.ip; i++) {

      // erros ao limite do ip
      await politica.registraErro(`user${i}@a.com`, `1.1.1.1`);

    }

    // checar se está bloqueado o IP
    expect((await politica.checar(`outro@a.com`, '1.1.1.1')).bloqueado).toBe(true);

    // Registra sucesso com login por email certo no mesmo IP
    await politica.registerSuccess('outro@a.com', '1.1.1.1');

    // Login sucedido continua travando o IP
    expect((await politica.checar(`outro@a.com`, '1.1.1.1')).bloqueado).toBe(true,);


  })
});
