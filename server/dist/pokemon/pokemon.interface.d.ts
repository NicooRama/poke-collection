export declare type PokemonVariant = 'normal' | 'shiny';
export declare const regionTypes: string[];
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
    };
    region: string;
}
