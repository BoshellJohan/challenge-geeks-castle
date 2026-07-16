import { Inject, Injectable } from '@nestjs/common';
import { InvalidCredentialsError } from '../../domain/errors/invalid-credentials.error';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../domain/repositories/user.repository';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../../domain/services/password-hasher';
import { LoginCommand } from '../dtos/login.command';
import { UserResult } from '../dtos/user-result';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(command: LoginCommand): Promise<UserResult> {
    const user = await this.userRepository.findByEmail(command.email);
    if (!user || !user.password) {
      throw new InvalidCredentialsError();
    }
    const passwordMatches = await this.passwordHasher.compare(
      command.password,
      user.password,
    );
    if (!passwordMatches) {
      throw new InvalidCredentialsError();
    }
    return { id: user.id, username: user.username, email: user.email };
  }
}
