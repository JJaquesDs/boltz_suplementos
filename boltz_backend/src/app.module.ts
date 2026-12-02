import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'
import { UserModule} from './infra/modules/user.module.js';
import { validateEnv } from './config/env.validations.js';
import { resolve } from 'node:path'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(process.cwd(), '.env'),
      validate: validateEnv,
    }),
    UserModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
