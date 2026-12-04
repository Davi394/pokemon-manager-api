import { CapturePokemonUseCase } from '@application/useCases/capturePokemon';
import { Capture, MAX_ACTIVE_TEAM_SIZE } from '@domain/entities/capture';
import { Trainer } from '@domain/entities/trainer';
import { ConflictError } from '@domain/errors/conflict.error';
import { NotFoundError } from '@domain/errors/notFound.error';
import { FakePokeApiGateway } from '../mocks/fakePokeApi.gateway';
import { InMemoryCaptureRepository } from '../mocks/inMemoryCapture.repository';
import { InMemoryTrainerRepository } from '../mocks/inMemoryTrainer.repository';

// Cria uma captura pronta para encher um time (sem passar pela PokéAPI)
function makeCapture(trainerId: string): Capture {
  return new Capture({
    trainerId,
    pokedexId: 1,
    name: 'bulbasaur',
    types: ['grass', 'poison'],
    sprite: null,
    stats: {
      hp: 45,
      attack: 49,
      defense: 49,
      specialAttack: 65,
      specialDefense: 65,
      speed: 45,
    },
  });
}

describe('CapturePokemonUseCase (unitário)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let captureRepository: InMemoryCaptureRepository;
  let sut: CapturePokemonUseCase;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    captureRepository = new InMemoryCaptureRepository();
    sut = new CapturePokemonUseCase(
      trainerRepository,
      captureRepository,
      new FakePokeApiGateway(),
    );

    await trainerRepository.create(
      new Trainer({
        id: 'trainer-ash',
        name: 'Ash Ketchum',
        email: 'ash@pallet.com',
        city: 'Pallet',
        passwordHash: 'hashed_Pikachu@123',
      }),
    );
  });

  it('deve capturar o Pokémon com os dados da PokéAPI e associá-lo ao treinador', async () => {
    // Act
    const capture = await sut.execute({
      trainerId: 'trainer-ash',
      pokemonName: 'pikachu',
    });

    // Assert
    expect(capture.trainerId).toBe('trainer-ash');
    expect(capture.pokedexId).toBe(25);
    expect(capture.types).toEqual(['electric']);
    expect(captureRepository.items).toHaveLength(1);
  });

  it('deve permitir a 6ª captura (o limite inclui o 6º Pokémon)', async () => {
    // Arrange: 5 Pokémons no time
    for (let i = 0; i < MAX_ACTIVE_TEAM_SIZE - 1; i++) {
      await captureRepository.create(makeCapture('trainer-ash'));
    }

    // Act
    await sut.execute({ trainerId: 'trainer-ash', pokemonName: 'pikachu' });

    // Assert
    expect(captureRepository.items).toHaveLength(MAX_ACTIVE_TEAM_SIZE);
  });

  it('deve recusar a 7ª captura com ConflictError (limite de 6 Pokémons no time)', async () => {
    // Arrange: time cheio
    for (let i = 0; i < MAX_ACTIVE_TEAM_SIZE; i++) {
      await captureRepository.create(makeCapture('trainer-ash'));
    }

    // Act + Assert
    await expect(
      sut.execute({ trainerId: 'trainer-ash', pokemonName: 'pikachu' }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(captureRepository.items).toHaveLength(MAX_ACTIVE_TEAM_SIZE);
  });

  it('deve contar o limite por treinador (o time de outro não interfere)', async () => {
    // Arrange: outro treinador com o time cheio
    for (let i = 0; i < MAX_ACTIVE_TEAM_SIZE; i++) {
      await captureRepository.create(makeCapture('trainer-misty'));
    }

    // Act
    const capture = await sut.execute({
      trainerId: 'trainer-ash',
      pokemonName: 'charmander',
    });

    // Assert
    expect(capture.trainerId).toBe('trainer-ash');
  });

  it('deve recusar treinador inexistente com NotFoundError', async () => {
    await expect(
      sut.execute({ trainerId: 'nao-existe', pokemonName: 'pikachu' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('deve recusar Pokémon que não existe na PokéAPI com NotFoundError', async () => {
    await expect(
      sut.execute({ trainerId: 'trainer-ash', pokemonName: 'agumon' }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(captureRepository.items).toHaveLength(0);
  });
});
