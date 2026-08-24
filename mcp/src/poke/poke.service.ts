import { PokeCollectionApiClient } from './api.client.js';
import { Pokeball, Pokemon, PokemonForm, PokemonPokeballs } from './types.js';

export class PokeCollectionService {
    constructor(private readonly api = new PokeCollectionApiClient()) {}

    listPokemons(): Promise<Pokemon[]> {
        return this.api.get<Pokemon[]>('/api/pokes');
    }

    listPokeballs(): Promise<Pokeball[]> {
        return this.api.get<Pokeball[]>('/api/pokeballs');
    }

    listPokemonPokeballs(): Promise<PokemonPokeballs[]> {
        return this.api.get<PokemonPokeballs[]>('/api/pokemon-pokeballs');
    }

    listPokemonForms(): Promise<PokemonForm[]> {
        return this.api.get<PokemonForm[]>('/api/pokemon-forms?fields=name,pokemonName,-_id');
    }

    health(): Promise<{ ok: boolean; error?: string }> {
        return this.api.health();
    }
}
