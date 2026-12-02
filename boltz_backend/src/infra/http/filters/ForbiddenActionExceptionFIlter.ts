import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ForbiddenActionException } from '../../../application/exceptions/ForbiddenActionException.js';

@Catch(ForbiddenActionException)
export class ForbiddenActionExceptionFIlter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {

    const context = host.switchToHttp();
    const response = context.getResponse<Response>();

    return response.status(HttpStatus.FORBIDDEN).json({
      statusCode: HttpStatus.FORBIDDEN,
      error: exception.message,
      message: exception.message,
    })

  }
}