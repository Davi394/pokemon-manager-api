import { Router } from 'express';
import { makeTrainerController } from '@main/factories/makeTrainerController.factory';
import { ensureAuthenticated } from '@infrastructure/http/middlewares/ensureAuthenticated';
import { validateRequest } from '@infrastructure/http/middlewares/validateRequest';
import {
  captureIdParamsSchema,
  capturePokemonBodySchema,
} from '@infrastructure/http/schemas/trainer.schema';

const meRoutes = Router();
const trainerController = makeTrainerController();

meRoutes.post(
  '/me/team/catch',
  ensureAuthenticated,
  validateRequest({ body: capturePokemonBodySchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Me']
      #swagger.summary = 'Captura um Pokémon para o time do treinador autenticado'
      #swagger.description = 'O ID do treinador vem do token JWT, não da URL. Limite: 6 Pokémons no time ativo.'
      #swagger.security = [{ "bearerAuth": [] }]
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
      #swagger.responses[404] = { description: 'Treinador ou Pokémon não encontrado.' }
      #swagger.responses[409] = { description: 'Time já possui 6 Pokémons.' }
      #swagger.responses[502] = { description: 'PokéAPI indisponível.' }
    */
    return trainerController.catchPokemon(req, res);
  },
);

meRoutes.delete(
  '/me/team/:captureId',
  ensureAuthenticated,
  validateRequest({ params: captureIdParamsSchema }),
  (req, res) => {
    /*
      #swagger.tags = ['Me']
      #swagger.summary = 'Solta um Pokémon do time do treinador autenticado'
      #swagger.description = 'Apenas o dono da captura pode soltá-la.'
      #swagger.security = [{ "bearerAuth": [] }]
      #swagger.parameters['captureId'] = {
        in: 'path',
        required: true,
        type: 'string',
        description: 'ID (UUID) da captura.'
      }
      #swagger.responses[204] = { description: 'Pokémon solto com sucesso (sem corpo).' }
      #swagger.responses[400] = { description: 'ID da captura inválido.' }
      #swagger.responses[401] = { description: 'Token ausente, inválido ou expirado.' }
      #swagger.responses[403] = { description: 'A captura pertence a outro treinador.' }
      #swagger.responses[404] = { description: 'Captura não encontrada.' }
    */
    return trainerController.release(req, res);
  },
);

export { meRoutes };
