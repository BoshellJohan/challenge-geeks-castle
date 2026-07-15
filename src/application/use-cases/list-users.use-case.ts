import { Inject, Injectable } from '@nestjs/common';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../domain/repositories/user.repository';
import { UserResult } from '../dtos/user-result';

@Injectable()
export class ListUsersUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
  ) {}

  async execute(): Promise<UserResult[]> {
    const users = await this.userRepository.findAll();
    return users.map((user) => ({
      id: user.id,
      username: user.username,
      email: user.email,
    }));
  }
}
