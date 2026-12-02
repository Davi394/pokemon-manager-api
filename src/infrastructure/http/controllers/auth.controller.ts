import { Request, Response } from 'express';
import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { toTrainerResponse } from '@infrastructure/http/dtos/trainer.dto';

export class AuthController {
  constructor(private createTrainerUseCase: CreateTrainerUseCase) {}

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
}
