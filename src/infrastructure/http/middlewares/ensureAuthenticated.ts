import { Request, Response, NextFunction } from 'express';
import { verify } from 'jsonwebtoken';
import { TrainerRole } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized.error';
import { env } from '@infrastructure/config/env';

interface TokenPayload {
  sub: string;
  role: TrainerRole;
  iat: number;
  exp: number;
}

export const ensureAuthenticated = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new UnauthorizedError('Token JWT não fornecido.');
  }

  // Formato: "Authorization: Bearer <token>"
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw new UnauthorizedError(
      'Formato do token inválido. Use: Bearer <token>.',
    );
  }

  try {
    // Confere a assinatura (com o segredo do .env) e a validade (exp)
    const decoded = verify(token, env.JWT_SECRET) as TokenPayload;

    // Anexa o treinador autenticado à requisição
    req.user = {
      id: decoded.sub,
      role: decoded.role,
    };
  } catch {
    throw new UnauthorizedError('Token JWT inválido ou expirado.');
  }

  return next();
};
