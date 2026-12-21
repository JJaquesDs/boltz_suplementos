import { Inject, Injectable } from '@nestjs/common';
import { UserRepository } from '../../../domain/repositories/users/UserRepository.js';
import type { IUserRepository } from '../../../domain/repositories/users/UserRepository.js';
import { PasswordHasher } from '../../ports/PasswordHasher.js';
import type { IPasswordHasher } from '../../ports/PasswordHasher.js';
import { UpdateUserDto } from '../../../domain/dtos/requests/users/UpdateUserDto.js';
import { UserResponseDTO } from '../../../domain/dtos/responses/users/ReadUserDTO.js';
import { BuscarUser } from '../../helpers/BuscarUser.js';
import { Email } from '../../../domain/entities/value_objects/email.vo.js';
import { EmailConflictException } from '../../exceptions/EmailConflictException.js';
import { toUserResponse } from '../../mappers/UserResponseMapper.js';
import { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';
import { UserRoleVo } from '../../../domain/entities/value_objects/user-role.vo.js';
import { ForbiddenActionException } from '../../exceptions/ForbiddenActionException.js';

@Injectable()
export class UpdateUserCase {
  constructor(
    @Inject(UserRepository) private readonly userRepo: IUserRepository,
    @Inject(PasswordHasher) private readonly hasher: IPasswordHasher,
    private readonly userFindHelper: BuscarUser,
  ) {}

  private ensureCanUpdate(targetUserId: string, actor: AuthenticatedActor) {

    const isOwner = actor.id === targetUserId;
    const isAdmin = actor.role === UserRoleVo.ADMIN;

    if (!isOwner && !isAdmin) {
      throw new ForbiddenActionException('Você não tem permissão para alterar esse usuário');
    }
  }

  async execute(
    targetUserId: string,
    dto: UpdateUserDto,
    actor: AuthenticatedActor
  ): Promise<UserResponseDTO> {

    this.ensureCanUpdate(targetUserId, actor);

    const user = await this.userFindHelper.buscarUser(targetUserId);
    const email = dto.email
      ? await this.resolveEmail(dto.email, user.id)
      : undefined;
    const passwordHash = dto.password
      ? await this.hasher.hash(dto.password)
      : undefined;

    user.update({
      name: dto.name,
      email: email,
      password: passwordHash,
    });

    await this.userRepo.update(user);

    return toUserResponse(user);
  }

  async resolveEmail(emailBruto: string, atualUserId: string): Promise<Email> {
    const email = Email.criarEmail(emailBruto);
    const existing = await this.userRepo.findByEmail(email);

    if (existing && existing.id !== atualUserId) {
      throw new EmailConflictException('Email já cadastrado');
    }

    return email;
  }
}

