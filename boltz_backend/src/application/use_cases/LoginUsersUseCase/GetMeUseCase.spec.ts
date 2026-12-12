import { GetMeUseCase } from './GetMeUseCase.js';
import { UserRole } from '../../../generated/prisma/enums.js';
import { UnauthorizedException } from '@nestjs/common';

function criarCenario(){

  const userRepo = {
    findById: vi.fn().mockResolvedValue(null),
    findByEmail: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue(undefined),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
  };

  const useCase = new GetMeUseCase(
    userRepo,
  )

  return {
    useCase,
    userRepo
  }

}

describe('GetMeUseCase', () => {

  const actor = { id: 'uuid1', nome: 'joao', email: 'a@a.com', role: UserRole.USER };

  it('Usuário existe, devolve id, name, email, password', async () => {

    const { useCase, userRepo } = criarCenario();

    userRepo.findById.mockResolvedValue({id: 'uuid1', props: {name: 'joao', email: 'joao@email.com', role: UserRole.USER}});

    const userOk = await useCase.execute(actor);

    expect(userOk).not.toHaveProperty('password');


  });

  it('Usuário não encontrado', async () => {

    const { useCase } = criarCenario();

    const erro = await useCase.execute(actor).catch((e) => e);
    expect(erro).toBeInstanceOf(UnauthorizedException);

  })


})


