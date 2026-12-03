import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { ConflictError } from '@domain/errors/conflict.error';
import { FakeHashProvider } from '../mocks/fakeHash.provider';
import { InMemoryTrainerRepository } from '../mocks/inMemoryTrainer.repository';

describe('CreateTrainerUseCase (unitário)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let sut: CreateTrainerUseCase;

  const input = {
    name: 'Ash Ketchum',
    email: 'ash@pallet.com',
    city: 'Pallet',
    password: 'Pikachu@123',
  };

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    sut = new CreateTrainerUseCase(trainerRepository, new FakeHashProvider());
  });

  it('deve cadastrar o treinador com a senha em hash e o papel TRAINER', async () => {
    // Act
    const trainer = await sut.execute(input);

    // Assert
    expect(trainer.id).toBeDefined();
    expect(trainer.passwordHash).toBe('hashed_Pikachu@123');
    expect(trainer.passwordHash).not.toBe(input.password);
    expect(trainer.role).toBe('TRAINER');
    expect(trainerRepository.items).toHaveLength(1);
  });

  it('deve recusar e-mail já cadastrado com ConflictError', async () => {
    // Arrange
    await sut.execute(input);

    // Act + Assert
    await expect(
      sut.execute({ ...input, name: 'Outro Ash' }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(trainerRepository.items).toHaveLength(1);
  });
});
