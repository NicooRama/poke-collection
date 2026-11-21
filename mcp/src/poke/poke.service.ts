import { PokeCollectionApiClient } from './api.client.js';
import { EvolutionLineInCollection, Pokeball, Pokemon, PokemonForm, PokemonPokeballs, UserCollection } from './types.js';

export class PokeCollectionService {
    constructor(private readonly api = new PokeCollectionApiClient()) {}

    listPokemons(): Promise<Pokemon[]> {
        return this.api.getAll<Pokemon>('/api/pokes');
    }

    listPokeballs(): Promise<Pokeball[]> {
        return this.api.getAll<Pokeball>('/api/pokeballs');
    }

    listPokemonPokeballs(): Promise<PokemonPokeballs[]> {
        return this.api.getAll<PokemonPokeballs>('/api/pokemon-pokeballs');
    }

    listPokemonForms(): Promise<PokemonForm[]> {
        return this.api.getAll<PokemonForm>('/api/pokemon-forms?fields=name,pokemonName,-_id');
    }

    /** Colecciones del usuario dueno de la api key. Proyectado a _id + name. */
    listUserCollections(apiKey: string): Promise<UserCollection[]> {
        return this.api.getAll<UserCollection>('/api/collections?fields=name', { apiKey });
    }

    /** Linea evolutiva de un pokemon dentro de una coleccion del usuario. */
    evolutionLineInCollection(apiKey: string, collectionId: string, name: string): Promise<EvolutionLineInCollection> {
        const query = new URLSearchParams({ name });
        return this.api.get<EvolutionLineInCollection>(
            `/api/collections/${encodeURIComponent(collectionId)}/evolution-line?${query}`,
            { apiKey },
        );
    }

    health(): Promise<{ ok: boolean; error?: string }> {
        return this.api.health();
    }
}
