import request from 'supertest';
import { app } from '@main/app';
import { registerAndLogin } from '../helpers/auth';
import { disconnectDatabase, prisma, resetDatabase } from '../helpers/database';
import { mockPokeApiPikachu } from '../helpers/pokeApiMock';

describe('Time do treinador (E2E)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterEach(() => {
    // Devolve o fetch original depois de cada teste
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  describe('POST /api/v1/me/team/catch', () => {
    it('deve capturar para o treinador do token (201)', async () => {
      const { trainerId, token } = await registerAndLogin();
      mockPokeApiPikachu();

      const response = await request(app)
        .post('/api/v1/me/team/catch')
        .set('Authorization', `Bearer ${token}`)
        .send({ pokemonName: 'pikachu' });

      expect(response.status).toBe(201);
      expect(response.body.data).toMatchObject({
        trainerId,
        name: 'pikachu',
        pokedexId: 25,
        types: ['electric'],
      });
    });

    it('deve recusar sem token (401)', async () => {
      const response = await request(app)
        .post('/api/v1/me/team/catch')
        .send({ pokemonName: 'pikachu' });

      expect(response.status).toBe(401);
    });

    it('deve recusar a 7ª captura (409)', async () => {
      const { trainerId, token } = await registerAndLogin();

      // Arrange: 6 capturas gravadas direto no banco de testes
      await prisma.capture.createMany({
        data: Array.from({ length: 6 }, () => ({
          trainerId,
          pokedexId: 25,
          name: 'pikachu',
          types: ['electric'],
          sprite: null,
          hp: 35,
          attack: 55,
          defense: 40,
          specialAttack: 50,
          specialDefense: 50,
          speed: 90,
        })),
      });

      // O limite é conferido antes de consultar a PokéAPI
      const response = await request(app)
        .post('/api/v1/me/team/catch')
        .set('Authorization', `Bearer ${token}`)
        .send({ pokemonName: 'pikachu' });

      expect(response.status).toBe(409);
    });
  });

  describe('GET /api/v1/trainers/:trainerId/team', () => {
    it('deve listar o time do treinador (200)', async () => {
      const { trainerId, token } = await registerAndLogin();
      mockPokeApiPikachu();
      await request(app)
        .post('/api/v1/me/team/catch')
        .set('Authorization', `Bearer ${token}`)
        .send({ pokemonName: 'pikachu' });

      const response = await request(app).get(
        `/api/v1/trainers/${trainerId}/team`,
      );

      expect(response.status).toBe(200);
      expect(response.body.data.trainer).toEqual({
        id: trainerId,
        name: 'Ash Ketchum',
      });
      expect(response.body.data.total).toBe(1);
      expect(response.body.data.team[0].name).toBe('pikachu');
    });
  });
});
