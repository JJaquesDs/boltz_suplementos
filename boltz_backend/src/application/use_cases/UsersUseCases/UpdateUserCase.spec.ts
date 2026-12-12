// import { beforeEach, describe, expect, it } from 'vitest';
// import { InMemoryUserRepository } from '../../../../test/doubles/InMemoryUserRepository.js';
// import { FakePasswordHasher } from '../../../../test/doubles/FakePasswordHasher.js';
// import { User } from '../../../domain/entities/User.js';
// import { UpdateUserCase } from './UpdateUserCase.js';
// import { BuscarUser } from '../../helpers/BuscarUser.js';
// import { Email } from '../../../domain/entities/value_objects/email.vo.js';
// import { UserRoleVo } from '../../../domain/entities/value_objects/user-role.vo.js';
// import { UserNotFoundException } from '../../exceptions/UserNotFoundException.js';
// import { EmailConflictException } from '../../exceptions/EmailConflictException.js';
//
// describe('UpdateUserCase', () => {
//   let useCase: UpdateUserCase;
//   let userRepo: InMemoryUserRepository;
//   let useFinderHelper: BuscarUser;
//   let hasher: FakePasswordHasher;
//
//   beforeEach(() => {
//     userRepo = new InMemoryUserRepository();
//     hasher = new FakePasswordHasher();
//     useFinderHelper = new BuscarUser(userRepo);
//     useCase = new UpdateUserCase(userRepo, hasher, useFinderHelper);
//   });
//
//   it('Atualiza apenas o nome e não devolve a senha', async () => {
//     const user = new User('user-1', {
//       name: 'Rikelme',
//       email: Email.criarEmail('rikelme@exemplo.com'),
//       password: 'hashed-password',
//       role: UserRoleVo.USER,
//     });
//     await userRepo.create(user);
//
//     const result = await useCase.execute('user-1', { name: 'Rikelme 2.0' });
//
//     expect(result).toMatchObject({
//       name: 'Rikelme 2.0',
//       email: 'rikelme@exemplo.com',
//     });
//     expect(result).not.toHaveProperty('password');
//   });
//
//   it('Lanva erro quando o usuário não existe', async () => {
//     await expect(
//       useCase.execute('id-inexistente', { name: 'Teste' }),
//     ).rejects.toThrow(UserNotFoundException);
//   });
//
//   it('Lanva conflito quando o novo email já pertence a outro usuário', async () => {
//     await userRepo.create(
//       new User('user-1', {
//         name: 'Joao',
//         email: Email.criarEmail('rikelme@exemplo.com'),
//         password: '123',
//         role: UserRoleVo.USER,
//       }),
//     );
//
//     await userRepo.create(
//       new User('user-2', {
//         name: 'Jane',
//         email: Email.criarEmail('jane@exemplo.com'),
//         password: '123',
//         role: UserRoleVo.USER,
//       }),
//     );
//
//     await expect(
//       useCase.execute('user-1', { email: 'jane@exemplo.com' }),
//     ).rejects.toThrow(EmailConflictException);
//   });
// });
