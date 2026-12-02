import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';

import { Response } from 'express';

import { UserNotFoundException } from '../../../application/exceptions/UserNotFoundException.js';

@Catch(UserNotFoundException)
export class UserNotFoundExceptionFilter implements ExceptionFilter {


  catch(exception: Error, host: ArgumentsHost) {
    
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    return response.status(HttpStatus.NOT_FOUND).json({
      statusCode: HttpStatus.NOT_FOUND,
      error: exception.message,
      message: exception.message,
    })

  }
  
}