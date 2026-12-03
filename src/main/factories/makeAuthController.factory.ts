import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { PrismaRefreshTokenRepository } from '@infrastructure/database/prisma/prismaRefreshToken.repository';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { AuthController } from '@infrastructure/http/controllers/auth.controller';
import { BcryptHashProvider } from '@infrastructure/providers/bcryptHash.provider';

const trainerRepository = new PrismaTrainerRepository();
const refreshTokenRepository = new PrismaRefreshTokenRepository();
const hashProvider = new BcryptHashProvider();

export function makeAuthController(): AuthController {
  const createTrainerUseCase = new CreateTrainerUseCase(
    trainerRepository,
    hashProvider,
  );
  const authenticateTrainerUseCase = new AuthenticateTrainerUseCase(
    trainerRepository,
    hashProvider,
    refreshTokenRepository,
  );

  return new AuthController(createTrainerUseCase, authenticateTrainerUseCase);
}
