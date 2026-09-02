export interface PlayableGame {
    key: string;
    name: string;
    versionGroup: string;
    pokedex: string;
    pokedexName: string;
    generation: number;
    entryCount: number;
}

export interface GameEncounter {
    version: string;
    location: string;
    locationSlug: string;
    method: string;
    minLevel: number;
    maxLevel: number;
    chance: number;
    conditions: string[];
}

export interface GameEvolutionSource {
    fromPokemonId: number;
    fromPokemonName: string;
    trigger: string;
    minLevel?: number | null;
    item?: string | null;
    heldItem?: string | null;
    timeOfDay?: string | null;
    location?: string | null;
    minHappiness?: number | null;
    minAffection?: number | null;
    minBeauty?: number | null;
    knownMove?: string | null;
    knownMoveType?: string | null;
    tradeSpecies?: string | null;
    gender?: number | null;
    needsOverworldRain?: boolean | null;
    needsSpecialRock?: boolean | null;
    minSteps?: number | null;
    turnUpsideDown?: boolean | null;
}

/**
 * Cómo se consigue un pokémon en una versión:
 * - `wild`: aparece salvaje.
 * - `evolution`: no aparece salvaje, pero su preevolución sí se consigue.
 * - `absent`: no está en el juego (en la práctica, sólo por intercambio).
 */
export type AvailabilitySource = 'wild' | 'evolution' | 'absent';

export interface GameAvailability {
    version: string;
    source: AvailabilitySource;
    location?: string;
    method?: string;
    evolvesFrom?: string;
}

export interface GameComparisonEntry {
    pokemonId: number;
    pokemonName: string;
    image: {
        normal?: string;
        shiny?: string;
    };
    /** Una entrada por juego comparado, en el mismo orden que `versions`. */
    availability: GameAvailability[];
}

export interface GameComparison {
    versions: PlayableGame[];
    entries: GameComparisonEntry[];
}

export interface GameDexEntry {
    _id: string;
    versionGroup: string;
    pokedex: string;
    entryNumber: number;
    pokemonId: number;
    pokemonName: string;
    image: {
        normal?: string;
        shiny?: string;
    };
    encounters: GameEncounter[];
    evolvesFrom?: GameEvolutionSource | null;
    caught: boolean;
}
