import { Request } from 'express';
import { CorsOptions, CorsOptionsDelegate } from 'cors';
import { ForbiddenError } from '@domain/errors/forbidden.error';
import { env } from '@infrastructure/config/env';

const baseCorsOptions: CorsOptions = {
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

// CORS restrito: só origens conhecidas passam
export const corsOptions: CorsOptionsDelegate<Request> = (req, callback) => {
  const origin = req.header('Origin');

  // Origem da própria API: é dela que o Swagger UI faz as chamadas
  const apiOrigin = `${req.protocol}://${req.get('host')}`;

  // Sem Origin = chamada fora do navegador (curl, testes, outros servidores)
  if (!origin || origin === apiOrigin || origin === env.FRONTEND_URL) {
    return callback(null, { ...baseCorsOptions, origin: true });
  }

  return callback(
    new ForbiddenError('Origem não permitida pela política de CORS.'),
  );
};
