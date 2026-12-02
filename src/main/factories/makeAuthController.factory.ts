import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { AuthController } from '@infrastructure/http/controllers/auth.controller';
import { BcryptHashProvider } from '@infrastructure/providers/bcryptHash.provider';

const trainerRepository = new PrismaTrainerRepository();
const hashProvider = new BcryptHashProvider();

export function makeAuthController(): AuthController {
  const createTrainerUseCase = new CreateTrainerUseCase(
    trainerRepository,
    hashProvider,
  );

  return new AuthController(createTrainerUseCase);
}
