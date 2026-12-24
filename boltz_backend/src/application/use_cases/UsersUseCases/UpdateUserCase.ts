import { Inject, Injectable } from '@nestjs/common';
import { UserRepository } from '../../../domain/repositories/users/UserRepository.js';
import type { IUserRepository } from '../../../domain/repositories/users/UserRepository.js';
import { PasswordHasher } from '../../ports/PasswordHasher.js';
import type { IPasswordHasher } from '../../ports/PasswordHasher.js';
import { UpdateUserDto } from '../../../domain/dtos/requests/users/UpdateUserDto.js';
import { UserResponseDTO } from '../../../domain/dtos/responses/users/ReadUserDTO.js';
import { BuscarUser } from '../../helpers/BuscarUser.js';
import { toUserResponse } from '../../mappers/UserResponseMapper.js';
import { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';
import {
  UserRole,
  UserRoleVo,
} from '../../../domain/entities/value_objects/user-role.vo.js';
import { ForbiddenActionException } from '../../exceptions/ForbiddenActionException.js';

@Injectable()
export class UpdateUserCase {
  constructor(
    @Inject(UserRepository) private readonly userRepo: IUserRepository,
    @Inject(PasswordHasher) private readonly hasher: IPasswordHasher,
    private readonly userFindHelper: BuscarUser,
  ) {}

  private validarPermissaoAtualizacao(
    userAlvo: { id: string; role: UserRole },
    actor: AuthenticatedActor,
  ) {
    const dono: boolean = actor.id === userAlvo.id;
    const superUser: boolean = actor.role === UserRoleVo.SUPERUSER;
    const admin: boolean = actor.role === UserRoleVo.ADMIN;

    const alvoSuper: boolean = userAlvo.role === UserRoleVo.SUPERUSER;
    const alvoAdmin: boolean = userAlvo.role === UserRoleVo.ADMIN;

    const podeAtualizar: boolean =
      dono || (superUser && !alvoSuper) || (admin && !alvoSuper && !alvoAdmin);

    if (!podeAtualizar) {
      throw new ForbiddenActionException(
        'Você não tem permissão para alterar esse usuário',
      );
    }
  }

  async execute(
    userIdAlvo: string,
    dto: UpdateUserDto,
    actor: AuthenticatedActor,
  ): Promise<UserResponseDTO> {



    const user = await this.userFindHelper.buscarUser(userIdAlvo);

    this.validarPermissaoAtualizacao(
      {id: user.id, role:user.props.role},
      actor
    );
    const passwordHash = dto.password
      ? await this.hasher.hash(dto.password)
      : undefined;

    user.update({
      name: dto.name,
      contato: dto.contato,
      password: passwordHash,
    });

    await this.userRepo.update(user);

    return toUserResponse(user);
  }
}

