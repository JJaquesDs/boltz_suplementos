import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { User } from '../../../domain/entities/User.js';
import { Email } from '../../../domain/entities/value_objects/email.vo.js';
import type { CreateUserDto } from '../../../domain/dtos/requests/users/CreateUserDto.js';
import type { UserResponseDTO } from '../../../domain/dtos/responses/users/ReadUserDTO.js';
import { EmailConflictException } from '../../exceptions/EmailConflictException.js';
import type { IUserRepository } from '../../../domain/repositories/users/UserRepository.js';
import type { IPasswordHasher} from '../../ports/PasswordHasher.js';
import {UserRepository} from "../../../domain/repositories/users/UserRepository.js";
import { PasswordHasher} from '../../ports/PasswordHasher.js';
import {UserRoleVo} from "../../../domain/entities/value_objects/user-role.vo.js";
import {toUserResponse} from "../../mappers/UserResponseMapper.js";


@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(UserRepository) private readonly userRepo: IUserRepository,
    @Inject(PasswordHasher) private readonly hasher: IPasswordHasher,
  ) {}

  async execute(dto: CreateUserDto): Promise<UserResponseDTO> {
    const email = Email.criarEmail(dto.email);

    if (await this.userRepo.findByEmail(email)) {
      throw new EmailConflictException('Email já cadastrado');
    }

    const user = new User(randomUUID(), {
      name: dto.name,
      email,
      contato: dto.contato,
      password: await this.hasher.hash(dto.password),
      role: UserRoleVo.USER,
      isAtivo: true,
    });

    await this.userRepo.create(user);

    return toUserResponse(user);
  }
}
