import { randomInt } from 'crypto';
import { Injectable } from '@nestjs/common';
import { PasswordGenerator } from '../../domain/services/password-generator';

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+';
const ALL = UPPERCASE + LOWERCASE + DIGITS + SYMBOLS;
const PASSWORD_LENGTH = 16;

@Injectable()
export class CryptoPasswordGenerator implements PasswordGenerator {
  generate(): string {
    const chars = [
      UPPERCASE[randomInt(UPPERCASE.length)],
      LOWERCASE[randomInt(LOWERCASE.length)],
      DIGITS[randomInt(DIGITS.length)],
      SYMBOLS[randomInt(SYMBOLS.length)],
    ];
    while (chars.length < PASSWORD_LENGTH) {
      chars.push(ALL[randomInt(ALL.length)]);
    }
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }
}
