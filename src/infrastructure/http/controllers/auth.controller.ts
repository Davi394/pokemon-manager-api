import { Request, Response } from 'express';
import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { toTrainerResponse } from '@infrastructure/http/dtos/trainer.dto';

export class AuthController {
  constructor(
    private createTrainerUseCase: CreateTrainerUseCase,
    private authenticateTrainerUseCase: AuthenticateTrainerUseCase,
  ) {}

  async register(req: Request, res: Response): Promise<Response> {
    const { name, email, city, password } = req.body;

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

  async login(req: Request, res: Response): Promise<Response> {
    const { email, password } = req.body;

    const { trainer, token, refreshToken } =
      await this.authenticateTrainerUseCase.execute({ email, password });

    // O treinador passa pelo mesmo DTO do register: o hash não sai daqui
    return res.status(200).json({
      message: 'Login realizado com sucesso!',
      data: {
        trainer: toTrainerResponse(trainer),
        token,
        refreshToken,
      },
    });
  }
}
