export interface PasswordGenerator {
  generate(): string;
}

export const PASSWORD_GENERATOR = Symbol('PasswordGenerator');
