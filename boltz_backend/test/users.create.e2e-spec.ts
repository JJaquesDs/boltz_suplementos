import { describe } from 'vitest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { UserController } from '../src/infra/http/controllers/UserController.js';
import { CreateUserUseCase } from '../src/application/use_cases/UsersUseCases/CreateUserCase.js';
import { InMemoryUserRepository } from './doubles/InMemoryUserRepository.js';

import { UserRepository } from '../src/domain/repositories/UserRepository.js';
import { FakePasswordHasher } from './doubles/FakePasswordHasher.js';
import { PasswordHasher } from '../src/application/ports/PasswordHasher.js';
import { configureApp } from '../src/app.setup.js';
import request from 'supertest';
import { UpdateUserCase } from '../src/application/use_cases/UsersUseCases/UpdateUserCase.js';
import { UserFind } from '../src/application/helpers/UserFind.js';

describe('POST /users/create', () => {

  let app: INestApplication;

  const validBody = { name: 'Joao', email: 'joao@exemplo.com', password: '123456' };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        CreateUserUseCase,
        UpdateUserCase,
        UserFind,
        {provide: UserRepository, useClass: InMemoryUserRepository},
        {provide: PasswordHasher, useClass: FakePasswordHasher}
      ]
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app)
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('Cria um usuário com role USER e não devolve a senha', async () => {
    const response = await request(app.getHttpServer()).post('/users/create').send(validBody);

    expect(response.body).toMatchObject({
      name: 'Joao',
      email: 'joao@exemplo.com',
      role: 'USER',
    });

    expect(response.body).not.toHaveProperty('password');

    expect(response.status).toBe(201);
  });

  it('Rejeita quando o cliente tenta enviar role', async () => {

    const response = await request(app.getHttpServer()).post('/users/create').send({
      ...validBody, role: 'SUPERUSER'
    });

    expect(response.status).toBe(400);
  });

  it('Rejeita email inválido', async () => {

    const response = await request(app.getHttpServer()).post('/users/create').send({
      ...validBody,
      email: 'naoÉemail.com'
    })

    expect(response.status).toBe(406);

  })

  it('Retorna conflito quando o email já existe', async () => {

    await request(app.getHttpServer()).post('/users/create').send(validBody)

    const response = await request(app.getHttpServer())
      .post('/users/create')
      .send(validBody);

    expect(response.status).toBe(409);

  })

})