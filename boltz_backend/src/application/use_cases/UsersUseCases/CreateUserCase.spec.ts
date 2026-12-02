import { describe } from 'vitest';
import { InMemoryUserRepository } from '../../../../test/doubles/InMemoryUserRepository.js';
import { CreateUserUseCase } from './CreateUserCase.js';
import { FakePasswordHasher } from '../../../../test/doubles/FakePasswordHasher.js';
import { UserRoleVo } from '../../../domain/entities/value_objects/user-role.vo.js';
import { asyncWrapProviders } from 'node:async_hooks';
import { ConflictException } from '@nestjs/common';

describe('CreateUserCase', () => {
  
  let repo: InMemoryUserRepository;
  let userCase: CreateUserUseCase;
  
  const dto = { name: 'Joao', email: 'joao@email.com', password: 'senha123' };
  
  beforeEach(() => {
    // novo repositório para teste: sem dependência entre testes, cada um vai ter um
    repo = new InMemoryUserRepository();
    userCase = new CreateUserUseCase(repo, new FakePasswordHasher());
  });
  
  it('cria o usuário sempre com role USER', async () => {
    const result = await userCase.execute(dto);
    
    expect(result.role).toBe(UserRoleVo.USER);
    expect(repo.items).toHaveLength(1);
    expect(repo.items[0].props.role).toBe(UserRoleVo.USER);
  });
  
  it('Guarda o hash da senha, nunca a senha pura', async () => {
    await userCase.execute(dto);

    expect(repo.items[0].props.password).not.toBe(dto.password);
  });

  it('Lança conflict quando email já existe'), async () => {
    await userCase.execute(dto);

    await expect(userCase.execute(dto)).rejects.toThrow(ConflictException);
  }
  
})