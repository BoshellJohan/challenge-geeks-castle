import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { EmailAlreadyInUseError } from '../../domain/errors/email-already-in-use.error';
import { InvalidCredentialsError } from '../../domain/errors/invalid-credentials.error';
import { UserNotFoundError } from '../../domain/errors/user-not-found.error';

const ERROR_MAPPING: ReadonlyArray<{
  type: new (...args: never[]) => Error;
  statusCode: HttpStatus;
  error: string;
}> = [
  {
    type: UserNotFoundError,
    statusCode: HttpStatus.NOT_FOUND,
    error: 'Not Found',
  },
  {
    type: EmailAlreadyInUseError,
    statusCode: HttpStatus.CONFLICT,
    error: 'Conflict',
  },
  {
    type: InvalidCredentialsError,
    statusCode: HttpStatus.UNAUTHORIZED,
    error: 'Unauthorized',
  },
];

@Catch(UserNotFoundError, EmailAlreadyInUseError, InvalidCredentialsError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: Error, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const mapping = ERROR_MAPPING.find(
      ({ type }) => exception instanceof type,
    ) ?? {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
    };
    response.status(mapping.statusCode).json({
      statusCode: mapping.statusCode,
      message: exception.message,
      error: mapping.error,
    });
  }
}
