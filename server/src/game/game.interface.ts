/** Una version concreta del juego (ej: sword, yellow). Es lo que elige el usuario. */
export interface GameVersion {
    key: string;
    name: string;
}

/**
 * Metadata de un version-group ya sincronizado. Solo existe un documento por
 * cada grupo que efectivamente trajo datos de encuentros, asi que el selector
 * del front se arma leyendo esta coleccion: si un juego no tiene datos en
 * PokeAPI (BDSP, Legends Arceus, Scarlet/Violet) nunca llega a persistirse.
 */
export interface Game {
    versionGroup: string;
    versions: GameVersion[];
    pokedex: string;
    pokedexName: string;
    generation: number;
    order: number;
    entryCount: number;
    encounterCount: number;
    lastSyncedAt: Date;
}

export interface GameEncounter {
    version: string;
    /** Nombre legible del area, derivado del slug de PokeAPI. */
    location: string;
    locationSlug: string;
    method: string;
    minLevel: number;
    maxLevel: number;
    chance: number;
    conditions: string[];
}

/**
 * Como se obtiene por evolucion, ya resuelto para este version-group: de la
 * lista de `evolution_details` de PokeAPI nos quedamos con la regla vigente
 * para este juego (ver resolveEvolutionDetail en el persistor).
 */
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
    /** version_group del que salio la regla, para poder mostrarlo/depurarlo. */
    fromVersionGroup?: string | null;
}

export interface GameDexEntry {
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
}

export interface GameProgress {
    userId: string;
    /** Version concreta: el progreso de Sword es distinto al de Shield. */
    version: string;
    pokemonId: number;
    caught: boolean;
    updatedAt?: Date;
}

/** Lo que devuelve el endpoint del pokedex: la entrada mas el progreso del usuario. */
export interface GameDexEntryWithProgress extends GameDexEntry {
    caught: boolean;
}
