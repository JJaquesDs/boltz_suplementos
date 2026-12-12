import {LoginUseCase} from "./LoginUseCase.js";
import {LoginAttemptsException} from "../../exceptions/LoginAttemptsException.js";
import {UnauthorizedException} from "@nestjs/common";
import {REFRESH_TOKEN_TTL_MS} from "../../auth/constants.js";

function criarCenario() {

  // mocks

  const userRepo = {
    findById: vi.fn().mockResolvedValue(null),
    findByEmail: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue(undefined),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
  };
  const hasher = {
    hash: vi.fn().mockResolvedValue('hash'),
    comparar: vi.fn().mockResolvedValue(false),
  };
  const tokenService = {
    assinarAccessToken: vi.fn().mockReturnValue('access-token'),
    gerarRefreshToken: vi.fn().mockReturnValue('refresh-token'),
    hashRefreshToken: vi.fn().mockReturnValue('refresh-hash'),
    verifyAccessToken: vi.fn().mockReturnValue('verify-token'),
  };
  const refreshTokenRepo = {
    create: vi.fn().mockResolvedValue(undefined),
    findByHash: vi.fn().mockResolvedValue(null),
    rotate: vi.fn().mockResolvedValue(false),
    revogarFamilia: vi.fn().mockResolvedValue(undefined),
    deletarExpirados: vi.fn().mockResolvedValue(0),
  };
  const politica = {
    checar: vi.fn().mockResolvedValue({ bloqueado: false }),
    registraErro: vi.fn().mockResolvedValue(undefined),
    registerSuccess: vi.fn().mockResolvedValue(undefined),
  };

  const useCase = new LoginUseCase(
    userRepo,
    hasher,
    tokenService,
    refreshTokenRepo,
    politica,
  );
  return {
    useCase,
    userRepo,
    hasher,
    tokenService,
    refreshTokenRepo,
    politica,
  };
}

describe('LoginUserUseCase', () => {

  const dto = { email: 'a@a.com', password: 'qualquer-senha' };

  it('bloqueado: não consulta o banco, não roda o bcrypt e não registra falha', async () => {
    const { useCase, userRepo, hasher, politica } = criarCenario();
    politica.checar.mockResolvedValue({ bloqueado: true, tentarApos: 120 });

    const erro = await useCase.execute(dto, '1.1.1.1').catch((e) => e);

    expect(erro).toBeInstanceOf(LoginAttemptsException);
    expect(erro.tentarApos).toBe(120);

    expect(politica.checar).toHaveBeenCalledWith('a@a.com', '1.1.1.1');
    expect(userRepo.findByEmail).not.toHaveBeenCalled();
    expect(hasher.comparar).not.toHaveBeenCalled();
    expect(politica.registraErro).not.toHaveBeenCalled();
    expect(politica.registerSuccess).not.toHaveBeenCalled();
  });

  it('email inexistente: registra 1 falha, não roda o bcrypt e não cria sessão', async () => {
    const { useCase, hasher, politica, refreshTokenRepo } = criarCenario();
    // findByEmail já devolve null por padrão: não há nada a preparar

    const erro = await useCase.execute(dto, '1.1.1.1').catch((e) => e);

    expect(erro).toBeInstanceOf(UnauthorizedException);

    expect(politica.registraErro).toHaveBeenCalledTimes(1);
    expect(politica.registraErro).toHaveBeenCalledWith('a@a.com', '1.1.1.1');
    expect(hasher.comparar).not.toHaveBeenCalled();
    expect(politica.registerSuccess).not.toHaveBeenCalled();
    expect(refreshTokenRepo.create).not.toHaveBeenCalled();
  });

  it('senha errada: registra 1 falha e não cria sessão', async () => {
    const { useCase, userRepo, hasher, politica, refreshTokenRepo } =
      criarCenario();

    userRepo.findByEmail.mockResolvedValue({
      id: 'uuid1',
      props: { password: 'hash-armazenado', role: 'USER' },
    });
    // hasher.comparar já devolve false por padrão

    const erro = await useCase.execute(dto, '1.1.1.1').catch((e) => e);

    expect(erro).toBeInstanceOf(UnauthorizedException);

    expect(hasher.comparar).toHaveBeenCalledWith(
      dto.password,
      'hash-armazenado',
    );
    expect(politica.registraErro).toHaveBeenCalledTimes(1);
    expect(politica.registraErro).toHaveBeenCalledWith('a@a.com', '1.1.1.1');
    expect(politica.registerSuccess).not.toHaveBeenCalled();
    expect(refreshTokenRepo.create).not.toHaveBeenCalled();
  });

  it('tudo certo: registra sucesso, cria a sessão e devolve os tokens', async () => {
    vi.useFakeTimers();
    const agora = new Date('2026-12-09T01:34:24.010Z');
    vi.setSystemTime(agora);

    try {
      const { useCase, userRepo, hasher, politica, refreshTokenRepo } =
        criarCenario();

      userRepo.findByEmail.mockResolvedValue({
        id: 'uuid1',
        props: { password: 'hash-armazenado', role: 'USER' },
      });
      hasher.comparar.mockResolvedValue(true);

      const resultado = await useCase.execute(dto, '1.1.1.1');

      expect(resultado).toMatchObject({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        refreshTokenExpiresAt: new Date(agora.getTime() + REFRESH_TOKEN_TTL_MS),
      });
      expect(politica.registerSuccess).toHaveBeenCalledTimes(1);
      expect(politica.registerSuccess).toHaveBeenCalledWith(
        'a@a.com',
        '1.1.1.1',
      );
      expect(politica.registraErro).not.toHaveBeenCalled();
      expect(refreshTokenRepo.create).toHaveBeenCalledTimes(1);
      expect(refreshTokenRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'uuid1', tokenHash: 'refresh-hash' }),
      );
    } finally {
      vi.useRealTimers();
    }
  });


})

