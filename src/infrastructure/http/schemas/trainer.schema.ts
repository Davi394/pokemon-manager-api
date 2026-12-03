import { z } from 'zod';

// Sem .trim(): espaços fazem parte da senha.
export const passwordSchema = z
  .string({
    required_error: 'A senha é obrigatória',
    invalid_type_error: 'A senha deve ser um texto',
  })
  .min(8, 'A senha deve ter no mínimo 8 caracteres')
  .max(72, 'A senha deve ter no máximo 72 caracteres')
  .regex(/\d/, 'A senha deve conter pelo menos 1 número')
  .regex(/[^A-Za-z0-9]/, 'A senha deve conter pelo menos 1 caractere especial');

export const createTrainerBodySchema = z.object({
  name: z
    .string({
      required_error: 'O nome é obrigatório',
      invalid_type_error: 'O nome deve ser um texto',
    })
    .trim()
    .min(3, 'O nome deve ter no mínimo 3 caracteres'),
  email: z
    .string({
      required_error: 'O e-mail é obrigatório',
      invalid_type_error: 'O e-mail deve ser um texto',
    })
    .trim()
    .toLowerCase()
    .email('Formato de e-mail inválido'),
  city: z
    .string({
      required_error: 'A cidade é obrigatória',
      invalid_type_error: 'A cidade deve ser um texto',
    })
    .trim()
    .min(2, 'A cidade deve ter no mínimo 2 caracteres'),
  password: passwordSchema,
});

export const trainerIdParamsSchema = z.object({
  trainerId: z.string().uuid('O ID do treinador deve ser um UUID válido'),
});

export const capturePokemonBodySchema = z.object({
  pokemonName: z
    .string({
      required_error: 'O nome do Pokémon é obrigatório',
      invalid_type_error: 'O nome do Pokémon deve ser um texto',
    })
    .trim()
    .toLowerCase()
    .min(1, 'O nome do Pokémon não pode ser vazio')
    .regex(
      /^[a-z0-9-]+$/,
      'O nome deve conter apenas letras sem acento, números e hífen',
    ),
});

export type CreateTrainerBody = z.infer<typeof createTrainerBodySchema>;
export type TrainerIdParams = z.infer<typeof trainerIdParamsSchema>;
export type CapturePokemonBody = z.infer<typeof capturePokemonBodySchema>;

// DELETE /me/team/:captureId (id que não é UUID → 400)
export const captureIdParamsSchema = z.object({
  captureId: z.string().uuid('O ID da captura deve ser um UUID válido'),
});

export type CaptureIdParams = z.infer<typeof captureIdParamsSchema>;

// PATCH /trainers/:id/role (RBAC). O parâmetro se chama "id"
export const trainerRoleParamsSchema = z.object({
  id: z.string().uuid('O ID do treinador deve ser um UUID válido'),
});

export const updateTrainerRoleBodySchema = z.object({
  role: z.enum(['TRAINER', 'GYM_LEADER'], {
    errorMap: () => ({ message: 'O papel deve ser TRAINER ou GYM_LEADER' }),
  }),
});

export type TrainerRoleParams = z.infer<typeof trainerRoleParamsSchema>;
export type UpdateTrainerRoleBody = z.infer<typeof updateTrainerRoleBodySchema>;
