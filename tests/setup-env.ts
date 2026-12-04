// O env.ts exige estas variáveis. Nos testes, usamos valores FICTÍCIOS,
// mas só quando elas ainda não existem: assim o .env.test dos testes E2E
// e as variáveis do CI continuam valendo.
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET =
    'segredo_ficticio_de_teste_com_mais_de_32_caracteres';
}

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL =
    'postgresql://teste:teste@localhost:5432/pokemanager_test?schema=public';
}
