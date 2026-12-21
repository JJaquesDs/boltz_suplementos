import { INestApplication } from '@nestjs/common';
import { User } from '../src/domain/entities/User.js';
import { Email } from '../src/domain/entities/value_objects/email.vo.js';
import { FakePasswordHasher } from './doubles/FakePasswordHasher.js';
import { UserRoleVo } from '../src/domain/entities/value_objects/user-role.vo.js';
import { Test } from '@nestjs/testing';
import { InMemoryUserRepository } from './doubles/InMemoryUserRepository.js';
import { AuthController } from '../src/infra/http/controllers/users/AuthController.js';
import { LoginUseCase } from '../src/application/use_cases/LoginUsersUseCase/LoginUseCase.js';
import { RefreshTokenUseCase } from '../src/application/use_cases/LoginUsersUseCase/RefreshTokenUseCase.js';
import { LogoutUseCase } from '../src/application/use_cases/LoginUsersUseCase/LogoutUseCase.js';
import { GetMeUseCase } from '../src/application/use_cases/LoginUsersUseCase/GetMeUseCase.js';
import { PoliticaTentativasLogin, POLITICA_LOGIN } from '../src/application/auth/PoliticaTentativasLogin.js';
import { UserRepository } from '../src/domain/repositories/users/UserRepository.js';
import { RefreshTokenRepository } from '../src/domain/repositories/users/RefreshTokenRepository.js';
import { InMemoryRefreshTokenRepository } from './doubles/InMemoryRefreshTokenRepository.js';
import { PasswordHasher } from '../src/application/ports/PasswordHasher.js';
import { TokenService } from '../src/application/ports/TokenService.js';
import { JwtTokenService } from '../src/infra/security/JwtTokenService.js';
import { AuthConfigPort } from '../src/application/ports/AuthConfigPort.js';
import { GuardarTentativasLogin } from '../src/application/ports/GuardarTentativasLogin.js';
import { GuardarTentativasNaMemoria } from '../src/infra/security/GuardarTentativasNaMemoria.js';
import { RegistroSeguranca } from '../src/application/ports/RegistroSeguranca.js';
import { configureApp } from '../src/app.setup.js';
import { REFRESH_COOKIE } from '../src/infra/http/cookies/refreshCookies.js';
import request from 'supertest';
import { Response } from 'express';

describe('Fluxo de autenticação (e2e)', () => {
  let app: INestApplication;
  let userRepo: InMemoryUserRepository;
  const registro = { registrar: vi.fn() };

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });   // explico abaixo
    vi.resetAllMocks();

    userRepo = new InMemoryUserRepository();
    userRepo.items.push(
      new User('uuid-joao', {
        name: 'João',
        email: Email.criarEmail('joao@exemplo.com'),
        password: await new FakePasswordHasher().hash('senha123'),
        role: UserRoleVo.USER,
      }),
    );

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        LoginUseCase, RefreshTokenUseCase, LogoutUseCase, GetMeUseCase,
        PoliticaTentativasLogin,
        { provide: UserRepository, useValue: userRepo },
        { provide: RefreshTokenRepository, useClass: InMemoryRefreshTokenRepository },
        { provide: PasswordHasher, useClass: FakePasswordHasher },
        { provide: TokenService, useClass: JwtTokenService },          // JWT de verdade
        { provide: AuthConfigPort, useValue: { getJwtSecret: () => 'segredo-de-teste' } },
        { provide: GuardarTentativasLogin, useClass: GuardarTentativasNaMemoria },
        { provide: RegistroSeguranca, useValue: registro },            // espião dos eventos
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    app.getHttpAdapter().getInstance().set('trust proxy', 1);   // só para o teste "outro IP"
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    vi.useRealTimers();
  });

  const logar = (senha = 'senha123', ip?: string) => {
    const req = request(app.getHttpServer()).post('/auth/login');
    if (ip) req.set('X-Forwarded-For', ip);
    return req.send({ email: 'joao@exemplo.com', password: senha });
  };

  const refresh = (cookie: string) =>
    request(app.getHttpServer()).post('/auth/refresh').set('Cookie', cookie);

  const cookieDe = (res: Response): string =>
    (res.get('Set-Cookie') ?? [])
      .find((c) => c.startsWith(`${REFRESH_COOKIE}=`))
      ?.split(';')[0] ?? '';

  it('login, /me, refresh e logout', async () => {
    const login = await logar();
    expect(login.status).toBe(200);
    const cookieA = cookieDe(login);
    expect(cookieA).not.toBe('');

    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      id: 'uuid-joao',
      name: 'João',
      email: 'joao@exemplo.com',
      role: UserRoleVo.USER,
    });

    const renovado = await refresh(cookieA);
    expect(renovado.status).toBe(200);
    const cookieB = cookieDe(renovado);
    expect(cookieB).not.toBe(cookieA); // rotação

    const saida = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Cookie', cookieB);
    expect(saida.status).toBe(204);

    expect((await refresh(cookieB)).status).toBe(401); // sessão encerrada
  });


  it('reuso do token antigo (fora da tolerância) derruba a sessão inteira', async () => {
    const cookieA = cookieDe(await logar());
    const cookieB = cookieDe(await refresh(cookieA));

    vi.setSystemTime(Date.now() + 15_000); // 15 s: passou da tolerância de 10 s

    expect((await refresh(cookieA)).status).toBe(401);
    expect(registro.registrar).toHaveBeenCalledWith(
      expect.objectContaining({ evento: 'reuso_de_token' }),
    );

    expect((await refresh(cookieB)).status).toBe(401); // até o token "novo e legítimo" caiu
  })

  it('Dono da conta em outro IP loga normalmente ', async () => {

    let loginErrado;

    // login errado 5 vezes pelo par IP + email recebe 401 e 429
    for (let i= 0; i < POLITICA_LOGIN.par; i++){

      loginErrado = await logar(`senha${i}`, '1.1.1.1');
      expect(loginErrado.status).toBe(401);
    }

    // login correto do usuário real continua entrando normalmente no seu IP
    const loginCorreto = await logar('senha123', '2.2.2.2')
    expect(loginCorreto.status).toBe(200)
    const cookieA = cookieDe(loginCorreto);
    expect(cookieA).not.toBe('');

    const me = await request(app.getHttpServer())
        .get('/auth/me')
        .set('Authorization', `Bearer ${loginCorreto.body.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      id: 'uuid-joao',
      name: 'João',
      email: 'joao@exemplo.com',
      role: UserRoleVo.USER,
    });

  });

});