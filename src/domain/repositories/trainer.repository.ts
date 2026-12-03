import { Trainer, TrainerRole } from '@domain/entities/trainer';

export interface ITrainerRepository {
  create(trainer: Trainer): Promise<void>;
  findById(id: string): Promise<Trainer | null>;
  findByEmail(email: string): Promise<Trainer | null>;
  updateRole(id: string, role: TrainerRole): Promise<Trainer>;
}
