import { configureApp } from '../src/app.setup.js';
import { INestApplication } from '@nestjs/common';
import { TokenService } from '../src/application/ports/TokenService.js';
import { AuthController } from '../src/infra/http/controllers/users/AuthController.js';
import { LoginUseCase } from '../src/application/use_cases/LoginUsersUseCase/LoginUseCase.js';
import { RefreshTokenUseCase } from '../src/application/use_cases/LoginUsersUseCase/RefreshTokenUseCase.js';
import { LogoutUseCase } from '../src/application/use_cases/LoginUsersUseCase/LogoutUseCase.js';
import { GetMeUseCase } from '../src/application/use_cases/LoginUsersUseCase/GetMeUseCase.js';
import { REFRESH_COOKIE } from '../src/infra/http/cookies/refreshCookies.js';
import  { Test } from '@nestjs/testing';
import request from 'supertest';
import { LoginAttemptsException } from '../src/application/exceptions/LoginAttemptsException.js';

describe('AuthController (HTTP)', () => {
  let app: INestApplication;

  const loginUseCase = { execute: vi.fn() };
  const refreshUseCase = { execute: vi.fn() };
  const logoutUseCase = { execute: vi.fn() };
  const getMeUseCase = { execute: vi.fn() };
  const tokenService = { verifyAccessToken: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();   // zera chamadas e retornos configurados nos testes anteriores

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: LoginUseCase, useValue: loginUseCase },
        { provide: RefreshTokenUseCase, useValue: refreshUseCase },
        { provide: LogoutUseCase, useValue: logoutUseCase },
        { provide: GetMeUseCase, useValue: getMeUseCase },
        { provide: TokenService, useValue: tokenService },   // o JwtGuard real usa este
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);   // cookie-parser, filtros, pipes: o mesmo app de verdade
    await app.init();
  });

  afterEach(async () => { await app.close(); });

  it('login ok: devolve só o accessToken e grava o refresh em cookie httpOnly', async () => {
    loginUseCase.execute.mockResolvedValue({
      accessToken: 'access-123',
      refreshToken: 'refresh-secreto',
      refreshTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'a@a.com', password: '123456' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ accessToken: 'access-123' });   // refresh NÃO vai no body

    const cookie = (response.get('Set-Cookie') ?? []).join(';');
    expect(cookie).toContain(`${REFRESH_COOKIE}=refresh-secreto`);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Path=/auth');
    expect(cookie).toContain('SameSite=Strict');
  });

  it('Login bloqueado não entra', async () => {

    loginUseCase.execute.mockRejectedValue(new LoginAttemptsException(120));

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'a@a.com', password: '123456' });

    expect(response.status).toBe(429);
    expect(response.headers['retry-after']).toBe('120');
    expect(response.body).toEqual({
      error: 'Muitas tentativas, tente novamente mais tarde',
      message: 'Muitas tentativas, tente novamente mais tarde',
      statusCode: 429,
    });
  });

  it('Login com body inválido, email sem formato ou senha vazia', async () => {

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'joao.com', password: '' });

    expect(response.status).toBe(400);

    expect(loginUseCase.execute).not.toHaveBeenCalled();


  })

  it('Logout, Set-cookie apaga e valor vazio em expires', async () => {
    logoutUseCase.execute.mockResolvedValue(undefined);

    const response = await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Cookie', [`${REFRESH_COOKIE}=refresh-secreto`]);

    const cookie = (response.get('Set-Cookie') ?? []).join(';');

    expect(response.status).toBe(204);
    expect(cookie).toContain(`${REFRESH_COOKIE}=`);
    expect(cookie).toContain('Expires=Thu, 01 Jan 1970 00:00:00 GMT');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Path=/auth');
    expect(cookie).toContain('SameSite=Strict');
  });

  it('/me sem token retorna 401', async () => {
    const response = await request(app.getHttpServer()).get('/auth/me');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: 'Token não informado.',
      error: 'Unauthorized',
      statusCode: 401,
    });
  });

  it('/me com token retorna 200', async () => {
    tokenService.verifyAccessToken.mockReturnValue({
      sub: 'u1',
      role: 'USER',
    });

    const userResponse = {
      id: 'u1',
      role: 'USER',
    };

    getMeUseCase.execute.mockResolvedValue(userResponse);

    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', 'Bearer token-valido');

    expect(response.status).toBe(200);
    expect(getMeUseCase.execute).toHaveBeenCalledWith({
      id: 'u1',
      role: 'USER',
    });
    expect(response.body).toEqual(userResponse);
  });

});