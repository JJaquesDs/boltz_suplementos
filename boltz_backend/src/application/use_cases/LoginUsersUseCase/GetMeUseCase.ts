import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserRepository } from '../../../domain/repositories/users/UserRepository.js';
import type { IUserRepository } from '../../../domain/repositories/users/UserRepository.js';
import { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';
import { UserResponseDTO } from '../../../domain/dtos/responses/users/ReadUserDTO.js';
import { toUserResponse } from '../../mappers/UserResponseMapper.js';

@Injectable()
export class GetMeUseCase {

  constructor(
    @Inject(UserRepository) private readonly userRepo: IUserRepository
  ) {}

  async execute(ator: AuthenticatedActor): Promise<UserResponseDTO>{

    // checa se o usuário existe ou está ativo
    const user = await this.userRepo.findById(ator.id);
    if (!user || !user.props.isAtivo) {
      throw new UnauthorizedException('Sessão inválida.')
    }

    return toUserResponse(user);

  }


}