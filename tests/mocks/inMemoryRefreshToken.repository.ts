import { randomUUID } from 'crypto';
import {
  IRefreshTokenRepository,
  RefreshTokenData,
} from '@domain/repositories/refreshToken.repository';

export class InMemoryRefreshTokenRepository implements IRefreshTokenRepository {
  public items: RefreshTokenData[] = [];

  async create(
    trainerId: string,
    token: string,
    expiresIn: Date,
  ): Promise<RefreshTokenData> {
    // Mesmo comportamento do repositório Prisma: uma sessão por treinador
    await this.deleteByTrainerId(trainerId);

    const refreshToken: RefreshTokenData = {
      id: randomUUID(),
      token,
      trainerId,
      expiresIn,
    };

    this.items.push(refreshToken);

    return refreshToken;
  }

  async findByToken(token: string): Promise<RefreshTokenData | null> {
    return this.items.find((item) => item.token === token) ?? null;
  }

  async deleteByTrainerId(trainerId: string): Promise<void> {
    this.items = this.items.filter((item) => item.trainerId !== trainerId);
  }
}
