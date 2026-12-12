// src/prisma/prisma.module.ts
import { Module } from '@nestjs/common';
import { PrismaService } from './../../../../prisma/prisma.service.js';

@Module({
  providers: [PrismaService],
  exports: [PrismaService], // outros módulos poderão usar
})
export class PrismaModule {}
