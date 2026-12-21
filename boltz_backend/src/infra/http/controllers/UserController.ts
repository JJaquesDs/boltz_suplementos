import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  UseFilters,
  UseGuards,
} from '@nestjs/common';

import { EmailConflictExceptionFilter } from '../filters/EmailConflictExceptionFilter.js';
import { InvalidEmailExceptionFilter } from '../filters/InvalidEmailExceptionFilter.js';
import { CreateUserUseCase } from '../../../application/use_cases/UsersUseCases/CreateUserCase.js';
import { CreateUserDto } from '../../../domain/dtos/requests/users/CreateUserDto.js';
import { UserResponseDTO } from '../../../domain/dtos/responses/users/ReadUserDTO.js';
import { UpdateUserDto } from '../../../domain/dtos/requests/users/UpdateUserDto.js';
import { UpdateUserCase } from '../../../application/use_cases/UsersUseCases/UpdateUserCase.js';
import { UserNotFoundExceptionFilter } from '../filters/UserNotFoundExceptionFilter.js';
import { ForbiddenActionExceptionFIlter } from '../filters/ForbiddenActionExceptionFIlter.js';
import { JwtGuard } from '../guards/JwtGuard.js';
import { CurrentUser } from '../decorators/CurrentUser.js';
import type { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';
import { Throttle } from '@nestjs/throttler';

@Controller('users')
@UseFilters(
  EmailConflictExceptionFilter,
  InvalidEmailExceptionFilter,
  UserNotFoundExceptionFilter,
  ForbiddenActionExceptionFIlter
)
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserCase,
  ) {}

  @Post('/create')
  async create(@Body() dto: CreateUserDto): Promise<UserResponseDTO> {
    return this.createUserUseCase.execute(dto);
  }

  @Patch('/update/:id')
  @UseGuards(JwtGuard)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() actor: AuthenticatedActor,
  ): Promise<UserResponseDTO> {
    return this.updateUserUseCase.execute(id, dto, actor);
  }
}
