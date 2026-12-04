import request from 'supertest';
import { app } from '@main/app';
import { ASH } from '../helpers/auth';
import { disconnectDatabase, prisma, resetDatabase } from '../helpers/database';

describe('Autenticação (E2E)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  describe('POST /api/v1/auth/register', () => {
    it('deve cadastrar o treinador (201) sem expor a senha nem o hash', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(ASH);

      expect(response.status).toBe(201);
      expect(response.body.data).toMatchObject({
        name: ASH.name,
        email: ASH.email,
        city: ASH.city,
        role: 'TRAINER',
      });
      expect(response.body.data).not.toHaveProperty('password');
      expect(response.body.data).not.toHaveProperty('passwordHash');

      // No banco fica só o hash bcrypt
      const saved = await prisma.trainer.findUnique({
        where: { email: ASH.email },
      });
      expect(saved?.passwordHash).toMatch(/^\$2[aby]\$08\$/);
    });

    it('deve recusar e-mail já cadastrado (409)', async () => {
      await request(app).post('/api/v1/auth/register').send(ASH);

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(ASH);

      expect(response.status).toBe(409);
    });

    it('deve recusar senha fraca (400) apontando o campo password', async () => {
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...ASH, password: '12345678' });

      expect(response.status).toBe(400);
      expect(response.body.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ field: 'password' }),
        ]),
      );
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/v1/auth/register').send(ASH);
    });

    it('deve autenticar (200) e devolver o JWT e o refresh token', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: ASH.email, password: ASH.password });

      expect(response.status).toBe(200);
      expect(typeof response.body.data.token).toBe('string');
      expect(typeof response.body.data.refreshToken).toBe('string');
      expect(response.body.data.trainer).not.toHaveProperty('passwordHash');
    });

    it('deve recusar senha errada (401)', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: ASH.email, password: 'SenhaErrada!1' });

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Credenciais inválidas.');
    });
  });
});
