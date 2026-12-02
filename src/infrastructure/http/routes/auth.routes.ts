import { Router } from 'express';
import { makeAuthController } from '@main/factories/makeAuthController.factory';
import { validateRequest } from '@infrastructure/http/middlewares/validateRequest';
import { registerBodySchema } from '@infrastructure/http/schemas/auth.schema';

const authRoutes = Router();
const authController = makeAuthController();

authRoutes.post(
  '/auth/register',
  validateRequest({ body: registerBodySchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Cadastra um treinador com senha criptografada'
      #swagger.description = 'A senha é guardada apenas como hash (bcrypt) e nunca aparece na resposta. Todo cadastro recebe o papel TRAINER.'
      #swagger.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'email', 'city', 'password'],
              properties: {
                name: { type: 'string', example: 'Ash Ketchum' },
                email: { type: 'string', example: 'ash@pallet.com' },
                city: { type: 'string', example: 'Pallet' },
                password: { type: 'string', example: 'Pikachu@123' }
              }
            }
          }
        }
      }
      #swagger.responses[201] = { description: 'Treinador cadastrado com sucesso (sem a senha na resposta).' }
      #swagger.responses[400] = { description: 'Dados de entrada inválidos.' }
      #swagger.responses[409] = { description: 'E-mail já cadastrado.' }
    */
    return authController.register(req, res);
  },
);

export { authRoutes };
