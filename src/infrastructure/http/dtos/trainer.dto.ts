import { Trainer, TrainerRole } from '@domain/entities/trainer';

// Formato PÚBLICO de um treinador nas respostas da API.
// Lista só os campos permitidos: o passwordHash fica de fora de propósito
export interface TrainerResponseDTO {
  id: string;
  name: string;
  email: string;
  city: string;
  role: TrainerRole;
}

export function toTrainerResponse(trainer: Trainer): TrainerResponseDTO {
  return {
    id: trainer.id,
    name: trainer.name,
    email: trainer.email,
    city: trainer.city,
    role: trainer.role,
  };
}
