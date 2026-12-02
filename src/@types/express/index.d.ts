import type { TrainerRole } from '@domain/entities/trainer';

// Ensina ao TypeScript que, depois do ensureAuthenticated,
// a requisição carrega o treinador autenticado
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: TrainerRole;
      };
    }
  }
}
