import { randomUUID } from 'crypto';
import { sign, SignOptions } from 'jsonwebtoken';
import { Trainer } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized.error';
import { HashProvider } from '@domain/providers/hash.provider';
import { IRefreshTokenRepository } from '@domain/repositories/refreshToken.repository';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';
import { env } from '@infrastructure/config/env';

// Validade do refresh token
const REFRESH_TOKEN_EXPIRES_IN_DAYS = 7;

interface AuthenticateTrainerDTO {
  email: string;
  password: string;
}

interface AuthenticateTrainerResult {
  trainer: Trainer;
  token: string;
  refreshToken: string;
}

export class AuthenticateTrainerUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: HashProvider,
    private refreshTokenRepository: IRefreshTokenRepository,
  ) {}

  async execute({
    email,
    password,
  }: AuthenticateTrainerDTO): Promise<AuthenticateTrainerResult> {
    // 1. Mesma mensagem para e-mail inexistente e senha errada:
    //    assim a API não revela quais e-mails estão cadastrados
    const trainer = await this.trainerRepository.findByEmail(email);

    if (!trainer) {
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    const passwordMatched = await this.hashProvider.compareHash(
      password,
      trainer.passwordHash,
    );

    if (!passwordMatched) {
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    // 2. Access token (JWT) curto: o papel vai no payload e o id no "sub"
    const token = sign({ role: trainer.role }, env.JWT_SECRET, {
      subject: trainer.id,
      expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    });

    // 3. Refresh token opaco (UUID aleatório), guardado no banco por 7 dias
    const refreshToken = randomUUID();
    const expiresIn = new Date();
    expiresIn.setDate(expiresIn.getDate() + REFRESH_TOKEN_EXPIRES_IN_DAYS);

    await this.refreshTokenRepository.create(
      trainer.id,
      refreshToken,
      expiresIn,
    );

    return { trainer, token, refreshToken };
  }
}
