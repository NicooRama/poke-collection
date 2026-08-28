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

/** Coleccion del usuario, proyectada a lo minimo para no inflar el contexto. */
export interface UserCollection {
    _id: string;
    name: string;
}

/** Estado de un pokemon dentro de una coleccion (null si no esta cargado). */
export interface CollectedStatus {
    status?: string;
    quantity?: number;
    variant?: string;
    gender?: string;
    form?: string;
    region?: string;
    observations?: string[];
    variants?: Record<string, unknown>;
    isFromGo?: boolean;
    alpha?: boolean;
}

export interface PokemonInCollection extends Pokemon {
    collected: CollectedStatus | null;
}

/** Variante que la colección trackea (ej: shadow, purified, home, lucky). */
export interface CollectionVariant {
    type: string;
    name: string;
}

export interface CollectionSummary {
    _id: string;
    name: string;
    type?: string;
    /** Las únicas variantes válidas para esta colección. */
    variants: CollectionVariant[];
}

export interface EvolutionLineInCollection {
    collection: CollectionSummary;
    evolutionChainId: number | null;
    pokemons: PokemonInCollection[];
}
