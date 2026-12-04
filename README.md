# 🎮 PokéManager API

[![CI](https://github.com/Davi394/pokemon-manager-api/actions/workflows/ci.yml/badge.svg)](https://github.com/Davi394/pokemon-manager-api/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-multi--stage-2496ED?logo=docker)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens)

API RESTful para gerenciamento de Treinadores e Pokémons desenvolvida na disciplina **Tópicos Especiais em Engenharia de Software** (UFF).

🔗 **URL de Produção:** [https://pokemanager-api-eowk.onrender.com](https://pokemanager-api-eowk.onrender.com)

📖 **Documentação Swagger:** [https://pokemanager-api-eowk.onrender.com/api/docs](https://pokemanager-api-eowk.onrender.com/api/docs)

> ⏳ O plano gratuito do Render "dorme" após 15 minutos sem uso: a primeira requisição pode levar cerca de 1 minuto. A URL principal redireciona para o Swagger.

Esta é a **Entrega 4 (Docker, Testes, CI/CD e Cloud Deploy)**, a última do projeto. Nesta etapa a aplicação passou a ter:

- **Dockerfile multi-stage** (3 estágios) e **`docker-compose.yml`** que sobe a API + PostgreSQL com um comando;
- **17 testes unitários** dos casos de uso com repositórios em memória (incluindo o limite de 6 Pokémons) e **9 testes E2E** com Supertest (Register, Login, Catch e List);
- **pipeline de CI no GitHub Actions** com lint, typecheck, testes (com PostgreSQL) e build do Docker a cada push e Pull Request;
- **deploy em nuvem**: API no **Render** e banco PostgreSQL no **Neon**, com o Swagger funcionando em produção.

Ela soma o que foi construído nas entregas anteriores: catálogo de Pokémons e Clean Architecture (Entrega 1), PostgreSQL/Prisma, PokéAPI e validação com Zod (Entrega 2), e autenticação JWT, RBAC e hardening OWASP (Entrega 3).

---

## 🏛️ Arquitetura do Projeto

O projeto segue os princípios da **Clean Architecture**, separando as responsabilidades em camadas.

```text
prisma/
├── migrations/                  # Histórico versionado das alterações no banco
└── schema.prisma                # Modelos: Pokemon, Trainer e Capture

src/
├── domain/
│   ├── entities/                # Pokemon, Trainer e Capture
│   ├── errors/                  # AppError, NotFoundError e ConflictError
│   ├── gateways/                # Contrato IPokeApiGateway
│   └── repositories/            # Contratos dos repositórios
│
├── application/
│   └── useCases/                # Casos de uso (catálogo, pokédex, treinadores e capturas)
│
├── infrastructure/
│   ├── database/
│   │   ├── in-memory/           # InMemoryPokemonRepository (Entrega 1)
│   │   └── prisma/              # Client, repositórios Prisma e PrismaErrorMapper
│   ├── http/
│   │   ├── controllers/
│   │   ├── middlewares/         # validateRequest (Zod) e errorHandler
│   │   ├── routes/
│   │   └── schemas/             # Schemas Zod
│   └── providers/               # FetchPokeApiGateway (integração com a PokéAPI)
│
└── main/
    ├── config/                  # Swagger
    ├── factories/               # Composição das dependências
    └── server.ts
```

### Responsabilidade das camadas

| Camada | Responsabilidade |
|---|---|
| **Domain** | Entidades, regras de negócio, erros e contratos (repositórios e gateway da PokéAPI) |
| **Application** | Casos de uso que orquestram as regras de negócio |
| **Infrastructure** | Implementações técnicas: Prisma, PokéAPI (Fetch), Express, Zod e middlewares |
| **Main** | Configuração, composição das dependências (factories) e inicialização do servidor |

Os casos de uso dependem apenas de **interfaces** (`IPokemonRepository`, `ITrainerRepository`, `ICaptureRepository` e `IPokeApiGateway`). As implementações concretas são escolhidas somente nas **factories**.

Por isso, a troca do `InMemoryPokemonRepository` pelo `PrismaPokemonRepository` foi feita alterando apenas a factory, **sem modificar a camada de Domínio, os casos de uso ou os controllers** do catálogo.

---

## 🧩 Fluxo da Aplicação

```text
Request
   ↓
Helmet → CORS → Rate Limit          (borda: cabeçalhos, origem e frequência)
   ↓
Route
   ↓
ensureAuthenticated → ensureRole    (só nas rotas protegidas: 401 / 403)
   ↓
validateRequest (Zod)  ── dados inválidos → 400
   ↓
Controller  ── resposta montada pelo DTO (sem dados sensíveis)
   ↓
Use Case  ── regra de negócio violada → AppError (403 / 404 / 409)
   ↓
Repositório (Prisma) / Gateway (PokéAPI)
   ↓
Response
```

Qualquer erro lançado em qualquer camada chega ao **`errorHandler`**, que monta a resposta HTTP padronizada.

---

## 🛠️ Tecnologias Utilizadas

- **Node.js 22**
- **TypeScript** (modo estrito, com path aliases)
- **Express 5**
- **PostgreSQL 17**
- **Prisma ORM 6**
- **Zod 3**
- **Fetch API nativa do Node.js** (integração com a PokéAPI, sem bibliotecas extras)
- **tsx**
- **ESLint** e **Prettier**
- **Swagger UI Express** + **swagger-autogen** (OpenAPI 3.0)
- **bcryptjs** (hash de senhas)
- **jsonwebtoken** (JWT)
- **Helmet**, **cors** e **express-rate-limit** (segurança HTTP)
- **dotenv** + **Zod** (validação das variáveis de ambiente)
- **Docker** (imagem multi-stage) e **Docker Compose**
- **Jest** + **ts-jest** (testes unitários) e **Supertest** (testes E2E)
- **GitHub Actions** (CI: lint, typecheck, testes e Docker)
- **Render** (hospedagem da API) e **Neon** (PostgreSQL em nuvem)
- **Git e GitHub**

---

## 🚀 Como Executar o Projeto

### Opção 1 — Com Docker (recomendado)

Pré-requisito: **Docker** e **Docker Compose** instalados.

```bash
# 1. Clone o repositório
git clone https://github.com/Davi394/pokemon-manager-api.git

# 2. Acesse a pasta
cd pokemon-manager-api

# 3. Configure as variáveis de ambiente (no PowerShell: Copy-Item .env.example .env)
cp .env.example .env

# 4. Suba a API + PostgreSQL (a primeira vez constrói a imagem)
docker compose up -d --build
```

A API fica em `http://localhost:3333` e o Swagger em `http://localhost:3333/api/docs`. O contêiner aplica as migrations sozinho ao iniciar (`prisma migrate deploy`). O compose usa um PostgreSQL próprio (a porta do banco não é exposta, para não conflitar com um PostgreSQL local) e valores de exemplo para as variáveis que não estiverem no `.env`.

Para parar: `docker compose down` (ou `docker compose down -v` para apagar também os dados do banco).

> Os testes não rodam dentro do compose: veja a seção **🧪 Testes Automatizados**.

### Opção 2 — Sem Docker (PostgreSQL local)

### Pré-requisitos

- Node.js 20 ou superior
- npm
- Git
- **PostgreSQL** instalado e em execução localmente

> No Windows, o PostgreSQL pode ser instalado pelo instalador oficial da EDB (disponível em postgresql.org/download), que já inclui o **pgAdmin**. Este projeto foi desenvolvido com o PostgreSQL 17 na porta padrão `5432`.

### 1. Clonar o repositório

```bash
git clone https://github.com/Davi394/pokemon-manager-api.git
```

### 2. Entrar na pasta do projeto

```bash
cd pokemon-manager-api
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Criar o banco de dados

Crie um banco chamado `pokemanager_db`. Pode ser pelo **pgAdmin** (botão direito em *Databases* > *Create* > *Database...*) ou pelo terminal:

```bash
psql -U postgres -c "CREATE DATABASE pokemanager_db;"
```

> No Windows, se o `psql` não estiver no PATH, use o caminho completo no PowerShell:
> `& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "CREATE DATABASE pokemanager_db;"`

### 5. Configurar as variáveis de ambiente

Copie o arquivo de exemplo:

```bash
# Linux / Mac / Git Bash
cp .env.example .env
```

```powershell
# Windows (PowerShell)
Copy-Item .env.example .env
```

Depois, abra o `.env` e:

1. substitua `SUA_SENHA_AQUI` pela senha do usuário `postgres`;
2. troque o valor de `JWT_SECRET` por um texto aleatório de pelo menos 32 caracteres. Para gerar um:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> Se alguma variável estiver ausente ou inválida, o servidor **não inicia** e mostra no terminal qual variável precisa ser corrigida (validação com Zod em `src/infrastructure/config/env.ts`).

> ⚠️ O arquivo `.env` contém credenciais e **não é versionado** (está no `.gitignore`). Apenas o `.env.example`, sem segredos, vai para o GitHub.

### 6. Aplicar as migrations e gerar o Prisma Client

```bash
npx prisma migrate deploy
npx prisma generate
```

- `migrate deploy` cria as tabelas `pokemons`, `trainers`, `captures` e `refresh_tokens` a partir das migrations versionadas em `prisma/migrations/`.
- `generate` gera o Prisma Client com os tipos de cada tabela.

### 7. Executar em modo de desenvolvimento

```bash
npm run dev
```

O comando gera a documentação Swagger e inicia o servidor.

| Recurso | Endereço |
|---|---|
| API (base) | `http://localhost:3333/api/v1` |
| Documentação Swagger | `http://localhost:3333/api/docs` |

---

## 🔐 Variáveis de Ambiente

| Variável | Descrição | Exemplo (fictício) |
|---|---|---|
| `PORT` | Porta do servidor HTTP | `3333` |
| `NODE_ENV` | Ambiente de execução (`development`, `test` ou `production`). Em `development`, o Prisma exibe as queries SQL no terminal | `development` |
| `DATABASE_URL` | String de conexão com o PostgreSQL usada pelo Prisma | `postgresql://postgres:SUA_SENHA_AQUI@localhost:5432/pokemanager_db?schema=public` |
| `JWT_SECRET` | Segredo usado para assinar os tokens JWT (mínimo de 32 caracteres) | `troque_por_um_valor_aleatorio_com_no_minimo_32_caracteres` |
| `JWT_EXPIRES_IN` | Validade do access token (número seguido de `s`, `m`, `h` ou `d`) | `15m` |
| `FRONTEND_URL` | Origem do frontend autorizada pelo CORS | `http://localhost:3000` |

Todas as variáveis são validadas com **Zod** na inicialização. `PORT`, `NODE_ENV`, `JWT_EXPIRES_IN` e `FRONTEND_URL` têm valores padrão; `DATABASE_URL` e `JWT_SECRET` são obrigatórias.

---

## 🧪 Testes Automatizados

Os testes usam **Jest** (com `ts-jest`) e **Supertest** e ficam na pasta `tests/`:

| Tipo | Onde | O que cobre | Precisa de banco? |
|---|---|---|---|
| Unitários (17) | `tests/unit/` | Casos de uso isolados com repositórios em memória e dublês (`FakeHashProvider`, gateway falso da PokéAPI): cadastro, login, captura (limite de 6 Pokémons), soltar Pokémon e troca de papel | Não |
| E2E (9) | `tests/integration/` | Rotas HTTP de ponta a ponta com Supertest: Register, Login, Catch e List | Sim, um PostgreSQL de **testes** |

```bash
# Testes unitários (não precisam de banco)
npm run test:unit

# Cobertura dos testes unitários
npm run test:coverage
```

**Para os testes E2E** é preciso um banco separado, cujo nome termine em `_test`:

1. Crie o banco: `psql -U postgres -c "CREATE DATABASE pokemanager_test;"`
2. Crie o `.env.test` copiando o `.env` (`cp .env .env.test`; no PowerShell, `Copy-Item .env .env.test`) e, nele, troque o nome do banco na `DATABASE_URL` para `pokemanager_test` e o `NODE_ENV` para `test`. O `.env.test` não é versionado.
3. Rode:

```bash
npm run test:db:migrate     # cria as tabelas no banco de testes
npm run test:integration    # roda os testes E2E
npm test                    # roda unitários + E2E
```

> 🔒 Antes de cada teste E2E as tabelas são esvaziadas. Por segurança, essa limpeza **se recusa a rodar** se o nome do banco não terminar em `_test`, protegendo os bancos de desenvolvimento e de produção. A PokéAPI é simulada nos testes (o `fetch` é substituído por uma resposta fixa), então eles não dependem da internet.

---

## 🐳 Docker

O `Dockerfile` usa **multi-stage build** (Aula 21) com `node:22-alpine`:

| Estágio | O que faz |
|---|---|
| `deps` | Instala só as dependências de produção (`npm ci --omit=dev`) |
| `builder` | Instala tudo, gera o Prisma Client e compila TypeScript → JavaScript (`npm run build`) |
| `runner` | Imagem final: só as dependências de produção, o código compilado e as migrations; roda como o usuário `node` (não root) |

Ao iniciar, o contêiner executa `prisma migrate deploy` e depois `node dist/src/main/server.js`.

O `docker-compose.yml` sobe dois serviços: `postgres` (PostgreSQL 17, com *healthcheck*) e `api` (construída pelo `Dockerfile`), que só inicia depois que o banco estiver pronto.

---

## 🔄 Integração Contínua (GitHub Actions)

O arquivo `.github/workflows/ci.yml` roda a **cada push e a cada Pull Request**, com três jobs:

| Job | Etapas |
|---|---|
| **Lint e Typecheck** | `npm ci` → `prisma generate` → `npm run lint` → `npm run typecheck` |
| **Testes (unitários + E2E)** | Sobe um PostgreSQL temporário → `prisma migrate deploy` → `npm run test:ci` (26 testes com cobertura) |
| **Docker (build + compose)** | `docker compose up -d --build` → confere o Swagger, uma rota pública e um cadastro gravando no banco → mostra os logs → derruba os contêineres |

O selo **CI** no topo deste README mostra o resultado mais recente na `main`.

---

## ☁️ Deploy (Render + Neon)

| Parte | Serviço | Detalhes |
|---|---|---|
| API | **Render** (Web Service, runtime Docker, plano Free) | Publica automaticamente a cada push na `main`, usando o mesmo `Dockerfile` |
| Banco | **Neon** (PostgreSQL gerenciado) | As migrations são aplicadas pelo próprio contêiner a cada deploy |

As variáveis de produção (`NODE_ENV=production`, `DATABASE_URL` do Neon, `JWT_SECRET` exclusivo de produção e `JWT_EXPIRES_IN`) ficam **apenas no painel do Render**, nunca no repositório. A `PORT` é definida pelo próprio Render. Em produção, a API confia no proxy do Render (`trust proxy`) para identificar o IP real no rate limit, e o Swagger usa um servidor relativo (`/api/v1`), por isso funciona tanto local quanto em produção.

---

## 📜 Scripts Disponíveis

| Comando | Função |
|---|---|
| `npm run dev` | Gera o Swagger e inicia o servidor em modo de desenvolvimento |
| `npm run build` | Gera o Swagger, compila o TypeScript, resolve os aliases (`tsc-alias`) e copia o `swagger-output.json` para `dist/` |
| `npm start` | Executa a versão compilada (`dist/`), como em produção |
| `npm run typecheck` | Verifica os tipos do TypeScript sem gerar arquivos |
| `npm run lint` | Analisa `src/` e `tests/` com ESLint e Prettier |
| `npm run lint:fix` | Executa o ESLint aplicando correções automáticas quando possível |
| `npm run format` | Formata `src/` e `tests/` com o Prettier |
| `npm run swagger` | Gera o arquivo da especificação Swagger/OpenAPI |
| `npm test` | Roda os testes unitários e depois os E2E |
| `npm run test:unit` | Roda só os testes unitários (sem banco) |
| `npm run test:integration` | Roda só os testes E2E, carregando o `.env.test` |
| `npm run test:db:migrate` | Aplica as migrations no banco de testes (`.env.test`) |
| `npm run test:coverage` | Testes unitários com relatório de cobertura |
| `npm run test:ci` | Todos os testes com cobertura (usado no GitHub Actions) |

### Comandos do Prisma

| Comando | Função |
|---|---|
| `npx prisma migrate deploy` | Aplica as migrations existentes no banco |
| `npx prisma migrate dev --name <nome>` | Cria e aplica uma nova migration (durante o desenvolvimento) |
| `npx prisma generate` | Gera o Prisma Client a partir do `schema.prisma` |
| `npx prisma studio` | Abre uma interface gráfica para visualizar o banco no navegador |

---

## 📖 Endpoints REST

Todas as rotas têm o prefixo `/api/v1`.

### Catálogo local de Pokémons (Entrega 1, agora persistido no PostgreSQL)

| Método | Endpoint | Descrição | Sucesso |
|---|---|---|---|
| GET | `/api/v1/pokemons` | Lista os Pokémons do catálogo (filtro opcional `?type=`) | `200 OK` |
| POST | `/api/v1/pokemons` | Cadastra um Pokémon no catálogo | `201 Created` |
| GET | `/api/v1/pokemons/:id` | Busca um Pokémon pelo ID | `200 OK` |
| PUT | `/api/v1/pokemons/:id` | Atualiza um Pokémon | `200 OK` |
| DELETE | `/api/v1/pokemons/:id` | Remove um Pokémon | `204 No Content` |

### Pokédex e Treinadores (Entrega 2)

| Método | Endpoint | Descrição | Sucesso |
|---|---|---|---|
| GET | `/api/v1/pokedex/search?name=pikachu` | Consulta um Pokémon direto na PokéAPI oficial | `200 OK` |
| POST | `/api/v1/trainers` | Cadastra um treinador (desde a Entrega 3, exige `password`, como o register) | `201 Created` |
| POST | `/api/v1/trainers/:trainerId/captures` 🔒 | Captura um Pokémon para o time do treinador (o `trainerId` deve ser o do token) | `201 Created` |
| GET | `/api/v1/trainers/:trainerId/team` | Lista o time atual do treinador (público) | `200 OK` |

### Autenticação, time do treinador e papéis (Entrega 3)

| Método | Endpoint | Descrição | Sucesso |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Cadastra um treinador com senha criptografada | `201 Created` |
| POST | `/api/v1/auth/login` | Autentica e emite o JWT (Bearer) e o refresh token | `200 OK` |
| POST | `/api/v1/me/team/catch` 🔒 | Captura um Pokémon para o time do treinador autenticado | `201 Created` |
| DELETE | `/api/v1/me/team/:captureId` 🔒 | Solta um Pokémon (apenas o dono da captura) | `204 No Content` |
| PATCH | `/api/v1/trainers/:id/role` 🔒👑 | Altera o papel de um treinador (apenas `GYM_LEADER`) | `200 OK` |

🔒 exige `Authorization: Bearer <token>` · 👑 exige o papel `GYM_LEADER`

Todos os endpoints podem ser executados pela interface do Swagger em `http://localhost:3333/api/docs`.

---

# 🔎 Busca na Pokédex (PokéAPI)

```http
GET /api/v1/pokedex/search?name=pikachu
```

Consulta a PokéAPI oficial e retorna um **DTO formatado**, apenas com os dados relevantes:

```json
{
  "data": {
    "pokedexId": 25,
    "name": "pikachu",
    "types": ["electric"],
    "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
    "stats": {
      "hp": 35,
      "attack": 55,
      "defense": 40,
      "specialAttack": 50,
      "specialDefense": 50,
      "speed": 90
    }
  }
}
```

- O nome é convertido para minúsculas antes da consulta (`Pikachu` funciona).
- Os tipos são ordenados pelo `slot` da PokéAPI (tipo principal primeiro).
- Os nomes dos atributos são convertidos para camelCase (`special-attack` → `specialAttack`).

---

# 🧑 Cadastro de Treinador

```http
POST /api/v1/auth/register
POST /api/v1/trainers
```

As duas rotas usam o mesmo caso de uso (`CreateTrainerUseCase`) e recebem os mesmos campos:

```json
{
  "name": "Ash Ketchum",
  "email": "ash@pallet.com",
  "city": "Pallet",
  "password": "Pikachu@123"
}
```

Resposta (`201 Created`):

```json
{
  "message": "Treinador cadastrado com sucesso!",
  "data": {
    "id": "56a26ba7-4b1d-4cc8-acfe-1aad4cbccb57",
    "name": "Ash Ketchum",
    "email": "ash@pallet.com",
    "city": "Pallet",
    "role": "TRAINER"
  }
}
```

- A senha é guardada apenas como **hash bcrypt** (coluna `password_hash`) e **nunca** aparece nas respostas.
- Regra da senha: de 8 a 72 caracteres, com pelo menos 1 número e 1 caractere especial.
- Todo cadastro recebe o papel **`TRAINER`**; um campo `role` enviado pelo cliente é ignorado.
- O `id` é um **UUID** gerado pela própria entidade `Trainer`.
- O e-mail é convertido para minúsculas. Um e-mail já cadastrado (mesmo com letras maiúsculas) retorna `409 Conflict`.

---

# 🎯 Captura de Pokémon

```http
POST /api/v1/trainers/:trainerId/captures
```
> 🔒 **Desde a Entrega 3**, esta rota exige token, e o `trainerId` da URL precisa ser o do treinador autenticado (caso contrário, `403 Forbidden`). A forma recomendada é `POST /api/v1/me/team/catch`, que usa o ID do próprio token.

```json
{
  "pokemonName": "pikachu"
}
```

O caso de uso executa, nesta ordem:

```text
1. O treinador existe?                 → não: 404 Not Found
2. O time já tem 6 Pokémons?           → sim: 409 Conflict
3. O Pokémon existe na PokéAPI?        → não: 404 / PokéAPI indisponível: 502
4. Salva a captura associada ao treinador → 201 Created
```

A verificação do limite acontece **antes** da consulta à PokéAPI, evitando uma chamada externa desnecessária quando o time já está cheio.

Resposta (`201 Created`):

```json
{
  "message": "Pokémon capturado com sucesso!",
  "data": {
    "id": "ea34c4e4-b59d-4c47-94de-a6b8aa128f63",
    "trainerId": "56a26ba7-4b1d-4cc8-acfe-1aad4cbccb57",
    "pokedexId": 25,
    "name": "pikachu",
    "types": ["electric"],
    "sprite": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
    "stats": {
      "hp": 35,
      "attack": 55,
      "defense": 40,
      "specialAttack": 50,
      "specialDefense": 50,
      "speed": 90
    },
    "capturedAt": "2026-10-09T14:53:40.139Z"
  }
}
```

A captura guarda um "retrato" dos dados da PokéAPI no momento da captura (imagem, tipos e atributos base). Assim, o time pode ser listado sem consultar a PokéAPI novamente.

---

# 👥 Time do Treinador

```http
GET /api/v1/trainers/:trainerId/team
```

```json
{
  "data": {
    "trainer": {
      "id": "56a26ba7-4b1d-4cc8-acfe-1aad4cbccb57",
      "name": "Ash Ketchum"
    },
    "total": 6,
    "team": [
      { "id": "...", "pokedexId": 25, "name": "pikachu", "...": "..." }
    ]
  }
}
```

- Os Pokémons são listados na ordem em que foram capturados.
- Um treinador sem capturas retorna `total: 0` e `team: []`.
- Um treinador inexistente retorna `404 Not Found`.

---

# ✅ Validação com Zod

Todas as requisições são validadas na entrada pelo middleware `validateRequest` (princípio **Fail-Fast**), antes de chegarem ao controller. Dados inválidos retornam `400 Bad Request` com a lista dos campos com problema.

| Rota | O que é validado |
|---|---|
| `GET /pokemons` | `type` (query): texto opcional, não vazio |
| `POST /pokemons` | `id` (texto), `name` (mín. 2 caracteres), `type` (texto), `hp`, `attack` e `defense` (inteiros maiores que zero) |
| `GET`, `PUT` e `DELETE /pokemons/:id` | `id` (params): texto não vazio |
| `PUT /pokemons/:id` | corpo igual ao do POST, sem o `id` |
| `GET /pokedex/search` | `name` (query): obrigatório, convertido para minúsculas; apenas letras, números e hífen |
| `POST /trainers` | `name` (mín. 3 caracteres), `email` (formato válido, minúsculas), `city` (mín. 2 caracteres) |
| `POST /trainers/:trainerId/captures` | `trainerId` (UUID) e `pokemonName` (mesmas regras do `name` da Pokédex) |
| `GET /trainers/:trainerId/team` | `trainerId` (UUID) |

Campos não previstos nos schemas são descartados automaticamente (proteção contra *Mass Assignment*).

Exemplo de resposta de validação:

```json
{
  "status": "error",
  "statusCode": 400,
  "message": "Dados de entrada inválidos",
  "details": [
    { "field": "name", "message": "O nome deve ter no mínimo 2 caracteres" },
    { "field": "defense", "message": "O campo defense é obrigatório" }
  ]
}
```

---

# 🛡️ Tratamento Global de Erros

A aplicação utiliza uma **hierarquia de exceções de domínio**. Os casos de uso lançam erros com significado (`NotFoundError`, `ConflictError`) em vez de códigos HTTP soltos, e o middleware global `errorHandler` traduz cada erro para a resposta HTTP.

```text
AppError (message, statusCode, details?)
   ├── NotFoundError  → 404
   └── ConflictError  → 409
```

O `errorHandler` trata, nesta ordem:

1. **`AppError`** e suas filhas (erros de domínio e de validação);
2. **`ZodError`** que não tenha passado pelo `validateRequest` (rede de segurança);
3. **Erros conhecidos do Prisma**, traduzidos pelo `PrismaErrorMapper` (`P2002` → 409, `P2025` → 404, `P2003` → 400);
4. **Qualquer outro erro** → `500`, registrado no terminal sem expor detalhes internos ao cliente.

Todas as respostas de erro seguem o mesmo formato:

```json
{
  "status": "error",
  "statusCode": 409,
  "message": "O treinador já possui o limite máximo de 6 Pokémons em seu time"
}
```

### Status de erro utilizados

| Status | Situação |
|---|---|
| `400 Bad Request` | Dados de entrada inválidos (Zod) |
| `404 Not Found` | Pokémon do catálogo, treinador ou Pokémon da PokéAPI não encontrado |
| `409 Conflict` | ID de Pokémon já cadastrado, e-mail de treinador já cadastrado ou time com 6 Pokémons |
| `502 Bad Gateway` | PokéAPI indisponível, com erro ou sem resposta em até 5 segundos |
| `500 Internal Server Error` | Erro inesperado ou não mapeado |

> **Mudança em relação à Entrega 1:** o cadastro de um Pokémon com ID já existente passou de `400 Bad Request` para **`409 Conflict`**, seguindo a hierarquia de erros apresentada nas aulas (conflito de estado não é erro de formato da requisição).

---

# 🔐 Autenticação, Autorização e Segurança (Entrega 3)

## Fluxo de autenticação

```text
1. POST /auth/register  → cria o treinador (senha guardada como hash bcrypt)
2. POST /auth/login     → devolve o token JWT (15 min) e o refresh token (7 dias)
3. Rotas protegidas     → enviam o cabeçalho  Authorization: Bearer <token>
```

Exemplo de resposta do login (`200 OK`, valores fictícios):

```json
{
  "message": "Login realizado com sucesso!",
  "data": {
    "trainer": {
      "id": "56a26ba7-4b1d-4cc8-acfe-1aad4cbccb57",
      "name": "Ash Ketchum",
      "email": "ash@pallet.com",
      "city": "Pallet",
      "role": "TRAINER"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "c0ffee00-0000-4000-8000-000000000000"
  }
}
```

- E-mail inexistente e senha errada recebem a **mesma** resposta (`401 Credenciais inválidas.`), para não revelar quais e-mails estão cadastrados.
- O JWT carrega o ID do treinador (`sub`) e o papel (`role`). A assinatura usa o `JWT_SECRET` e impede alterações, mas o conteúdo pode ser lido por qualquer pessoa; por isso ele não leva dados sensíveis.
- O refresh token é um UUID aleatório guardado na tabela `refresh_tokens`. Cada login substitui o anterior (uma sessão por treinador).

## Rotas do treinador autenticado (`/me`)

| Situação | Resposta |
|---|---|
| Sem token, formato diferente de `Bearer <token>` ou token inválido/expirado | `401 Unauthorized` |
| Captura com o time cheio (6 Pokémons) | `409 Conflict` |
| Soltar Pokémon de outro treinador | `403 Forbidden` (só o dono solta, inclusive para `GYM_LEADER`) |
| Captura inexistente | `404 Not Found` |
| `captureId` que não é UUID | `400 Bad Request` |

## Papéis (RBAC)

| Papel | Permissões |
|---|---|
| `TRAINER` (padrão) | Gerenciar o próprio time |
| `GYM_LEADER` | Tudo do `TRAINER` e alterar o papel de qualquer treinador (`PATCH /trainers/:id/role`) |

O middleware `ensureRole(['GYM_LEADER'])` roda depois do `ensureAuthenticated`: sem token, `401`; papel insuficiente, `403`.

### Como criar o primeiro `GYM_LEADER`

Todo cadastro nasce `TRAINER`. O primeiro líder é promovido direto no banco, pelo pgAdmin ou pelo terminal:

```bash
psql -U postgres -d pokemanager_db -c "UPDATE trainers SET role = 'GYM_LEADER' WHERE email = 'brock@pewter.com';"
```

Depois disso, ele faz login e pode promover outros treinadores pela API. **O novo papel só vale a partir do próximo login** do treinador alterado, porque o papel viaja dentro do token.

## Proteções aplicadas

| Proteção | Como |
|---|---|
| Senhas | `bcryptjs` com custo 8, atrás da interface `HashProvider` (camada de Domínio) |
| Token | JWT HS256 com validade de 15 minutos (`JWT_EXPIRES_IN`) |
| DTOs | `toTrainerResponse` lista só `id`, `name`, `email`, `city` e `role`: o hash nunca entra no JSON |
| Helmet | Remove `X-Powered-By` e adiciona HSTS, `X-Frame-Options: DENY`, `nosniff` e Content-Security-Policy (liberando só o necessário para o Swagger) |
| CORS | Aceita a origem de `FRONTEND_URL` e a da própria API (Swagger); outras origens recebem `403` |
| Rate limit | 100 requisições a cada 15 min por IP em `/api` e **5 tentativas a cada 5 min** em `/auth/login` e `/auth/register` (`429 Too Many Requests`) |
| Corpo das requisições | Limite de 10 kb |
| Variáveis de ambiente | Validadas com Zod na inicialização (*fail-fast*) |

## Testando pelo Swagger

1. Faça `POST /auth/login` e copie o valor de `token`.
2. Clique em **Authorize** (cadeado), cole **apenas o token** e confirme. O Swagger acrescenta o `Bearer` automaticamente.
3. As rotas com cadeado passam a enviar o token. Se aparecer "Token JWT inválido ou expirado", faça login de novo (o token vale 15 minutos).

---

# 🌐 Integração com a PokéAPI

- O contrato **`IPokeApiGateway`** fica na camada de Domínio (`src/domain/gateways`).
- A implementação **`FetchPokeApiGateway`** fica em `src/infrastructure/providers` e usa a **Fetch API nativa do Node.js**, sem bibliotecas adicionais.
- Cada consulta tem **tempo limite de 5 segundos** (`AbortSignal.timeout`).

| Resposta da PokéAPI | Resultado na API |
|---|---|
| Sucesso | DTO formatado |
| `404` (Pokémon inexistente) | `404 Not Found` |
| Outro erro, falha de conexão ou timeout | `502 Bad Gateway` |

---

# 💾 Persistência com PostgreSQL e Prisma

Os dados são armazenados no PostgreSQL. A estrutura do banco é definida em `prisma/schema.prisma` e versionada pelas migrations em `prisma/migrations/`.

| Tabela | Conteúdo |
|---|---|
| `pokemons` | Catálogo local de Pokémons (Entrega 1) |
| `trainers` | Treinadores (`email` com restrição `UNIQUE`; desde a Entrega 3, também `password_hash` e `role`) |
| `captures` | Capturas, ligadas ao treinador por **chave estrangeira** (`trainer_id`) |
| `refresh_tokens` | Refresh tokens emitidos no login (Entrega 3), apagados em cascata se o treinador for removido |

Diferente da Entrega 1, os dados **permanecem salvos** após reiniciar o servidor.

O `InMemoryPokemonRepository` continua no projeto, mas não é mais utilizado pela factory. Ele poderá ser reaproveitado em testes unitários.

---

# 🧭 Decisões de Projeto

- **Captura como tabela própria:** a captura é uma entidade separada, ligada ao treinador, em vez de um `trainerId` no Pokémon do catálogo. Isso permite que um treinador tenha dois Pokémons da mesma espécie e mantém o catálogo independente.
- **Time ativo:** todas as capturas fazem parte do time. A 7ª captura é recusada com `409 Conflict`. O limite está na constante `MAX_ACTIVE_TEAM_SIZE` da entidade `Capture`.
- **"Sem alterar o Domínio":** a entidade `Pokemon` e o `IPokemonRepository` não foram modificados. Foram **acrescentados** novos arquivos de domínio (`Trainer`, `Capture`, repositórios, `IPokeApiGateway` e erros) e o campo opcional `details` no `AppError`.
- **E-mail duplicado verificado no caso de uso:** o `CreateTrainerUseCase` consulta o e-mail antes de gravar. A restrição `UNIQUE` do banco e o `PrismaErrorMapper` funcionam como segunda linha de defesa.
- **Express 5 e `req.query`:** no Express 5, `req.query` é somente leitura. O `validateRequest` redefine a propriedade com `Object.defineProperty` para entregar ao controller a query já validada pelo Zod.
- **Swagger:** cada arquivo de rotas declara o caminho completo do seu recurso (`/pokemons`, `/pokedex/search`, `/trainers`, `/auth`, `/me`), e todas as rotas são montadas sob o prefixo `/api/v1` no `app.ts`. O gerador lê os arquivos de rotas diretamente, com `basePath: '/api/v1'`. O botão **Authorize** usa o esquema `bearerAuth` (`type: http`, `scheme: bearer`).
- **Entrega 3 — `Trainer` reaproveitado:** o treinador ganhou `passwordHash` e `role`, e o `POST /trainers` da Entrega 2 passou a exigir senha, usando o mesmo caso de uso do register.
- **Entrega 3 — rotas antigas:** a captura por `POST /trainers/:trainerId/captures` passou a exigir token e dono; a listagem do time continua pública.
- **Entrega 3 — soltar Pokémon:** apenas o dono da captura pode soltá-la, como pede a especificação (inclusive o `GYM_LEADER`).
- **Entrega 3 — `app.ts` e `server.ts`:** a configuração da API fica no `app.ts` (middlewares na ordem da Aula 15) e o `server.ts` apenas inicia o servidor. Isso permite testar a API com Supertest sem abrir porta.
- **Entrega 3 — `AppError` estende `Error`:** necessário para a integração com o `cors` e para ter *stack trace* nos logs; o formato das respostas de erro não mudou.
- **Entrega 3 — sanitização:** não foi aplicado o `express-mongo-sanitize` da Aula 15, porque o banco é relacional (o Prisma usa consultas parametrizadas) e o Zod já rejeita entradas fora do formato.
- **Entrega 4 — Node 22:** usado no Docker e no CI (a linha 20 saiu de suporte em 2026).
- **Entrega 4 — validação do Docker:** como o ambiente de desenvolvimento não suporta Docker Desktop, a imagem e o compose são validados pelo job de Docker do GitHub Actions e pelo build do Render.
- **Entrega 4 — Prisma CLI em `dependencies`:** o contêiner roda `prisma migrate deploy` ao iniciar com a mesma versão do Prisma Client, sem baixar outra versão na hora.
- **Entrega 4 — banco no Neon:** a especificação lista Neon, Supabase ou Mongo Atlas. A API usa a conexão direta do Neon (uma única instância de longa duração), com `connect_timeout` para o banco "acordar" do modo de espera.
- **Entrega 4 — testes:** Jest 29 com `jest.config.js`; a PokéAPI é simulada com `jest.spyOn(fetch)` nos testes E2E; o `.env.test` é carregado com o comando `dotenv run` do próprio pacote `dotenv`.
- **Entrega 4 — URL principal:** `GET /` redireciona para `/api/docs`.

---

# ⚠️ Limitações Conhecidas

- **Capturas simultâneas:** se duas capturas do mesmo treinador chegarem exatamente ao mesmo tempo quando ele tiver 5 Pokémons, ambas podem passar pela verificação do limite. A solução exigiria uma transação com bloqueio no banco de dados.
- **Mapeamentos `P2002` e `P2003` do Prisma:** estão implementados, mas normalmente não são acionados, pois os casos de uso verificam e-mail duplicado e existência do treinador antes de gravar.
- **Sem cache da PokéAPI:** cada busca e cada captura consultam a PokéAPI.
- **Troca de papel só no próximo login:** o papel fica gravado no token; quem for promovido precisa fazer login de novo.
- **Refresh token sem rota de renovação:** o refresh token é emitido e guardado no login, mas ainda não existe uma rota para trocá-lo por um novo access token (não exigida pela especificação).
- **Rate limit em memória:** os contadores ficam na memória do processo; reiniciar o servidor zera as contagens.
- **Render gratuito "dorme":** após 15 minutos sem uso, a primeira requisição pode levar cerca de 1 minuto.
- **Testes E2E fora do compose:** eles precisam de um PostgreSQL de testes acessível pela máquina (o banco do compose não expõe a porta); no CI, um PostgreSQL temporário é criado automaticamente.
- **Cobertura sem limite mínimo:** o relatório de cobertura é gerado, mas não há um percentual mínimo obrigatório no CI.

---

# 📚 Swagger / OpenAPI

A documentação é gerada automaticamente pelo `swagger-autogen` (OpenAPI 3.0) e disponibilizada pelo `swagger-ui-express` em:

```text
http://localhost:3333/api/docs
```

As rotas estão organizadas em cinco grupos: **Auth**, **Me**, **Pokemons**, **Pokedex** e **Trainers**. As rotas protegidas aparecem com um cadeado e podem ser testadas pelo botão **Authorize** (veja *Testando pelo Swagger*).

Em produção, a documentação está em [https://pokemanager-api-eowk.onrender.com/api/docs](https://pokemanager-api-eowk.onrender.com/api/docs).

---

# ✅ Qualidade do Código

```bash
npm run lint
```

```bash
npx tsc --noEmit
```

O TypeScript está configurado em modo estrito e utiliza aliases para acesso às camadas: `@domain/*`, `@application/*`, `@infrastructure/*` e `@main/*`.

---

# 🧪 Validação Manual

Os cenários abaixo foram validados manualmente pelo Swagger, pelo navegador e pelo terminal:

- persistência do catálogo após reiniciar o servidor;
- CRUD do catálogo com `201`, `200`, `204`, `404` e `409` (ID duplicado);
- validação Zod com `400` e lista de campos (`details`);
- busca na Pokédex com `200`, `404` (Pokémon inexistente), `400` (nome inválido) e `502` (sem conexão com a internet);
- cadastro de treinador com `201`, `409` (e-mail duplicado, inclusive em maiúsculas) e `400`;
- 6 capturas com `201` e a 7ª recusada com `409`;
- captura para treinador inexistente (`404`), com UUID inválido (`400`) e de Pokémon inexistente (`404`);
- listagem do time com 6 Pokémons, time vazio, treinador inexistente (`404`) e UUID inválido (`400`).

Na Entrega 3, foram validados também:

- register com `201` (sem hash na resposta), `409` (e-mail repetido), `400` (senha fraca) e `role` enviado pelo cliente ignorado; hash `$2b$08$` no banco;
- login com `200` (token e refresh token), `401` com a mesma mensagem para senha errada e e-mail inexistente, e `400` com e-mail inválido;
- rotas protegidas com `401` sem token, com token inválido e com prefixo diferente de `Bearer`;
- `POST /me/team/catch` usando o ID do token, com `409` na 7ª captura;
- `DELETE /me/team/:captureId` com `204` pelo dono, `403` por outro treinador, `404` e `400`;
- `PATCH /trainers/:id/role` com `200` (GYM_LEADER), `403` (TRAINER), `401`, `400` e `404`;
- cabeçalhos do Helmet, CORS com `403` para origem desconhecida e `429` após 5 tentativas de login;
- servidor recusando iniciar com `JWT_SECRET` curto.

Na Entrega 4, foram validados também:

- build de produção local (`npm run build` + `npm start`) com o Swagger usando o servidor relativo `/api/v1`;
- job de Docker do GitHub Actions verde: imagem multi-stage construída, compose no ar, Swagger respondendo e cadastro gravado no PostgreSQL do compose;
- deploy no Render com as 4 migrations aplicadas no Neon e, em produção, register, login, captura (com a PokéAPI real) e listagem do time pelo Swagger;
- 17 testes unitários e 9 testes E2E passando localmente e no CI (26 testes, com PostgreSQL temporário).

---

# 👤 Autor

Desenvolvido por **Davi Coutinho Rangel**.

Disciplina: **Tópicos Especiais em Engenharia de Software** — UFF.