import { env } from '@infrastructure/config/env';
import { app } from '@main/app';

// Só "liga" o servidor. A configuração da API fica no app.ts, que os testes
// E2E (Supertest) da Entrega 4 vão importar sem abrir porta.
app.listen(env.PORT, () => {
  console.log(`🚀 [server]: Servidor rodando em http://localhost:${env.PORT}`);
  console.log(
    `📖 [docs]: Swagger rodando em http://localhost:${env.PORT}/api/docs`,
  );
});
