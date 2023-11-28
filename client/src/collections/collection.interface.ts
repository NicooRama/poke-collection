export type PokemonVariant = 'normal' | 'shiny';
export interface PokemonFromCollection {
    _id: string;
    userId: string;
    collectionId: string;
    id: number;
    region: string;
    variant: PokemonVariant
    quantity: number;
    observations: string[];
}

export interface Collection {
    _id: string;
    name: string;
    userId: string;
    description: string;
    generation: number;
}
