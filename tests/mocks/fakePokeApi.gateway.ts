import {
  IPokeApiGateway,
  PokedexEntryDTO,
} from '@domain/gateways/pokeApi.gateway';

// Gateway falso: 3 Pokémons fixos, sem internet
const POKEDEX: PokedexEntryDTO[] = [
  {
    pokedexId: 25,
    name: 'pikachu',
    types: ['electric'],
    sprite: null,
    stats: {
      hp: 35,
      attack: 55,
      defense: 40,
      specialAttack: 50,
      specialDefense: 50,
      speed: 90,
    },
  },
  {
    pokedexId: 4,
    name: 'charmander',
    types: ['fire'],
    sprite: null,
    stats: {
      hp: 39,
      attack: 52,
      defense: 43,
      specialAttack: 60,
      specialDefense: 50,
      speed: 65,
    },
  },
  {
    pokedexId: 1,
    name: 'bulbasaur',
    types: ['grass', 'poison'],
    sprite: null,
    stats: {
      hp: 45,
      attack: 49,
      defense: 49,
      specialAttack: 65,
      specialDefense: 65,
      speed: 45,
    },
  },
];

export class FakePokeApiGateway implements IPokeApiGateway {
  async findByName(name: string): Promise<PokedexEntryDTO | null> {
    return POKEDEX.find((entry) => entry.name === name) ?? null;
  }
}
