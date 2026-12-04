import { ReleasePokemonUseCase } from '@application/useCases/releasePokemon';
import { Capture } from '@domain/entities/capture';
import { ForbiddenError } from '@domain/errors/forbidden.error';
import { NotFoundError } from '@domain/errors/notFound.error';
import { InMemoryCaptureRepository } from '../mocks/inMemoryCapture.repository';

describe('ReleasePokemonUseCase (unitário)', () => {
  let captureRepository: InMemoryCaptureRepository;
  let sut: ReleasePokemonUseCase;

  beforeEach(async () => {
    captureRepository = new InMemoryCaptureRepository();
    sut = new ReleasePokemonUseCase(captureRepository);

    await captureRepository.create(
      new Capture({
        id: 'capture-pikachu',
        trainerId: 'trainer-ash',
        pokedexId: 25,
        name: 'pikachu',
        types: ['electric'],
        sprite: null,
        stats: {
          hp: 35,
          attack: 55,
          defense: 40,
          specialAttack: 50,
          specialDefense: 50,
          speed: 90,
        },
      }),
    );
  });

  it('deve soltar o Pokémon quando quem pede é o dono', async () => {
    await sut.execute({
      trainerId: 'trainer-ash',
      captureId: 'capture-pikachu',
    });

    expect(captureRepository.items).toHaveLength(0);
  });

  it('deve recusar com ForbiddenError quando outro treinador tenta soltar', async () => {
    await expect(
      sut.execute({ trainerId: 'trainer-misty', captureId: 'capture-pikachu' }),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect(captureRepository.items).toHaveLength(1);
  });

  it('deve recusar captura inexistente com NotFoundError', async () => {
    await expect(
      sut.execute({ trainerId: 'trainer-ash', captureId: 'nao-existe' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
