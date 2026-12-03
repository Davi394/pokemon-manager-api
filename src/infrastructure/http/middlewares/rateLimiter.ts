import { rateLimit } from 'express-rate-limit';
import { env } from '@infrastructure/config/env';

// Nos testes automatizados os limites atrapalhariam
const isTestEnv = env.NODE_ENV === 'test';

// Limite geral da API: 100 requisições por IP a cada 15 minutos (anti-DoS)
export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-6',
  legacyHeaders: false,
  skip: () => isTestEnv,
  message: {
    status: 'error',
    statusCode: 429,
    message: 'Muitas requisições deste IP. Tente novamente em 15 minutos.',
  },
});

// Limite estrito para login e cadastro: 5 tentativas a cada 5 minutos (anti-força bruta)
export const authRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-6',
  legacyHeaders: false,
  skip: () => isTestEnv,
  message: {
    status: 'error',
    statusCode: 429,
    message: 'Muitas tentativas de autenticação. Tente novamente em 5 minutos.',
  },
});
