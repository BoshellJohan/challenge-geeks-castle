import { CryptoPasswordGenerator } from './crypto-password-generator';

describe('CryptoPasswordGenerator', () => {
  let generator: CryptoPasswordGenerator;

  beforeEach(() => {
    generator = new CryptoPasswordGenerator();
  });

  it('generates a password of 16 characters', () => {
    expect(generator.generate()).toHaveLength(16);
  });

  it('includes uppercase, lowercase, digit and symbol', () => {
    const password = generator.generate();
    expect(password).toMatch(/[A-Z]/);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[0-9]/);
    expect(password).toMatch(/[!@#$%^&*()\-_=+]/);
  });

  it('generates a different password on each call', () => {
    const passwords = new Set(
      Array.from({ length: 20 }, () => generator.generate()),
    );
    expect(passwords.size).toBe(20);
  });
});
