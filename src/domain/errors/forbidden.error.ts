import { AppError } from './app.error';

// 403: sabemos quem é, mas ele não tem permissão para esta ação
export class ForbiddenError extends AppError {
  constructor(message: string) {
    super(message, 403);
  }
}
