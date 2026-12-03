import { z } from 'zod';
import { createTrainerBodySchema } from '@infrastructure/http/schemas/trainer.schema';

// O register recebe os mesmos campos do POST /trainers
export const registerBodySchema = createTrainerBodySchema;

// No login não se aplica a regra de força da senha: só exigimos que exista
export const loginBodySchema = z.object({
  email: z
    .string({
      required_error: 'O e-mail é obrigatório',
      invalid_type_error: 'O e-mail deve ser um texto',
    })
    .trim()
    .toLowerCase()
    .email('Formato de e-mail inválido'),
  password: z
    .string({
      required_error: 'A senha é obrigatória',
      invalid_type_error: 'A senha deve ser um texto',
    })
    .min(1, 'A senha é obrigatória'),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
