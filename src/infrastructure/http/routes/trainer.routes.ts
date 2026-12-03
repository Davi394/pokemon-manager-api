import { Router } from 'express';
import { makeTrainerController } from '@main/factories/makeTrainerController.factory';
import { validateRequest } from '@infrastructure/http/middlewares/validateRequest';
import {
  capturePokemonBodySchema,
  createTrainerBodySchema,
  trainerIdParamsSchema,
  trainerRoleParamsSchema,
  updateTrainerRoleBodySchema,
} from '@infrastructure/http/schemas/trainer.schema';
import { ensureAuthenticated } from '@infrastructure/http/middlewares/ensureAuthenticated';
import { ensureRole } from '@infrastructure/http/middlewares/ensureRole';

const trainerRoutes = Router();
const trainerController = makeTrainerController();

trainerRoutes.post(
  '/trainers',
  validateRequest({ body: createTrainerBodySchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Cadastra um novo treinador'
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
      #swagger.responses[201] = { description: 'Treinador cadastrado com sucesso.' }
      #swagger.responses[400] = { description: 'Dados de entrada inválidos.' }
      #swagger.responses[409] = { description: 'E-mail já cadastrado.' }
    */
    return trainerController.create(req, res);
  },
);

trainerRoutes.post(
  '/trainers/:trainerId/captures',
  ensureAuthenticated,
  validateRequest({
    params: trainerIdParamsSchema,
    body: capturePokemonBodySchema,
  }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Captura um Pokémon para o time do treinador'
      #swagger.description = 'Exige token. O trainerId da URL precisa ser o do treinador autenticado. Busca o Pokémon na PokéAPI (imagem, atributos base e tipos) e salva a captura. Limite: 6 Pokémons no time ativo.'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.parameters['trainerId'] = {
        in: 'path',
        required: true,
        type: 'string',
        description: 'ID (UUID) do treinador.'
      }
      #swagger.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['pokemonName'],
              properties: {
                pokemonName: { type: 'string', example: 'pikachu' }
              }
            }
          }
        }
      }
      #swagger.responses[201] = { description: 'Pokémon capturado com sucesso.' }
      #swagger.responses[400] = { description: 'Dados de entrada inválidos.' }
      #swagger.responses[401] = { description: 'Token ausente, inválido ou expirado.' }
      #swagger.responses[403] = { description: 'O trainerId não é o do treinador autenticado.' }
      #swagger.responses[404] = { description: 'Treinador ou Pokémon não encontrado.' }
      #swagger.responses[409] = { description: 'Time já possui 6 Pokémons.' }
      #swagger.responses[502] = { description: 'PokéAPI indisponível.' }
    */
    return trainerController.capture(req, res);
  },
);

trainerRoutes.get(
  '/trainers/:trainerId/team',
  validateRequest({ params: trainerIdParamsSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Lista o time atual do treinador'
      #swagger.parameters['trainerId'] = {
        in: 'path',
        required: true,
        type: 'string',
        description: 'ID (UUID) do treinador.'
      }
      #swagger.responses[200] = { description: 'Time do treinador (até 6 Pokémons).' }
      #swagger.responses[400] = { description: 'ID do treinador inválido.' }
      #swagger.responses[404] = { description: 'Treinador não encontrado.' }
    */
    return trainerController.team(req, res);
  },
);

trainerRoutes.patch(
  '/trainers/:id/role',
  ensureAuthenticated,
  ensureRole(['GYM_LEADER']),
  validateRequest({
    params: trainerRoleParamsSchema,
    body: updateTrainerRoleBodySchema,
  }),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Altera o papel de acesso de um treinador (RBAC)'
      #swagger.description = 'Apenas treinadores com papel GYM_LEADER. O novo papel vale a partir do próximo login do treinador alterado.'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.parameters['id'] = {
        in: 'path',
        required: true,
        type: 'string',
        description: 'ID (UUID) do treinador.'
      }
      #swagger.requestBody = {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['role'],
              properties: {
                role: { type: 'string', enum: ['TRAINER', 'GYM_LEADER'], example: 'GYM_LEADER' }
              }
            }
          }
        }
      }
      #swagger.responses[200] = { description: 'Papel atualizado (sem a senha na resposta).' }
      #swagger.responses[400] = { description: 'ID ou papel inválido.' }
      #swagger.responses[401] = { description: 'Token ausente, inválido ou expirado.' }
      #swagger.responses[403] = { description: 'Apenas GYM_LEADER pode alterar papéis.' }
      #swagger.responses[404] = { description: 'Treinador não encontrado.' }
    */
    return trainerController.updateRole(req, res);
  },
);

export { trainerRoutes };
