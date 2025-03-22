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
}

export interface PokemonGroup {
    pokemons: Pokemon[];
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
    forms: {
        name: string;
        url: string;
    }[];
    position: Position;
    status: string;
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
    generation: number;
    variants: CollectionVariant[];
}
