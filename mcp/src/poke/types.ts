export type PokemonVariant = 'normal' | 'shiny';
export type PokemonGender = 'male' | 'female' | null;

export interface Pokeball {
    name: string;
    key: string;
    image?: string;
}

export interface PokemonPokeballs {
    _id?: string;
    pokemonId: number;
    gender?: PokemonGender;
    region?: string | null;
    variant: PokemonVariant;
    formName?: string | null;
    pokeballKeys: string[];
}

export interface PokemonForm {
    name: string;
    pokemonName?: string;
    url?: string;
}

export interface PokedexEntry {
    entryNumber: number;
    pokedex: { name: string; url: string };
}

export interface Pokemon {
    id: number;
    number: number;
    name: string;
    specieId: number;
    evolutionChainId: number;
    generation: number;
    image: { normal?: string; shiny?: string };
    hasFemaleVariant: boolean;
    region?: string | null;
    gender: 'male' | 'female';
    forms: PokemonForm[];
    isMega: boolean;
    isGigantamax: boolean;
    pokedexNumbers?: PokedexEntry[];
}

/** Respuesta enriquecida: datos del pokémon + las pokébolas resueltas del catálogo. */
export interface PokemonPokeballsResponse {
    name: string;
    number: number;
    gender?: PokemonGender;
    variant: PokemonVariant;
    form: string;
    region?: string | null;
    image: string;
    pokeballs: Pokeball[];
}
