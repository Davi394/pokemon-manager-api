import { HashProvider } from '@domain/providers/hash.provider';

// Fake: "hash" previsível e instantâneo (o bcrypt é lento de propósito)
export class FakeHashProvider implements HashProvider {
  async generateHash(payload: string): Promise<string> {
    return `hashed_${payload}`;
  }

  async compareHash(payload: string, hashed: string): Promise<boolean> {
    return `hashed_${payload}` === hashed;
  }
}
