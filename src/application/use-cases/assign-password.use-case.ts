import { Inject, Injectable } from '@nestjs/common';
import {
  USER_REPOSITORY,
  UserRepository,
} from '../../domain/repositories/user.repository';
import {
  PASSWORD_GENERATOR,
  PasswordGenerator,
} from '../../domain/services/password-generator';
import {
  PASSWORD_HASHER,
  PasswordHasher,
} from '../../domain/services/password-hasher';
import { UserCreatedEvent } from '../events/user-created.event';

@Injectable()
export class AssignPasswordUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_GENERATOR)
    private readonly passwordGenerator: PasswordGenerator,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(event: UserCreatedEvent): Promise<string | null> {
    if (event.hasPassword) {
      return null;
    }
    const plainPassword = this.passwordGenerator.generate();
    const hashedPassword = await this.passwordHasher.hash(plainPassword);
    await this.userRepository.updatePassword(event.userId, hashedPassword);
    return plainPassword;
  }
}
