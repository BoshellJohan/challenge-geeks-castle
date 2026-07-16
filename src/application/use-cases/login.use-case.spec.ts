import { User } from '../../domain/entities/user.entity';
import { InvalidCredentialsError } from '../../domain/errors/invalid-credentials.error';
import { LoginUseCase } from './login.use-case';

describe('LoginUseCase', () => {
  const repository = {
    create: jest.fn(),
    updatePassword: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
  };
  const hasher = { hash: jest.fn(), compare: jest.fn() };
  let useCase: LoginUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new LoginUseCase(repository, hasher);
  });

  it('returns the user data when credentials are valid', async () => {
    repository.findByEmail.mockResolvedValue(
      new User('user-1', 'johan', 'johan@test.com', 'stored-hash'),
    );
    hasher.compare.mockResolvedValue(true);

    const result = await useCase.execute({
      email: 'johan@test.com',
      password: 'MySecret123!',
    });

    expect(repository.findByEmail).toHaveBeenCalledWith('johan@test.com');
    expect(hasher.compare).toHaveBeenCalledWith('MySecret123!', 'stored-hash');
    expect(result).toEqual({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
    });
  });

  it('throws InvalidCredentialsError when the email is not registered', async () => {
    repository.findByEmail.mockResolvedValue(null);

    await expect(
      useCase.execute({ email: 'nadie@test.com', password: 'whatever123' }),
    ).rejects.toThrow(InvalidCredentialsError);

    expect(hasher.compare).not.toHaveBeenCalled();
  });

  it('throws the same error and message when the password does not match', async () => {
    repository.findByEmail.mockResolvedValue(
      new User('user-1', 'johan', 'johan@test.com', 'stored-hash'),
    );
    hasher.compare.mockResolvedValue(false);

    const wrongPassword = useCase.execute({
      email: 'johan@test.com',
      password: 'WrongPass123',
    });
    await expect(wrongPassword).rejects.toThrow(InvalidCredentialsError);
    await expect(wrongPassword).rejects.toThrow('Invalid credentials');

    repository.findByEmail.mockResolvedValue(null);
    const missingEmail = useCase.execute({
      email: 'nadie@test.com',
      password: 'WrongPass123',
    });
    await expect(missingEmail).rejects.toThrow('Invalid credentials');
  });

  it('throws InvalidCredentialsError when the user has no password assigned yet', async () => {
    repository.findByEmail.mockResolvedValue(
      new User('user-1', 'johan', 'johan@test.com', null),
    );

    await expect(
      useCase.execute({ email: 'johan@test.com', password: 'whatever123' }),
    ).rejects.toThrow(InvalidCredentialsError);

    expect(hasher.compare).not.toHaveBeenCalled();
  });
});
