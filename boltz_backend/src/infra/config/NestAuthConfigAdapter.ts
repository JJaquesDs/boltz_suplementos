import { Inject, Injectable } from '@nestjs/common';
import type { IAuthConfig } from  '../../application/ports/AuthConfigPort.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NestAuthConfigAdapter implements IAuthConfig {
  constructor(
    @Inject(ConfigService)
    private readonly configService: ConfigService<
      Record<string, unknown>,
      true
    >,
  ) {}

  getJwtSecret(): string {
    return this.configService.get('JWT_SECRET', { infer: true }) as string;
  }
}