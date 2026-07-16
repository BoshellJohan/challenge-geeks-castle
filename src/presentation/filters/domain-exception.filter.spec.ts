import { ArgumentsHost } from '@nestjs/common';
import { EmailAlreadyInUseError } from '../../domain/errors/email-already-in-use.error';
import { InvalidCredentialsError } from '../../domain/errors/invalid-credentials.error';
import { UserNotFoundError } from '../../domain/errors/user-not-found.error';
import { DomainExceptionFilter } from './domain-exception.filter';

function createHost() {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;
  return { host, status, json };
}

describe('DomainExceptionFilter', () => {
  it('maps UserNotFoundError to a 404 HTTP response', () => {
    const { host, status, json } = createHost();

    new DomainExceptionFilter().catch(new UserNotFoundError('missing'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      statusCode: 404,
      message: 'User with id "missing" not found',
      error: 'Not Found',
    });
  });

  it('maps InvalidCredentialsError to a 401 HTTP response', () => {
    const { host, status, json } = createHost();

    new DomainExceptionFilter().catch(new InvalidCredentialsError(), host);

    expect(status).toHaveBeenCalledWith(401);
    expect(json).toHaveBeenCalledWith({
      statusCode: 401,
      message: 'Invalid credentials',
      error: 'Unauthorized',
    });
  });

  it('maps EmailAlreadyInUseError to a 409 HTTP response', () => {
    const { host, status, json } = createHost();

    new DomainExceptionFilter().catch(
      new EmailAlreadyInUseError('johan@test.com'),
      host,
    );

    expect(status).toHaveBeenCalledWith(409);
    expect(json).toHaveBeenCalledWith({
      statusCode: 409,
      message: 'Email "johan@test.com" is already in use',
      error: 'Conflict',
    });
  });
});
