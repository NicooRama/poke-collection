import {PokemonVariant} from "../pokemon/pokemon.interface";
import {Status} from "../group/group.interface";

export interface PokemonFromCollection {
    userId: string;
    collectionId: string;
    id: number;
    region: string;
    variant: PokemonVariant;
    variants: any;
    quantity: number;
    observations: string[];
    status: Status;
    gender: "male" | "female";
    form: string;
    isFromGo: boolean;
    alpha: boolean;
}

export interface CollectionVariant {
    type: string;
    name: string;
    description: string;
}

export interface Collection {
    name: string;
    userId: string;
    description: string;
    generation?: number;
    pokedexId?: number;
    /** Colección personalizada: los ids de los pokémon que eligió el usuario. */
    pokemonIds?: number[];
    type: 'normal' | 'dynamax' | 'shadow';
    /** Posicion en el listado, que el usuario acomoda arrastrando las tarjetas. */
    order?: number;
    variants: CollectionVariant[];
}
