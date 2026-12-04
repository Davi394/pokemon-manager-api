import { env } from '@infrastructure/config/env';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { helmetOptions } from '@infrastructure/http/config/helmetOptions';
import { corsOptions } from '@infrastructure/http/config/corsOptions';
import {
  apiRateLimiter,
  authRateLimiter,
} from '@infrastructure/http/middlewares/rateLimiter';
import { setupSwagger } from '@main/config/swagger';
import { authRoutes } from '@infrastructure/http/routes/auth.routes';
import { meRoutes } from '@infrastructure/http/routes/me.routes';
import { pokemonRoutes } from '@infrastructure/http/routes/pokemon.routes';
import { pokedexRoutes } from '@infrastructure/http/routes/pokedex.routes';
import { trainerRoutes } from '@infrastructure/http/routes/trainer.routes';
import { errorHandler } from '@infrastructure/http/middlewares/errorHandler';

const app = express();

// No Render existe um proxy na frente da API: confiar nele para ler o IP real
// (rate limit) e o https. Localmente não há proxy.
if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// 1. Helmet no topo: até respostas de erro saem com os cabeçalhos de segurança
app.use(helmet(helmetOptions));

// 2. CORS restrito
app.use(cors(corsOptions));

// 3. Limite geral ANTES de ler o corpo (barra excesso sem gastar memória)
app.use('/api', apiRateLimiter);

// 4. Leitura do corpo com limite de tamanho (evita payloads gigantes)
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 5. Documentação Swagger
setupSwagger(app);

// Quem abrir a URL principal da API cai direto na documentação
app.get('/', (_req, res) => res.redirect('/api/docs'));

// 6. Limite estrito nas rotas de autenticação (força bruta)
app.use('/api/v1/auth/login', authRateLimiter);
app.use('/api/v1/auth/register', authRateLimiter);

// 7. Rotas dos módulos (cada arquivo declara o caminho do seu recurso)
app.use('/api/v1', authRoutes);
app.use('/api/v1', meRoutes);
app.use('/api/v1', pokemonRoutes);
app.use('/api/v1', pokedexRoutes);
app.use('/api/v1', trainerRoutes);

// 8. Middleware global de erros (OBRIGATORIAMENTE NO FINAL)
app.use(errorHandler);

export { app };
