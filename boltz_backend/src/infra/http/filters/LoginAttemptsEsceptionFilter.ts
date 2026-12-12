import { Response } from 'express';
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { LoginAttemptsException } from '../../../application/exceptions/LoginAttemptsException.js';

@Catch(LoginAttemptsException)
export class LoginAttemptsExceptionFilter implements ExceptionFilter {
  catch(exception: LoginAttemptsException, host: ArgumentsHost){

    const contexto = host.switchToHttp();
    const response = contexto.getResponse<Response>();

    return response
      .status(HttpStatus.TOO_MANY_REQUESTS)
      .setHeader('Retry-After', String(exception.tentarApos))
      .json({
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        error: exception.message,
        message: exception.message,
      });

  }
}