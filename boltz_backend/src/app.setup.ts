import cookieParser from 'cookie-parser';
import { logger } from './infra/logs/Logger.js'
import {INestApplication, ValidationPipe} from "@nestjs/common";
import { InvalidEmailExceptionFilter } from './infra/http/filters/InvalidEmailExceptionFilter.js';
import { EmailConflictExceptionFilter } from './infra/http/filters/EmailConflictExceptionFilter.js';
import { UserNotFoundExceptionFilter } from './infra/http/filters/UserNotFoundExceptionFilter.js';
import { ForbiddenActionExceptionFIlter } from './infra/http/filters/ForbiddenActionExceptionFIlter.js';
import { LoginAttemptsExceptionFilter } from './infra/http/filters/LoginAttemptsEsceptionFilter.js';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http'
import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';
import { CodProdConflictExceptionFilter } from './infra/http/filters/produtosFilters/CodProdConflictExceptionFilter.js';
import { ProdNotFoundExceptionFilter } from './infra/http/filters/produtosFilters/ProdNotFoundExceptionFilter.js';

export function configureApp(app: INestApplication) {

  // pino para logs http
  app.use(
    pinoHttp({
      logger,
      genReqId: (_req, res) => {
        const id = randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
      },
      customLogLevel: (_req, res, err) =>
        err || res.statusCode >= 500
          ? 'error'
          : res.statusCode >= 400
            ? 'warn'
            : 'info',
    }),
  );

  // cabeçalhos de segurança
  app.use(helmet());

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });


  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // remove campos que nao estao no dto
      forbidNonWhitelisted: true, // devolve 400 caso algúem tente enviar (ex: role)
      transform: true,
    }),
  );

    app.useGlobalFilters(
      new InvalidEmailExceptionFilter(),
      new EmailConflictExceptionFilter(),
      new UserNotFoundExceptionFilter(),
      new ForbiddenActionExceptionFIlter(),
      new LoginAttemptsExceptionFilter(),
      new CodProdConflictExceptionFilter(),
      new ProdNotFoundExceptionFilter()
    );

    // para aceitar cookies
    app.enableCors({
      origin: process.env.FRONTEND_URL,
      credentials: true,
      methods: ['GET', 'HEAD', 'POST', 'PATCH', 'PUT', 'DELETE'],
      exposedHeaders: ['Retry-After', 'X-Request-Id'],
      maxAge: 600,
    });

    app.use(cookieParser());

}