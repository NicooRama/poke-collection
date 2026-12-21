import { PokeCollectionApiClient } from './api.client.js';
import { EvolutionLineInCollection, GoHundoFamily, Pokeball, Pokemon, PokemonForm, PokemonPokeballs, UserCollection } from './types.js';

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

    /** Los 100% de la familia evolutiva de un pokémon en la colección de GO. */
    goHundoFamily(apiKey: string, lookup: { name?: string; key?: string }): Promise<GoHundoFamily> {
        const query = new URLSearchParams(lookup.key ? { key: lookup.key } : { name: lookup.name ?? '' });
        return this.api.get<GoHundoFamily>(`/api/go/collection/hundos?${query}`, { apiKey });
    }

    /** Marca el 100% de un pokémon de GO: `pending` lo vuelve a "me falta". */
    setGoHundoStatus(apiKey: string, pokemonKey: string, status: 'owned' | 'transfer' | 'pending'): Promise<unknown> {
        return this.api.send(
            'PATCH',
            `/api/go/collection/states/${encodeURIComponent(pokemonKey)}`,
            { slot: 'hundo', status },
            apiKey,
        );
    }

    health(): Promise<{ ok: boolean; error?: string }> {
        return this.api.health();
    }
}
