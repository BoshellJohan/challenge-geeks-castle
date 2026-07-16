import { User } from '../../domain/entities/user.entity';
import { ListUsersUseCase } from './list-users.use-case';

describe('ListUsersUseCase', () => {
  const repository = {
    create: jest.fn(),
    updatePassword: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
  };
  let useCase: ListUsersUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new ListUsersUseCase(repository);
  });

  it('returns all users without password hashes', async () => {
    repository.findAll.mockResolvedValue([
      new User('user-1', 'johan', 'johan@test.com', 'hash-1'),
      new User('user-2', 'ivan', 'ivan@test.com', 'hash-2'),
    ]);

    const result = await useCase.execute();

    expect(result).toEqual([
      { id: 'user-1', username: 'johan', email: 'johan@test.com' },
      { id: 'user-2', username: 'ivan', email: 'ivan@test.com' },
    ]);
  });
});
