import { BcryptPasswordHasher } from './bcrypt-password-hasher';

describe('BcryptPasswordHasher', () => {
  let hasher: BcryptPasswordHasher;

  beforeEach(() => {
    hasher = new BcryptPasswordHasher();
  });

  it('produces a hash different from the plain password', async () => {
    const hash = await hasher.hash('MySecret123!');
    expect(hash).not.toBe('MySecret123!');
    expect(hash).toMatch(/^\$2[aby]\$/);
  });

  it('verifies a plain password against its hash', async () => {
    const hash = await hasher.hash('MySecret123!');
    await expect(hasher.compare('MySecret123!', hash)).resolves.toBe(true);
    await expect(hasher.compare('WrongPassword', hash)).resolves.toBe(false);
  });
});
