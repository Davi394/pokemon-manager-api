import { Capture } from '@domain/entities/capture';
import { ICaptureRepository } from '@domain/repositories/capture.repository';

export class InMemoryCaptureRepository implements ICaptureRepository {
  public items: Capture[] = [];

  async create(capture: Capture): Promise<void> {
    this.items.push(capture);
  }

  async countByTrainerId(trainerId: string): Promise<number> {
    return this.items.filter((item) => item.trainerId === trainerId).length;
  }

  async findByTrainerId(trainerId: string): Promise<Capture[]> {
    return this.items.filter((item) => item.trainerId === trainerId);
  }

  async findById(id: string): Promise<Capture | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }

  async delete(id: string): Promise<void> {
    this.items = this.items.filter((item) => item.id !== id);
  }
}
