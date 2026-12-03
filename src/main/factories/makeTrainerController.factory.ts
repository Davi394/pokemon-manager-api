import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { CapturePokemonUseCase } from '@application/useCases/capturePokemon';
import { GetTrainerTeamUseCase } from '@application/useCases/getTrainerTeam';
import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRole';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { PrismaCaptureRepository } from '@infrastructure/database/prisma/prismaCapture.repository';
import { TrainerController } from '@infrastructure/http/controllers/trainer.controller';
import { BcryptHashProvider } from '@infrastructure/providers/bcryptHash.provider';
import { FetchPokeApiGateway } from '@infrastructure/providers/fetchPokeApi.gateway';
import { ReleasePokemonUseCase } from '@application/useCases/releasePokemon';

const trainerRepository = new PrismaTrainerRepository();
const captureRepository = new PrismaCaptureRepository();
const pokeApiGateway = new FetchPokeApiGateway();
const hashProvider = new BcryptHashProvider();

export function makeTrainerController(): TrainerController {
  const createTrainerUseCase = new CreateTrainerUseCase(
    trainerRepository,
    hashProvider,
  );
  const capturePokemonUseCase = new CapturePokemonUseCase(
    trainerRepository,
    captureRepository,
    pokeApiGateway,
  );
  const getTrainerTeamUseCase = new GetTrainerTeamUseCase(
    trainerRepository,
    captureRepository,
  );

  const releasePokemonUseCase = new ReleasePokemonUseCase(captureRepository);
  const updateTrainerRoleUseCase = new UpdateTrainerRoleUseCase(
    trainerRepository,
  );

  return new TrainerController(
    createTrainerUseCase,
    capturePokemonUseCase,
    getTrainerTeamUseCase,
    releasePokemonUseCase,
    updateTrainerRoleUseCase,
  );
}
