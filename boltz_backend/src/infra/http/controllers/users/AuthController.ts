import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Ip,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { LoginUseCase } from '../../../../application/use_cases/LoginUsersUseCase/LoginUseCase.js';
import { LogoutUseCase } from '../../../../application/use_cases/LoginUsersUseCase/LogoutUseCase.js';
import { LoginDto } from '../../../../domain/dtos/requests/users/LoginDto.js';
import { JwtGuard } from '../../guards/JwtGuard.js';
import { CurrentUser } from '../../decorators/CurrentUser.js';
import type { AuthenticatedActor } from '../../../../domain/auth/AuthenticatedActor.js';
import type { Response, Request } from 'express';
import { getRefreshCookieClearOption, getRefreshCookieOption, lerRefreshCookie, REFRESH_COOKIE } from '../../cookies/refreshCookies.js';
import { RefreshTokenUseCase } from '../../../../application/use_cases/LoginUsersUseCase/RefreshTokenUseCase.js';
import {Throttle} from "@nestjs/throttler";
import { UserResponseDTO } from '../../../../domain/dtos/responses/users/ReadUserDTO.js';
import { GetMeUseCase } from '../../../../application/use_cases/LoginUsersUseCase/GetMeUseCase.js';

@Controller('/auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly getMeUseCase: GetMeUseCase,
  ) {}

  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @Post('/login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ accessToken: string }> {
    const { accessToken, refreshToken, refreshTokenExpiresAt } =
      await this.loginUseCase.execute(dto, ip);

    res.cookie(
      REFRESH_COOKIE,
      refreshToken,
      getRefreshCookieOption(refreshTokenExpiresAt),
    );

    return { accessToken };
  }

  @Get('/me')
  @UseGuards(JwtGuard)
  async meLogin(
    @CurrentUser() actor: AuthenticatedActor,
  ): Promise<UserResponseDTO> {
    return this.getMeUseCase.execute(actor);
  }

  @Throttle({ default: { limit: 40, ttl: 60_000 } })
  @Post('/refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Ip() ip: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ accessToken: string }> {
    const tokenBruto = lerRefreshCookie(req);

    const { accessToken, refreshToken, refreshTokenExpiresAt } =
      await this.refreshTokenUseCase.execute(tokenBruto, ip);

    res.cookie(
      REFRESH_COOKIE,
      refreshToken,
      getRefreshCookieOption(refreshTokenExpiresAt),
    );

    return { accessToken };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() req: Request,
    @Ip() ip: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const tokenBruto = lerRefreshCookie(req);

    await this.logoutUseCase.execute(tokenBruto, ip);

    res.clearCookie(REFRESH_COOKIE, getRefreshCookieClearOption());
  }
}