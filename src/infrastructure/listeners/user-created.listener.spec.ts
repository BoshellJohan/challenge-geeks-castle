import { UserCreatedEvent } from '../../application/events/user-created.event';
import { AssignPasswordUseCase } from '../../application/use-cases/assign-password.use-case';
import { UserCreatedListener } from './user-created.listener';

describe('UserCreatedListener', () => {
  it('delegates the event to AssignPasswordUseCase and returns its result', async () => {
    const useCase = {
      execute: jest.fn().mockResolvedValue('Generated-Pass-1!'),
    } as unknown as AssignPasswordUseCase;
    const listener = new UserCreatedListener(useCase);
    const event = new UserCreatedEvent('user-1', false);

    const result = await listener.handle(event);

    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(useCase.execute).toHaveBeenCalledWith(event);
    expect(result).toBe('Generated-Pass-1!');
  });
});
