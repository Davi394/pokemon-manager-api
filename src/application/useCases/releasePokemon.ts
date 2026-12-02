import { ForbiddenError } from '@domain/errors/forbidden.error';
import { NotFoundError } from '@domain/errors/notFound.error';
import { ICaptureRepository } from '@domain/repositories/capture.repository';

interface ReleasePokemonDTO {
  trainerId: string; // quem está pedindo (vem do token)
  captureId: string;
}

export class ReleasePokemonUseCase {
  constructor(private captureRepository: ICaptureRepository) {}

  async execute({ trainerId, captureId }: ReleasePokemonDTO): Promise<void> {
    const capture = await this.captureRepository.findById(captureId);

    if (!capture) {
      throw new NotFoundError('Captura não encontrada.');
    }

    // Só o próprio dono solta, inclusive GYM_LEADER
    if (capture.trainerId !== trainerId) {
      throw new ForbiddenError(
        'Você só pode soltar Pokémons do seu próprio time.',
      );
    }

    await this.captureRepository.delete(captureId);
  }
}
