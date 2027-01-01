/** Ver `server/src/go/collection/goCollection.model.ts`. */
export type GoPokemonKind = 'base' | 'female' | 'regional' | 'form';

export type GoRarity = 'legendary' | 'mythical' | 'ultraBeast';

export interface GoMega {
    key: string;
    name: string;
    image?: string;
    shinyImage?: string;
}

export interface GoPokemon {
    key: string;
    dexNr: number;
    formId: string;
    kind: GoPokemonKind;
    name: string;
    nameEs?: string;
    generation: number;
    region: string;
    types: string[];
    /** Falta en un catálogo sin resincronizar. */
    rarity?: GoRarity | null;
    image?: string;
    shinyImage?: string;
    pokemonId?: number;
    /** Cadena evolutiva: la comparten todos los de la línea. */
    familyId?: number;
    /** Las claves a las que evoluciona esta forma (VULPIX_ALOLA → NINETALES_ALOLA). */
    evolvesTo?: string[];
    order: number;
    megas: GoMega[];
    gmax?: { image?: string, shinyImage?: string } | null;
    dynamax: boolean;
    shadow: boolean;
    lucky: boolean;
}

export interface GoCostume {
    key: string;
    pokemonKey: string;
    dexNr: number;
    code: string;
    name: string;
    image?: string;
    shinyImage?: string;
}

export interface GoBackgroundEligible {
    pokemonKey: string;
    costumeKey?: string;
    label?: string;
    shiny: boolean;
    shadow: boolean;
    dynamax: boolean;
    evolveOnly: boolean;
}

export interface GoBackground {
    key: string;
    name: string;
    kind: 'location' | 'special';
    location?: string;
    period?: string;
    source?: string;
    image?: string;
    /** Fracción de abajo de la imagen que es una franja lisa (se recorta). */
    cropBottom?: number;
    eligible: GoBackgroundEligible[];
    /** Cargado a mano desde el backoffice: Bulbapedia no lo lista. */
    manual?: boolean;
    active?: boolean;
}

/** Lo que manda el backoffice para crear o editar un fondo manual. */
export interface GoBackgroundInput {
    name: string;
    kind: GoBackground['kind'];
    location?: string;
    period?: string;
    source?: string;
    /** Data URL de un archivo, URL http(s), o la URL actual para no cambiarla. */
    image: string;
    eligible: { pokemonKey: string, shiny: boolean }[];
    active: boolean;
}

export interface GoCatalogLastSync {
    status: 'running' | 'success' | 'error';
    startedAt: string;
    finishedAt?: string;
    counts?: Record<string, number>;
    warnings: number;
    error?: string;
}

export interface GoCatalog {
    pokemons: GoPokemon[];
    costumes: GoCostume[];
    backgrounds: GoBackground[];
    lastSync: GoCatalogLastSync | null;
}

/** `owned` = la tengo, `transfer` = en camino. Sin valor, me falta. */
export type GoSlotStatus = 'owned' | 'transfer';
export type GoSlotChange = GoSlotStatus | 'pending';

export interface GoCollectionState {
    pokemonKey: string;
    slots: Record<string, GoSlotStatus>;
}

/** pokemonKey → casilla → estado. */
export type GoStatesMap = Record<string, Record<string, GoSlotStatus>>;
