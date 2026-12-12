import cookieParser from 'cookie-parser';

import {INestApplication, ValidationPipe} from "@nestjs/common";
import { InvalidEmailExceptionFilter } from './infra/http/filters/InvalidEmailExceptionFilter.js';
import { EmailConflictExceptionFilter } from './infra/http/filters/EmailConflictExceptionFilter.js';
import { UserNotFoundExceptionFilter } from './infra/http/filters/UserNotFoundExceptionFilter.js';
import { ForbiddenActionExceptionFIlter } from './infra/http/filters/ForbiddenActionExceptionFIlter.js';
import { LoginAttemptsExceptionFilter } from './infra/http/filters/LoginAttemptsEsceptionFilter.js';
import helmet from 'helmet';

export function configureApp(app: INestApplication) {

  // cabeçalhos de segurança
  app.use(helmet());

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
      new LoginAttemptsExceptionFilter()
    );

    // para aceitar cookies
    app.enableCors({
      origin: process.env.FRONTEND_URL, credentials: true
    });

    app.use(cookieParser());

}