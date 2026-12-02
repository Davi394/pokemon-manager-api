import { Trainer } from '@domain/entities/trainer';
import { ConflictError } from '@domain/errors/conflict.error';
import { HashProvider } from '@domain/providers/hash.provider';
import { ITrainerRepository } from '@domain/repositories/trainer.repository';

interface CreateTrainerDTO {
  name: string;
  email: string;
  city: string;
  password: string;
}

export class CreateTrainerUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: HashProvider,
  ) {}

  async execute(data: CreateTrainerDTO): Promise<Trainer> {
    const trainerAlreadyExists = await this.trainerRepository.findByEmail(
      data.email,
    );

    if (trainerAlreadyExists) {
      throw new ConflictError(
        'Já existe um treinador cadastrado com este e-mail.',
      );
    }

    // Segurança: só o hash da senha é guardado, nunca a senha (bcrypt)
    const passwordHash = await this.hashProvider.generateHash(data.password);

    // Todo cadastro nasce com o papel de menor privilégio
    const trainer = new Trainer({
      name: data.name,
      email: data.email,
      city: data.city,
      passwordHash,
      role: 'TRAINER',
    });

    await this.trainerRepository.create(trainer);

    return trainer;
  }
}
