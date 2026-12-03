import 'dotenv/config';
import { z } from 'zod';

// Contrato das variáveis de ambiente: tipos, obrigatórias e padrões
const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z
    .string({ required_error: 'DATABASE_URL é obrigatória' })
    .url('DATABASE_URL deve ser uma URL de conexão válida'),
  JWT_SECRET: z
    .string({ required_error: 'JWT_SECRET é obrigatória' })
    .min(32, 'JWT_SECRET deve ter no mínimo 32 caracteres'),
  JWT_EXPIRES_IN: z
    .string()
    .regex(
      /^\d+[smhd]$/,
      'JWT_EXPIRES_IN deve ser um número seguido de s, m, h ou d (ex.: 15m)',
    )
    .default('15m'),
  FRONTEND_URL: z
    .string()
    .url('FRONTEND_URL deve ser uma URL válida')
    .default('http://localhost:3000'),
});

// Lê o process.env (já preenchido pelo dotenv) e valida contra o contrato
const parsedEnv = envSchema.safeParse(process.env);

// Fail-fast: se algo estiver errado, o servidor nem chega a subir
if (!parsedEnv.success) {
  console.error('❌ Variáveis de ambiente inválidas ou ausentes:');
  console.error(parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsedEnv.data;
