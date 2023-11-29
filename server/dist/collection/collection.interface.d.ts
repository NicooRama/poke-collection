import { PokemonVariant } from "../pokemon/pokemon.interface";
import { Status } from "../group/group.interface";
export interface PokemonFromCollection {
    userId: string;
    collectionId: string;
    id: number;
    region: string;
    variant: PokemonVariant;
    quantity: number;
    observations: string[];
    status: Status;
}
export interface Collection {
    name: string;
    userId: string;
    description: string;
    generation: number;
}
