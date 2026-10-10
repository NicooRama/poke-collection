import {Position, Status} from "../groups/group.interface";

export type PokemonVariant = 'normal' | 'shiny';
export interface PokemonFromCollection {
    _id: string;
    userId: string;
    collectionId: string;
    id: number;
    region: string;
    variant: PokemonVariant;
    variants: any;
    quantity: number;
    observations: string[];
    status: Status;
    gender: 'male' | 'female';
    form?: string;
    isFromGo: boolean;
    alpha: boolean;
}

export interface PokemonGroup {
    pokemons: Pokemon[];
}

export interface PokemonForm {
    name: string;
    url: string;
    image?: {
        normal: string;
        shiny: string;
    };
}

export interface PokedexEntry {
    entryNumber: number;
    pokedex: {
        name: string;
        url: string;
    };
}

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
    forms: PokemonForm[];
    form?: string;
    position: Position;
    status: string;
    pokedexNumbers?: PokedexEntry[];
}

export interface CollectionVariant {
    type: string;
    name: string;
    description: string;
}

export interface Collection {
    _id: string;
    name: string;
    userId: string;
    description: string;
    generation?: number;
    pokedexId?: number;
    /** Colección personalizada: los ids de los pokémon que eligió el usuario. */
    pokemonIds?: number[];
    type: 'normal' | 'dynamax' | 'shadow';
    /** Posición en el listado; la acomoda el usuario arrastrando las tarjetas. */
    order?: number;
    variants: CollectionVariant[];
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