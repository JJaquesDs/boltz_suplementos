import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import {
  CodProdutoConflictException
} from '../../../../application/exceptions/produtosExceptions/CodProdutoConflictException.js';

@Catch(CodProdutoConflictException)
export class CodProdConflictExceptionFilter implements ExceptionFilter {
  catch(exception: Error, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    return response.status(HttpStatus.CONFLICT).json({
      statusCode: HttpStatus.CONFLICT,
      error: exception.message,
      message: exception.message,
    });
  }
}
