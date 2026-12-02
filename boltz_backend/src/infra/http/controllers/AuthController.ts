import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { LoginUseCase } from '../../../application/use_cases/UsersUseCases/LoginUseCase.js';
import { LoginDto } from '../../../domain/dtos/requests/LoginDto.js';
import { JwtGuard } from '../guards/JwtGuard.js';
import { CurrentUser } from '../decorators/CurrentUser.js';
import type { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';


@Controller('auth')
export class AuthController {

  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Post('login')
  async login(@Body() dto: LoginDto): Promise<{accessToken: string}> {

    return await this.loginUseCase.execute(dto);

  }

  @Get('me')
  @UseGuards(JwtGuard)
  async meLogin(@CurrentUser() actor: AuthenticatedActor): Promise<AuthenticatedActor>{

    return actor;

  }


}