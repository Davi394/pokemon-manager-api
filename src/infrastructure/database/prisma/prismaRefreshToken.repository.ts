import {
  IRefreshTokenRepository,
  RefreshTokenData,
} from '@domain/repositories/refreshToken.repository';
import { prisma } from './client';

export class PrismaRefreshTokenRepository implements IRefreshTokenRepository {
  async create(
    trainerId: string,
    token: string,
    expiresIn: Date,
  ): Promise<RefreshTokenData> {
    // Uma sessão por treinador: apaga os refresh tokens anteriores
    await this.deleteByTrainerId(trainerId);

    return prisma.refreshToken.create({
      data: { trainerId, token, expiresIn },
    });
  }

  async findByToken(token: string): Promise<RefreshTokenData | null> {
    return prisma.refreshToken.findUnique({ where: { token } });
  }

  async deleteByTrainerId(trainerId: string): Promise<void> {
    await prisma.refreshToken.deleteMany({ where: { trainerId } });
  }
}
