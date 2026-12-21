import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'
import { UserModule} from './application/module/user.module.js';
import { validarEnv } from './config/env.validations.js';
import { resolve } from 'node:path'
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import {APP_GUARD} from "@nestjs/core";
import { ProdutoModule } from './application/module/produto.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(process.cwd(), '.env'),
      validate: validarEnv,
    }),
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot([{name: 'default', ttl: 60_000, limit: 300}]),
    UserModule,
    ProdutoModule,
  ],
  controllers: [],
  providers: [
    {provide: APP_GUARD, useClass: ThrottlerGuard}
  ],
})
export class AppModule {}
