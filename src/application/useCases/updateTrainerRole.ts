import { Trainer, TrainerRole } from '@domain/entities/trainer';
import { NotFoundError } from '@domain/errors/notFound.error';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';

interface UpdateTrainerRoleDTO {
  trainerId: string;
  role: TrainerRole;
}

export class UpdateTrainerRoleUseCase {
  constructor(private trainerRepository: ITrainerRepository) {}

  async execute({ trainerId, role }: UpdateTrainerRoleDTO): Promise<Trainer> {
    const trainer = await this.trainerRepository.findById(trainerId);

    if (!trainer) {
      throw new NotFoundError('Treinador não encontrado.');
    }

    return this.trainerRepository.updateRole(trainerId, role);
  }
}
