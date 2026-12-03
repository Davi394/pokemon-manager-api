import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRole';
import { Trainer } from '@domain/entities/trainer';
import { NotFoundError } from '@domain/errors/notFound.error';
import { InMemoryTrainerRepository } from '../mocks/inMemoryTrainer.repository';

describe('UpdateTrainerRoleUseCase (unitário)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let sut: UpdateTrainerRoleUseCase;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    sut = new UpdateTrainerRoleUseCase(trainerRepository);

    await trainerRepository.create(
      new Trainer({
        id: 'trainer-misty',
        name: 'Misty',
        email: 'misty@cerulean.com',
        city: 'Cerulean',
        passwordHash: 'hashed_Starmie#2026',
      }),
    );
  });

  it('deve promover o treinador para GYM_LEADER', async () => {
    const updated = await sut.execute({
      trainerId: 'trainer-misty',
      role: 'GYM_LEADER',
    });

    expect(updated.role).toBe('GYM_LEADER');
    expect((await trainerRepository.findById('trainer-misty'))?.role).toBe(
      'GYM_LEADER',
    );
  });

  it('deve recusar treinador inexistente com NotFoundError', async () => {
    await expect(
      sut.execute({ trainerId: 'nao-existe', role: 'GYM_LEADER' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
