import { Module } from '@nestjs/common';
import { CreateUserUseCase } from '../application/use_cases/UsersUseCases/CreateUserCase.js';
import {UserController} from "../infra/http/controllers/users/UserController.js";

@Module({
  imports: [],
  controllers: [UserController],
  providers: [
      CreateUserUseCase,
  ],
  exports: [CreateUserUseCase],
})
export class DomainModule {}
