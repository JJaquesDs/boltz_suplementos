import { Inject, Injectable } from '@nestjs/common';
import { RefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';
import type { IRefreshTokenRepository } from '../../../domain/repositories/RefreshTokenRepository.js';


@Injectable()
export class LimparRefTokenExpUseCase {
  
  constructor(
    @Inject(RefreshTokenRepository)
      private readonly refreshTokenRepo: IRefreshTokenRepository 
  ) {
  }

  async execute(): Promise<number>{

    return await this.refreshTokenRepo.deletarExpirados(new Date());

  }
  
  
  
}

