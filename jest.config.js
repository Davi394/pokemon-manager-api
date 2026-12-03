/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',

  // Compila o TypeScript dos testes na hora.
  // O código 151002 é só um aviso sobre o "module: NodeNext" do tsconfig.
  transform: {
    '^.+\\.ts$': ['ts-jest', { diagnostics: { ignoreCodes: [151002] } }],
  },

  // Onde ficam os testes e como eles se chamam
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],

  // Limpa espiões e mocks entre um teste e outro
  clearMocks: true,

  // Valores fictícios de ambiente (só quando ainda não existem)
  setupFiles: ['<rootDir>/tests/setup-env.ts'],

  // Os testes E2E falam com o banco: mais tempo que os 5 s padrão
  testTimeout: 20000,

  // Os mesmos aliases do tsconfig.json
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/src/domain/$1',
    '^@application/(.*)$': '<rootDir>/src/application/$1',
    '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1',
    '^@main/(.*)$': '<rootDir>/src/main/$1',
  },

  // Cobertura das regras de negócio, sem limite mínimo obrigatório
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    'src/application/useCases/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/*.repository.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text-summary', 'lcov', 'html'],
};
