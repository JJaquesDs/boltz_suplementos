import { Injectable, Logger } from '@nestjs/common';
import {
  LimparRefTokenExpUseCase
} from '../../application/use_cases/LoginUsersUseCase/LimparRefTokenExpUseCase.js';
import { Cron, CronExpression } from '@nestjs/schedule';


@Injectable()
export class RefreshTokenCleanJob {

  private readonly logger = new Logger(RefreshTokenCleanJob.name);

  constructor( private readonly cleanup: LimparRefTokenExpUseCase) {}

  // rotina para limpar tokens expirados
  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async handle(): Promise<void>{

    try {
      const removed = await this.cleanup.execute()
      this.logger.log(`Refresh tokens expirados removidos: ${removed}`)
    } catch (error){
      this.logger.error(`Falha na limpeza de tokens expirados`, error);
    }

  }

}