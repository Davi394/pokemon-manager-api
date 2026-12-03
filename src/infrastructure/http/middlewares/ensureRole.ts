import { Request, Response, NextFunction } from 'express';
import { TrainerRole } from '@domain/entities/trainer';
import { ForbiddenError } from '@domain/errors/forbidden.error';
import { UnauthorizedError } from '@domain/errors/unauthorized.error';

// RBAC: libera a rota só para os papéis informados.
// Deve vir DEPOIS do ensureAuthenticated, que preenche req.user.
export const ensureRole = (roles: TrainerRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Treinador não autenticado.');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(
        `Acesso negado: esta ação exige o papel ${roles.join(' ou ')}.`,
      );
    }

    return next();
  };
};
