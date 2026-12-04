import { prisma } from '@infrastructure/database/prisma/client';

// Trava de segurança: estes helpers APAGAM dados, então só aceitam
// um banco cujo nome termine em "_test" (nunca o de desenvolvimento ou o de produção)
function assertTestDatabase(): void {
  const databaseName = new URL(process.env.DATABASE_URL ?? '').pathname.slice(
    1,
  );

  if (!databaseName.endsWith('_test')) {
    throw new Error(
      `Os testes E2E só rodam num banco de testes; recebido: "${databaseName}".`,
    );
  }
}

// Limpa as tabelas antes de cada teste (filhos antes do pai, por causa das FKs)
export async function resetDatabase(): Promise<void> {
  assertTestDatabase();

  await prisma.refreshToken.deleteMany();
  await prisma.capture.deleteMany();
  await prisma.trainer.deleteMany();
  await prisma.pokemon.deleteMany();
}

// Fecha a conexão no fim do arquivo de teste (senão o Jest não termina)
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}

export { prisma };
