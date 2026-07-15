import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { EmailAlreadyInUseError } from '../../domain/errors/email-already-in-use.error';
import { UserNotFoundError } from '../../domain/errors/user-not-found.error';

@Catch(UserNotFoundError, EmailAlreadyInUseError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: Error, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const statusCode =
      exception instanceof UserNotFoundError
        ? HttpStatus.NOT_FOUND
        : HttpStatus.CONFLICT;
    response.status(statusCode).json({
      statusCode,
      message: exception.message,
      error: statusCode === HttpStatus.NOT_FOUND ? 'Not Found' : 'Conflict',
    });
  }
}
