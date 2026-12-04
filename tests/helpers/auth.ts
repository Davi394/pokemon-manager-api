import request from 'supertest';
import { app } from '@main/app';

export const ASH = {
  name: 'Ash Ketchum',
  email: 'ash@pallet.com',
  city: 'Pallet',
  password: 'Pikachu@123',
};

// Cadastra e autentica um treinador pela própria API, devolvendo o id e o token
export async function registerAndLogin(
  trainer = ASH,
): Promise<{ trainerId: string; token: string }> {
  const registerResponse = await request(app)
    .post('/api/v1/auth/register')
    .send(trainer);

  const loginResponse = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: trainer.email, password: trainer.password });

  return {
    trainerId: registerResponse.body.data.id,
    token: loginResponse.body.data.token,
  };
}
