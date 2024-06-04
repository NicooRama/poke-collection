export type PokemonVariant = 'normal' | 'shiny';
export declare enum RegionType {
    alola = "alola",
    galar = "galar",
    hisui = "hisui",
    paldea = "paldea",
    original = "original"
}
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
