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
