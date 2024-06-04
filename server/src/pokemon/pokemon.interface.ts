export type PokemonVariant = 'normal' | 'shiny';

export enum RegionType {
    alola = 'alola',
    galar = 'galar',
    hisui = 'hisui',
    paldea = 'paldea',
    original = 'original'
}

export const regionTypes = [
    'alola',
    'galar',
    'hisui',
    'paldea',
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
    region: string;
    // regions: {
    //     id: number;
    //     number: number;
    //     specieId: number;
    //     generation: number;
    //     image: {
    //         normal: string;
    //         shiny: string;
    //     },
    // }[]
}
