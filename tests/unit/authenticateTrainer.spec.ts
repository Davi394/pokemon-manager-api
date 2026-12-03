import { decode, JwtPayload } from 'jsonwebtoken';
import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { Trainer } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized.error';
import { FakeHashProvider } from '../mocks/fakeHash.provider';
import { InMemoryRefreshTokenRepository } from '../mocks/inMemoryRefreshToken.repository';
import { InMemoryTrainerRepository } from '../mocks/inMemoryTrainer.repository';

describe('AuthenticateTrainerUseCase (unitário)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let refreshTokenRepository: InMemoryRefreshTokenRepository;
  let sut: AuthenticateTrainerUseCase;

  const credentials = { email: 'ash@pallet.com', password: 'Pikachu@123' };

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const hashProvider = new FakeHashProvider();
    sut = new AuthenticateTrainerUseCase(
      trainerRepository,
      hashProvider,
      refreshTokenRepository,
    );

    await trainerRepository.create(
      new Trainer({
        id: 'trainer-ash',
        name: 'Ash Ketchum',
        email: credentials.email,
        city: 'Pallet',
        passwordHash: await hashProvider.generateHash(credentials.password),
      }),
    );
  });

  it('deve autenticar e emitir o JWT (com id e papel) e o refresh token', async () => {
    // Act
    const result = await sut.execute(credentials);

    // Assert: o JWT carrega o id (sub) e o papel (role)
    const payload = decode(result.token) as JwtPayload;
    expect(payload.sub).toBe('trainer-ash');
    expect(payload.role).toBe('TRAINER');

    // Assert: o refresh token foi guardado e ainda não venceu
    expect(refreshTokenRepository.items).toHaveLength(1);
    expect(refreshTokenRepository.items[0].token).toBe(result.refreshToken);
    expect(refreshTokenRepository.items[0].expiresIn.getTime()).toBeGreaterThan(
      Date.now(),
    );
  });

  it('deve manter uma sessão por treinador: um novo login substitui o refresh token', async () => {
    // Act
    const first = await sut.execute(credentials);
    const second = await sut.execute(credentials);

    // Assert
    expect(second.refreshToken).not.toBe(first.refreshToken);
    expect(refreshTokenRepository.items).toHaveLength(1);
    expect(refreshTokenRepository.items[0].token).toBe(second.refreshToken);
  });

  it('deve recusar e-mail não cadastrado com UnauthorizedError', async () => {
    await expect(
      sut.execute({ ...credentials, email: 'naoexiste@pallet.com' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('deve recusar senha errada com UnauthorizedError', async () => {
    await expect(
      sut.execute({ ...credentials, password: 'SenhaErrada!1' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(refreshTokenRepository.items).toHaveLength(0);
  });
});
