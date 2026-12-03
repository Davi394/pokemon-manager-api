// Resposta (parcial) da PokéAPI para o pikachu: os testes não dependem da internet
const PIKACHU_RESPONSE = {
  id: 25,
  name: 'pikachu',
  types: [{ slot: 1, type: { name: 'electric' } }],
  stats: [
    { base_stat: 35, stat: { name: 'hp' } },
    { base_stat: 55, stat: { name: 'attack' } },
    { base_stat: 40, stat: { name: 'defense' } },
    { base_stat: 50, stat: { name: 'special-attack' } },
    { base_stat: 50, stat: { name: 'special-defense' } },
    { base_stat: 90, stat: { name: 'speed' } },
  ],
  sprites: { front_default: 'https://example.com/pikachu.png' },
};

// Troca o fetch global por uma resposta fixa durante o teste (papel do nock).
// Cria uma Response nova a cada chamada, porque o corpo de uma Response só pode ser lido uma vez.
export function mockPokeApiPikachu(): jest.SpyInstance {
  return jest.spyOn(global, 'fetch').mockImplementation(
    async () =>
      new Response(JSON.stringify(PIKACHU_RESPONSE), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
  );
}
