export class User {
  constructor(
    public readonly id: string,
    public readonly username: string,
    public readonly email: string,
    /** Hash bcrypt del password, o null si aún no se asigna. */
    public readonly password: string | null,
  ) {}
}
