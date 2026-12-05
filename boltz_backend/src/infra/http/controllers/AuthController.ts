import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { LoginUseCase } from '../../../application/use_cases/UsersUseCases/LoginUseCase.js';
import { LoginDto } from '../../../domain/dtos/requests/LoginDto.js';
import { JwtGuard } from '../guards/JwtGuard.js';
import { CurrentUser } from '../decorators/CurrentUser.js';
import type { AuthenticatedActor } from '../../../domain/auth/AuthenticatedActor.js';
import type { Response } from 'express';
import { getRefreshCookieOption, REFRESH_COOKIE } from '../cookies/refreshCookies.js';

@Controller('/auth')
export class AuthController {

  constructor(private readonly loginUseCase: LoginUseCase) {}

  @Post('/login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({passthrough: true}) res: Response
  ): Promise<{accessToken: string}> {

    const { accessToken, refreshToken } = await this.loginUseCase.execute(dto);

    res.cookie(REFRESH_COOKIE, refreshToken, getRefreshCookieOption())

    return { accessToken };

  }

  @Get('/me')
  @UseGuards(JwtGuard)
  async meLogin(@CurrentUser() actor: AuthenticatedActor): Promise<AuthenticatedActor>{

    return actor;

  }


}