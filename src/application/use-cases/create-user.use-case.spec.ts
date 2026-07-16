import { User } from '../../domain/entities/user.entity';
import { EmailAlreadyInUseError } from '../../domain/errors/email-already-in-use.error';
import { UserCreatedEvent } from '../events/user-created.event';
import { CreateUserUseCase } from './create-user.use-case';

describe('CreateUserUseCase', () => {
  const repository = {
    create: jest.fn(),
    updatePassword: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
  };
  const hasher = { hash: jest.fn(), compare: jest.fn() };
  const eventBus = { emitAsync: jest.fn() };
  let useCase: CreateUserUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    repository.findByEmail.mockResolvedValue(null);
    useCase = new CreateUserUseCase(repository, hasher, eventBus);
  });

  it('hashes the provided password, persists the user and emits the event', async () => {
    hasher.hash.mockResolvedValue('hashed-value');
    repository.create.mockResolvedValue(
      new User('user-1', 'johan', 'johan@test.com', 'hashed-value'),
    );
    eventBus.emitAsync.mockResolvedValue([null]);

    const result = await useCase.execute({
      username: 'johan',
      email: 'johan@test.com',
      password: 'MySecret123!',
    });

    expect(hasher.hash).toHaveBeenCalledWith('MySecret123!');
    expect(repository.create).toHaveBeenCalledWith({
      username: 'johan',
      email: 'johan@test.com',
      password: 'hashed-value',
    });
    expect(eventBus.emitAsync).toHaveBeenCalledWith(
      UserCreatedEvent.NAME,
      new UserCreatedEvent('user-1', true),
    );
    expect(result).toEqual({
      id: 'user-1',
      username: 'johan',
      email: 'johan@test.com',
    });
  });

  it('persists without password and returns the generated one from the event', async () => {
    repository.create.mockResolvedValue(
      new User('user-2', 'ivan', 'ivan@test.com', null),
    );
    eventBus.emitAsync.mockResolvedValue(['Generated-Pass-1!']);

    const result = await useCase.execute({
      username: 'ivan',
      email: 'ivan@test.com',
    });

    expect(hasher.hash).not.toHaveBeenCalled();
    expect(repository.create).toHaveBeenCalledWith({
      username: 'ivan',
      email: 'ivan@test.com',
      password: null,
    });
    expect(eventBus.emitAsync).toHaveBeenCalledWith(
      UserCreatedEvent.NAME,
      new UserCreatedEvent('user-2', false),
    );
    expect(result).toEqual({
      id: 'user-2',
      username: 'ivan',
      email: 'ivan@test.com',
      generatedPassword: 'Generated-Pass-1!',
    });
  });

  it('throws EmailAlreadyInUseError when the email is already registered', async () => {
    repository.findByEmail.mockResolvedValue(
      new User('user-1', 'johan', 'johan@test.com', 'hash'),
    );

    await expect(
      useCase.execute({ username: 'otro', email: 'johan@test.com' }),
    ).rejects.toThrow(EmailAlreadyInUseError);

    expect(repository.findByEmail).toHaveBeenCalledWith('johan@test.com');
    expect(repository.create).not.toHaveBeenCalled();
    expect(eventBus.emitAsync).not.toHaveBeenCalled();
  });
});
