import { AppError } from './app.error';

// 401: a requisição não provou quem é (sem token, token inválido, login errado)
export class UnauthorizedError extends AppError {
  constructor(message: string) {
    super(message, 401);
  }
}
