import { User } from '../../domain/entities/user.entity';
import { UserNotFoundError } from '../../domain/errors/user-not-found.error';
import { GetUserUseCase } from './get-user.use-case';

describe('GetUserUseCase', () => {
  const repository = {
    create: jest.fn(),
    updatePassword: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
  };
  let useCase: GetUserUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetUserUseCase(repository);
  });

  it('returns the user without exposing the password hash', async () => {
    repository.findById.mockResolvedValue(
      new User('user-1', 'johan', 'johan@test.com', 'hashed-value'),
    );

    const result = await useCase.execute('user-1');

    expect(result).toEqual({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
    });
  });

  it('throws UserNotFoundError when the user does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(useCase.execute('missing')).rejects.toThrow(UserNotFoundError);
  });
});
