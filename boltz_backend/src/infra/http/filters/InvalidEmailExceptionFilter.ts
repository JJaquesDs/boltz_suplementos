import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';

import { Response } from 'express';
import { InvalidEmailException } from '../../../application/exceptions/InvalidEmailException.js';

@Catch(InvalidEmailException)
export class InvalidEmailExceptionFilter implements ExceptionFilter {
  catch(exception: Error, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    return response.status(HttpStatus.NOT_ACCEPTABLE).json({
      statusCode: HttpStatus.NOT_ACCEPTABLE,
      error: exception.message,
      message: exception.message,
    });
  }
}