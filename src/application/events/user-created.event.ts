export class UserCreatedEvent {
  static readonly NAME = 'user.created';

  constructor(
    public readonly userId: string,
    public readonly hasPassword: boolean,
  ) {}
}
