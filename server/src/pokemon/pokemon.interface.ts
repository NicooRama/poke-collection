export type PokemonVariant = 'normal' | 'shiny';

export enum RegionType {
    alola = 'alola',
    galar = 'galar',
    hisui = 'hisui',
    paldea = 'paldea',
    original = 'original'
}

export interface PokedexEntry {
    entryNumber: number;
    pokedex: {
        name: string;
        url: string;
    };
}

export const regionTypes = [
    RegionType.alola,
    RegionType.galar,
    RegionType.hisui,
    RegionType.paldea,
    RegionType.original,
];

export interface Pokemon {
    id: number;
    number: number;
    name: string;
    specieId: number;
    evolutionChainId: number;
    generation: number;
    image: {
        normal: string;
        shiny: string;
    },
    hasFemaleVariant: boolean;
    region: string;
    gender: 'male' | 'female';
    forms: {
        name: string;
        url: string;
    }[];
    isMega: boolean;
    isGigantamax: boolean;
    pokedexNumbers?: PokedexEntry[];
}

export interface EvolutionConditionItem {
    name: string;
    displayName?: string;
    url: string;
}

export interface EvolutionConditionItemWithImage extends EvolutionConditionItem {
    image: string;
}

export type EvolutionConditionType = 'level-up' | 'trade' | 'use-item' | 'shed' | 'spin' | 'tower-of-darkness' | 'tower-of-waters' | 'three-critical-hits' | 'take-damage' | 'other' | 'agile-style-move' | 'strong-style-move' | 'other-style-move' | 'recoil-damage';

export interface EvolutionCondition {
    pokemonId: number;
    ancestorPokemonName: string;
    type: EvolutionConditionType;
    item: EvolutionConditionItemWithImage,
    heldItem: EvolutionConditionItemWithImage,
    gender: number, //1 female, 2 male, 3 genderless
    level: number, //level to evolve - min-level
    happiness: number, //happiness to evolve - min-happiness
    needsRain: boolean,
    beauty: number, //beauty to evolve - min-beauty
    turnUpsideDown: boolean,
    timeOfDay: string, //day or night
    location: EvolutionConditionItem,
    partySpecies: EvolutionConditionItemWithImage, //it's a pokemon
    partyType: EvolutionConditionItem, //it's a type (dark, fighting, etc)
    tradeSpecies: EvolutionConditionItemWithImage, //it's a pokemon
    relativePhysicalStats: number, //-1 less, 0 same, 1 more. Maybe
    knowMove: EvolutionConditionItem,
    knowMoveType: EvolutionConditionItem,
}

