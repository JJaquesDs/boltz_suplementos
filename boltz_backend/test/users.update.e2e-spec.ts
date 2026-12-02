import { describe } from 'vitest';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UserController } from '../src/infra/http/controllers/UserController.js';
import { UpdateUserCase } from '../src/application/use_cases/UsersUseCases/UpdateUserCase.js';
import { UserFind } from '../src/application/helpers/UserFind.js';
import { UserRepository } from '../src/domain/repositories/UserRepository.js';
import { InMemoryUserRepository } from './doubles/InMemoryUserRepository.js';
import { PasswordHasher } from '../src/application/ports/PasswordHasher.js';
import { FakePasswordHasher } from './doubles/FakePasswordHasher.js';
import { configureApp } from '../src/app.setup.js';
import request from 'supertest';
import { CreateUserUseCase } from '../src/application/use_cases/UsersUseCases/CreateUserCase.js';

describe('PATCH /users/update/:id', () => {
  let app: INestApplication;

  const validBody = {
    name: 'Rikelme',
    email: 'rikelme@exemplo.com',
    password: '654321',
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        CreateUserUseCase,
        UpdateUserCase,
        UserFind,
        { provide: UserRepository, useClass: InMemoryUserRepository },
        { provide: PasswordHasher, useClass: FakePasswordHasher },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('Atualiza usuário e  não devolve a senha', async () => {
    // Primeiro criando o user
    const createdUser = await request(app.getHttpServer())
      .post('/users/create')
      .send(validBody);

    // Pegando o id criado
    const userId = await createdUser.body.id;

    const response = await request(app.getHttpServer())
      .patch(`/users/update/${userId}`)
      .send({
        name: 'joao',
      });

    expect(response.body).not.toHaveProperty('password');
    expect(response.status).toBe(200);
    expect(response.body.name).toBe('joao');
  });

  it('Rejeita quando o cliente tenta atualizar o role', async () => {
    // Primeiro criando o user
    const createdUser = await request(app.getHttpServer())
      .post('/users/create')
      .send(validBody);

    // Pegando o id criado
    const userId = await createdUser.body.id;

    const response = await request(app.getHttpServer()).patch(
      `/users/update/${userId}`,
    ).send({
      role: "ADMIN"
    });

    expect(response.status).toBe(400);

  })

  it(' Recusa quando o cliente tenta atualizar um email já existente', async () => {

    // criando primeiro usuário
    const createdUser = await request(app.getHttpServer()).post(`/users/create`).send(validBody);

    const createdSecondUser = await request(app.getHttpServer())
      .post(`/users/create`)
      .send({
        name: 'joao',
        email: 'joao@exemplo.com',
        password: '123456',
      });

    // Pegando o id criado do segundo
    const userId = await createdSecondUser.body.id;

    // Tentado atualizar o segundo usuário com mesmo email do primeiro
    const response = await request(app.getHttpServer())
      .patch(`/users/update/${userId}`)
      .send(validBody);

    expect(response.status).toBe(409)
  });
});
