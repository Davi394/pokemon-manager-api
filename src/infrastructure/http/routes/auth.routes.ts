import { Router } from 'express';
import { makeAuthController } from '@main/factories/makeAuthController.factory';
import { validateRequest } from '@infrastructure/http/middlewares/validateRequest';
import {
  loginBodySchema,
  registerBodySchema,
} from '@infrastructure/http/schemas/auth.schema';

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

authRoutes.post(
  '/auth/login',
  validateRequest({ body: loginBodySchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Autentica um treinador e emite os tokens'
      #swagger.description = 'Retorna o access token JWT (Bearer, válido por 15 minutos) e o refresh token (válido por 7 dias). Envie o token no cabeçalho Authorization: Bearer <token>.'
      #swagger.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: { type: 'string', example: 'ash@pallet.com' },
                password: { type: 'string', example: 'Pikachu@123' }
              }
            }
          }
        }
      }
      #swagger.responses[200] = { description: 'Login realizado: token JWT e refresh token.' }
      #swagger.responses[400] = { description: 'Dados de entrada inválidos.' }
      #swagger.responses[401] = { description: 'Credenciais inválidas.' }
    */
    return authController.login(req, res);
  },
);

export { authRoutes };
