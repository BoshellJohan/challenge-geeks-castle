import { Inject, Injectable } from '@nestjs/common';
import { EmailAlreadyInUseError } from '../../domain/errors/email-already-in-use.error';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../domain/repositories/user.repository';
import { EVENT_BUS, type EventBus } from '../../domain/services/event-bus';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../../domain/services/password-hasher';
import { CreateUserCommand } from '../dtos/create-user.command';
import { UserResult } from '../dtos/user-result';
import { UserCreatedEvent } from '../events/user-created.event';

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(EVENT_BUS) private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateUserCommand): Promise<UserResult> {
    const existingUser = await this.userRepository.findByEmail(command.email);
    if (existingUser) {
      throw new EmailAlreadyInUseError(command.email);
    }

    const hasPassword = Boolean(command.password);
    const password = command.password
      ? await this.passwordHasher.hash(command.password)
      : null;

    const user = await this.userRepository.create({
      username: command.username,
      email: command.email,
      password,
    });

    const listenerResults = await this.eventBus.emitAsync(
      UserCreatedEvent.NAME,
      new UserCreatedEvent(user.id, hasPassword),
    );
    const generatedPassword = listenerResults.find(
      (result): result is string => typeof result === 'string',
    );

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      ...(generatedPassword ? { generatedPassword } : {}),
    };
  }
}
