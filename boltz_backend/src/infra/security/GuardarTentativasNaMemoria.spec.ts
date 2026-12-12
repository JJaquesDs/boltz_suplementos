import { GuardarTentativasNaMemoria, MAX_KEYS } from './GuardarTentativasNaMemoria.js';

describe('GuardarTentativasNaMemoria', () => {

  let armazenamento: GuardarTentativasNaMemoria;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    armazenamento = new GuardarTentativasNaMemoria();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('esquece falhas fora da janela', async () => {
    await armazenamento.registrarFalhas('k');
    vi.advanceTimersByTime(16 * 60_000);

    const resultado = await armazenamento.getFalhas('k', 15 * 60_000);
    expect(resultado.contador).toBe(0);
  });

  it('registra 3 falhas na mesma chave', async () => {

    await armazenamento.registrarFalhas('k');
    await armazenamento.registrarFalhas('k');
    await armazenamento.registrarFalhas('k');

    const resultado = await armazenamento.getFalhas('k', 60_000);
    expect(resultado.contador).toBe(3);

  });

  it('Chave que nunca falhou não adiciona contador e mais antiga', async () => {

    await armazenamento.registrarFalhas('K');
    await armazenamento.registrarFalhas('L');

    const resultado = await armazenamento.getFalhas('M', 60_000);
    expect(resultado.contador).toBe(0);
    expect(resultado.maisAntigo).toBeNull();

  })

  it('Login bem sucedido zera a chave', async () => {

    await armazenamento.registrarFalhas('M')
    await armazenamento.registrarFalhas('M')
    await armazenamento.registrarFalhas('K')  // teste ver se registra ou n

    const antes = await armazenamento.getFalhas('M', 60_000);
    expect(antes.contador).toBe(2);

    await armazenamento.reset('M');

    expect(await armazenamento.getFalhas('M', 60_000)).toBe(0);
    // intocada
    expect(await armazenamento.getFalhas('K', 60_000)).toBe(1);

  })


  it('150 falhas, chave não consome memória a cima do  limite', async () => {


    for (let i = 0; i < 150; i++) {

      await armazenamento.registrarFalhas('K');
    }

    const falhas = await armazenamento.getFalhas('K', 60_000)

    expect(falhas.contador).toBe(100);

  });

  it('A falha mais antiga e mais antiga dentro da janela', async () => {

    // tempo inicial
    const tInicial = Date.now();

    // avançando no tempo e registrando mais uma falha
    await armazenamento.registrarFalhas('K');
    vi.advanceTimersByTime(5 * 60_000);
    await armazenamento.registrarFalhas('K');

    const antes = await armazenamento.getFalhas('K', 15 * 60_000);
    expect(antes.contador).toBe(2);
    expect(antes.maisAntigo).toBe(tInicial);

    // avançando para 16min
    vi.advanceTimersByTime(11 * 60_000);

    const depois = await armazenamento.getFalhas('K', 15 * 60_000);
    expect(depois.contador).toBe(1);
    expect(depois.maisAntigo).toBe(tInicial + 5 * 60_000);

  })

  it('Descarta a chave menos recente ao passar do limite', async () => {

    for (let i = 0; i <= MAX_KEYS; i++){
      await armazenamento.registrarFalhas(`chave-${i}`);
    }

    const primeira = await armazenamento.getFalhas('chave-0', 15 * 60_000);
    const ultima = await armazenamento.getFalhas(`chave-${MAX_KEYS}`, 15 * 60_000);

    console.log(primeira.contador);
    console.log(ultima.maisAntigo);
    expect(primeira.contador).toBe(0); // foi descartada
    expect(ultima.maisAntigo).toBe(1); // sobreviveu

  })

  it('Varredura das chaves', async () => {

    // registrando falhas em menos de 1h (intervalo da varredura)
    await armazenamento.registrarFalhas('K');
    await armazenamento.registrarFalhas('K');
    await armazenamento.registrarFalhas('K');

    // avançando 2h e chamando varredura
    vi.advanceTimersByTime(180 * 60_000);
    armazenamento.varrer()

    // consultando em um dia
    const resultado = await armazenamento.getFalhas('K', 24 * 60 * 60_000);

    expect(resultado.contador).toBe(0)

  })

})

