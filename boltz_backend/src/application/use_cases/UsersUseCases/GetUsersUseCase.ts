import { Inject, Injectable } from '@nestjs/common';
import {
  type IUserRepository,
  UserRepository,
} from '../../../domain/repositories/users/UserRepository.js';
import { UserResponseDTO } from '../../../domain/dtos/responses/users/ReadUserDTO.js';
import { toUserResponse } from '../../mappers/UserResponseMapper.js';


@Injectable()
export class GetUsersUseCase {
  
  constructor(
    @Inject(UserRepository)
    private readonly userRepository: IUserRepository
  ) {
  }

  async findAll(): Promise<UserResponseDTO[]> {

    const usersList = await this.userRepository.findAll();

    return usersList.map(toUserResponse);

  }
  
}