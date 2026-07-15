import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserCreatedEvent } from '../../application/events/user-created.event';
import { AssignPasswordUseCase } from '../../application/use-cases/assign-password.use-case';

@Injectable()
export class UserCreatedListener {
  constructor(private readonly assignPassword: AssignPasswordUseCase) {}

  @OnEvent(UserCreatedEvent.NAME, { promisify: true })
  handle(event: UserCreatedEvent): Promise<string | null> {
    return this.assignPassword.execute(event);
  }
}
