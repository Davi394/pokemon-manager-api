import path from 'path';
import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    version: '3.0.0',
    title: 'PokéManager API',
    description:
      'API para gerenciamento de Pokémons desenvolvida na disciplina Tópicos Especiais em Engenharia de Software (UFF)',
  },
  // Servidor relativo: o Swagger chama a API no mesmo endereço em que foi aberto
  // (localhost, contêiner ou Render), sem endereço fixo
  servers: [{ url: '/api/v1', description: 'Servidor atual' }],
  consumes: ['application/json'],
  produces: ['application/json'],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  tags: [
    {
      name: 'Auth',
      description: 'Cadastro e autenticação de treinadores',
    },
    {
      name: 'Me',
      description: 'Time do treinador autenticado (requer token Bearer)',
    },
    {
      name: 'Pokemons',
      description: 'Catálogo local de Pokémons',
    },
    {
      name: 'Pokedex',
      description: 'Consulta à PokéAPI oficial',
    },
    {
      name: 'Trainers',
      description: 'Treinadores, capturas e times',
    },
  ],
  definitions: {
    Pokemon: {
      id: '25',
      name: 'Pikachu',
      type: 'Electric',
      hp: 35,
      attack: 55,
      defense: 40,
    },
    CreatePokemonDto: {
      $id: '25',
      $name: 'Pikachu',
      $type: 'Electric',
      $hp: 35,
      $attack: 55,
      $defense: 40,
    },
    ErrorResponse: {
      status: 'error',
      statusCode: 404,
      message: 'Pokémon não encontrado no catálogo.',
    },
  },
};

const outputFile = path.resolve(__dirname, 'swagger-output.json');

// Lemos os arquivos de rotas diretamente (o prefixo /api/v1 vem de servers)
const endpointsFiles = [
  path.resolve(__dirname, '../../infrastructure/http/routes/auth.routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/me.routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/pokemon.routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/pokedex.routes.ts'),
  path.resolve(__dirname, '../../infrastructure/http/routes/trainer.routes.ts'),
];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);
