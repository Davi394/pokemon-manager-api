import { z } from 'zod';
import { createTrainerBodySchema } from '@infrastructure/http/schemas/trainer.schema';

// O register recebe os mesmos campos do POST /trainers
export const registerBodySchema = createTrainerBodySchema;

export type RegisterBody = z.infer<typeof registerBodySchema>;
