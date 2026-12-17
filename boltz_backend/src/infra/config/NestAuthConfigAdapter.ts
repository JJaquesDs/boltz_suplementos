import { Inject, Injectable } from '@nestjs/common';
import type { IAuthConfig } from '../../application/ports/AuthConfigPort.js';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';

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

  getJwtAccessTtl(): StringValue | number {
    const jwtAccessTtlBruto = this.configService.get('JWT_ACCESS_TTL', { infer: true }) as string;

    if (typeof jwtAccessTtlBruto === 'number') {
      return jwtAccessTtlBruto;
    }

    const valor = String(jwtAccessTtlBruto ?? '15m').trim();

    // Se for um número em string (ex.: "900"), converte para number (segundos)
    if (/^\d+$/.test(valor)) {
      return Number(valor);
    }

    return valor as StringValue;
  }
}
