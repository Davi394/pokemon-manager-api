export interface RefreshTokenData {
  id: string;
  token: string;
  trainerId: string;
  expiresIn: Date;
}

export interface IRefreshTokenRepository {
  create(
    trainerId: string,
    token: string,
    expiresIn: Date,
  ): Promise<RefreshTokenData>;
  findByToken(token: string): Promise<RefreshTokenData | null>;
  deleteByTrainerId(trainerId: string): Promise<void>;
}
