import { Inject, Injectable } from '@nestjs/common';
import { UserRepository } from '../../domain/repositories/users/UserRepository.js';
import type { IUserRepository } from '../../domain/repositories/users/UserRepository.js';
import { UserNotFoundException } from '../exceptions/UserNotFoundException.js';

@Injectable()
export class BuscarUser {

  constructor (
    @Inject(UserRepository) private readonly userRepo: IUserRepository
  ){}

  async buscarUser(id: string){

    const user = await this.userRepo.findById(id);

    if(!user){
      throw new UserNotFoundException('Usuário não encontrado');
    }

    return user;
  }

}