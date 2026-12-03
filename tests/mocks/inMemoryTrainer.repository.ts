import { Trainer, TrainerRole } from '@domain/entities/trainer';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';

// Fake: mesmo contrato do repositório real, guardando os dados num array
export class InMemoryTrainerRepository implements ITrainerRepository {
  public items: Trainer[] = [];

  async create(trainer: Trainer): Promise<void> {
    this.items.push(trainer);
  }

  async findById(id: string): Promise<Trainer | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }

  async findByEmail(email: string): Promise<Trainer | null> {
    return this.items.find((item) => item.email === email) ?? null;
  }

  async updateRole(id: string, role: TrainerRole): Promise<Trainer> {
    const index = this.items.findIndex((item) => item.id === id);

    if (index === -1) {
      throw new Error('Treinador não encontrado no repositório em memória.');
    }

    const current = this.items[index];
    const updated = new Trainer({
      id: current.id,
      name: current.name,
      email: current.email,
      city: current.city,
      passwordHash: current.passwordHash,
      role,
    });

    this.items[index] = updated;

    return updated;
  }
}
