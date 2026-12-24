import {
  Body,
  Controller, Get, Inject,
  Param,
  Patch,
  Post,
  UseFilters,
  UseGuards,
} from '@nestjs/common';

import { EmailConflictExceptionFilter } from '../../filters/EmailConflictExceptionFilter.js';
import { InvalidEmailExceptionFilter } from '../../filters/InvalidEmailExceptionFilter.js';
import { CreateUserUseCase } from '../../../../application/use_cases/UsersUseCases/CreateUserCase.js';
import { CreateUserDto } from '../../../../domain/dtos/requests/users/CreateUserDto.js';
import { UserResponseDTO } from '../../../../domain/dtos/responses/users/ReadUserDTO.js';
import { UpdateUserDto } from '../../../../domain/dtos/requests/users/UpdateUserDto.js';
import { UpdateUserCase } from '../../../../application/use_cases/UsersUseCases/UpdateUserCase.js';
import { UserNotFoundExceptionFilter } from '../../filters/UserNotFoundExceptionFilter.js';
import { ForbiddenActionExceptionFIlter } from '../../filters/ForbiddenActionExceptionFIlter.js';
import { JwtGuard } from '../../guards/JwtGuard.js';
import { CurrentUser } from '../../decorators/CurrentUser.js';
import type { AuthenticatedActor } from '../../../../domain/auth/AuthenticatedActor.js';
import { type IUserRepository, UserRepository } from '../../../../domain/repositories/users/UserRepository.js';
import { GetUsersUseCase } from '../../../../application/use_cases/UsersUseCases/GetUsersUseCase.js';
import { RolesGuard } from '../../guards/RolesGuard.js';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { Roles } from '../../decorators/RolesUser.js';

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
    private readonly getUsersUseCase: GetUsersUseCase,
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

  @Get('/all')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN)
  async getAll(
    @CurrentUser() actor: AuthenticatedActor,
  ): Promise<UserResponseDTO[]> {

    return this.getUsersUseCase.findAll();
  }
}
