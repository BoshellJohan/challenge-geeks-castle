import { User } from '../../domain/entities/user.entity';
import { UserCreatedEvent } from '../events/user-created.event';
import { AssignPasswordUseCase } from './assign-password.use-case';

describe('AssignPasswordUseCase', () => {
  const repository = {
    create: jest.fn(),
    updatePassword: jest.fn(),
    findById: jest.fn(),
    findByEmail: jest.fn(),
    findAll: jest.fn(),
  };
  const generator = { generate: jest.fn() };
  const hasher = { hash: jest.fn(), compare: jest.fn() };
  let useCase: AssignPasswordUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new AssignPasswordUseCase(repository, generator, hasher);
  });

  it('generates, hashes and stores a password when the user has none', async () => {
    repository.findById.mockResolvedValue(
      new User('user-1', 'ivan', 'ivan@test.com', null),
    );
    generator.generate.mockReturnValue('Plain-Pass-123!');
    hasher.hash.mockResolvedValue('hashed-value');

    const result = await useCase.execute(new UserCreatedEvent('user-1', false));

    expect(generator.generate).toHaveBeenCalledTimes(1);
    expect(hasher.hash).toHaveBeenCalledWith('Plain-Pass-123!');
    expect(repository.updatePassword).toHaveBeenCalledWith(
      'user-1',
      'hashed-value',
    );
    expect(result).toBe('Plain-Pass-123!');
  });

  it('does nothing when the event says the user already has a password', async () => {
    const result = await useCase.execute(new UserCreatedEvent('user-1', true));

    expect(repository.findById).not.toHaveBeenCalled();
    expect(generator.generate).not.toHaveBeenCalled();
    expect(repository.updatePassword).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it('is idempotent: does not regenerate when the stored user already has a password', async () => {
    repository.findById.mockResolvedValue(
      new User('user-1', 'ivan', 'ivan@test.com', 'existing-hash'),
    );

    const result = await useCase.execute(new UserCreatedEvent('user-1', false));

    expect(generator.generate).not.toHaveBeenCalled();
    expect(repository.updatePassword).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });

  it('does nothing when the user no longer exists', async () => {
    repository.findById.mockResolvedValue(null);

    const result = await useCase.execute(new UserCreatedEvent('user-1', false));

    expect(generator.generate).not.toHaveBeenCalled();
    expect(repository.updatePassword).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });
});
