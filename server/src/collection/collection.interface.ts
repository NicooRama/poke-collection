import {PokemonVariant} from "../pokemon/pokemon.interface";

export interface PokemonFromCollection {
    userId: string;
    collectionId: string;
    id: number;
    region: string;
    variant: PokemonVariant
    quantity: number;
    observations: string[];
}

export interface Collection {
    name: string;
    userId: string;
    description: string;
    generation: number;
}
