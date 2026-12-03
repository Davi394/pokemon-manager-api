import { Request, Response } from 'express';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { CapturePokemonUseCase } from '@application/useCases/capturePokemon';
import { GetTrainerTeamUseCase } from '@application/useCases/getTrainerTeam';
import { ReleasePokemonUseCase } from '@application/useCases/releasePokemon';
import { UpdateTrainerRoleUseCase } from '@application/useCases/updateTrainerRole';
import { Capture } from '@domain/entities/capture';
import { ForbiddenError } from '@domain/errors/forbidden.error';
import { UnauthorizedError } from '@domain/errors/unauthorized.error';
import { toTrainerResponse } from '@infrastructure/http/dtos/trainer.dto';

export class TrainerController {
  constructor(
    private createTrainerUseCase: CreateTrainerUseCase,
    private capturePokemonUseCase: CapturePokemonUseCase,
    private getTrainerTeamUseCase: GetTrainerTeamUseCase,
    private releasePokemonUseCase: ReleasePokemonUseCase,
    private updateTrainerRoleUseCase: UpdateTrainerRoleUseCase,
  ) {}

  async create(req: Request, res: Response): Promise<Response> {
    const { name, email, city, password } = req.body;

    // Mesmo caso de uso do POST /auth/register
    const trainer = await this.createTrainerUseCase.execute({
      name,
      email,
      city,
      password,
    });

    return res.status(201).json({
      message: 'Treinador cadastrado com sucesso!',
      data: toTrainerResponse(trainer),
    });
  }

  // Rota da Entrega 2, agora protegida
  async capture(req: Request, res: Response): Promise<Response> {
    const trainerId = req.params.trainerId as string;
    const { pokemonName } = req.body;

    // Só o próprio treinador pode capturar para o seu time
    if (trainerId !== this.getAuthenticatedTrainerId(req)) {
      throw new ForbiddenError(
        'Você só pode capturar Pokémons para o seu próprio time.',
      );
    }

    const capture = await this.capturePokemonUseCase.execute({
      trainerId,
      pokemonName,
    });

    return res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: this.formatCapture(capture),
    });
  }

  // POST /me/team/catch: o treinador vem do token, não da URL
  async catchPokemon(req: Request, res: Response): Promise<Response> {
    const trainerId = this.getAuthenticatedTrainerId(req);
    const { pokemonName } = req.body;

    const capture = await this.capturePokemonUseCase.execute({
      trainerId,
      pokemonName,
    });

    return res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: this.formatCapture(capture),
    });
  }

  // DELETE /me/team/:captureId: só o dono solta
  async release(req: Request, res: Response): Promise<Response> {
    const trainerId = this.getAuthenticatedTrainerId(req);
    const captureId = req.params.captureId as string;

    await this.releasePokemonUseCase.execute({ trainerId, captureId });

    return res.status(204).send();
  }

  // PATCH /trainers/:id/role: o RBAC (só GYM_LEADER) é feito pelo ensureRole na rota
  async updateRole(req: Request, res: Response): Promise<Response> {
    const trainerId = req.params.id as string;
    const { role } = req.body;

    const trainer = await this.updateTrainerRoleUseCase.execute({
      trainerId,
      role,
    });

    return res.status(200).json({
      message: 'Papel do treinador atualizado com sucesso!',
      data: toTrainerResponse(trainer),
    });
  }

  async team(req: Request, res: Response): Promise<Response> {
    const trainerId = req.params.trainerId as string;

    const { trainer, team } =
      await this.getTrainerTeamUseCase.execute(trainerId);

    return res.status(200).json({
      data: {
        trainer: {
          id: trainer.id,
          name: trainer.name,
        },
        total: team.length,
        team: team.map((capture) => this.formatCapture(capture)),
      },
    });
  }

  // Quem preenche req.user é o ensureAuthenticated, que roda antes nas rotas protegidas
  private getAuthenticatedTrainerId(req: Request): string {
    if (!req.user) {
      throw new UnauthorizedError('Treinador não autenticado.');
    }

    return req.user.id;
  }

  // Formato de saída de uma captura (reutilizado na listagem do time)
  private formatCapture(capture: Capture) {
    return {
      id: capture.id,
      trainerId: capture.trainerId,
      pokedexId: capture.pokedexId,
      name: capture.name,
      types: capture.types,
      sprite: capture.sprite,
      stats: capture.stats,
      capturedAt: capture.capturedAt,
    };
  }
}
