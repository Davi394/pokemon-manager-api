import { compare, hash } from 'bcryptjs';
import { HashProvider } from '@domain/providers/hash.provider';

export class BcryptHashProvider implements HashProvider {
  // 8 rounds de custo, como na Aula 13
  async generateHash(payload: string): Promise<string> {
    return hash(payload, 8);
  }

  async compareHash(payload: string, hashed: string): Promise<boolean> {
    return compare(payload, hashed);
  }
}
