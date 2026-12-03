/** @type {import('jest').Config} */
module.exports = {
  // Compila o TypeScript dos testes na hora 
  preset: 'ts-jest',
  testEnvironment: 'node',

  // Onde ficam os testes e como eles se chamam
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.spec.ts', '**/*.test.ts'],

  // Limpa espiões e mocks entre um teste e outro
  clearMocks: true,

  // Valores fictícios de ambiente antes de qualquer teste
  setupFiles: ['<rootDir>/tests/setup-env.ts'],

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
