import { ArgumentsHost } from '@nestjs/common';
import { UserNotFoundError } from '../../domain/errors/user-not-found.error';
import { DomainExceptionFilter } from './domain-exception.filter';

describe('DomainExceptionFilter', () => {
  it('maps UserNotFoundError to a 404 HTTP response', () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({ getResponse: () => ({ status }) }),
    } as unknown as ArgumentsHost;

    new DomainExceptionFilter().catch(new UserNotFoundError('missing'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith({
      statusCode: 404,
      message: 'User with id "missing" not found',
      error: 'Not Found',
    });
  });
});
