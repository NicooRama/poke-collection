export type Position = 'unique' | 'first' | 'last' | 'middle';
export type Status = 'owned' | 'shipped' | 'pending';
export const statusList = ['owned', 'shipped', 'pending'];

export interface Group {
    _id?: string;
    pokemons: {
        name: string;
        image: string;
        isBootLeg: boolean;
        isOriginal: boolean;
        isVintage: boolean;
        withBox: boolean;
        status: 'owned' | 'shipped' | 'pending'
        providers: Provider[];
    }[];
    providers: Provider[]
}

export interface Option {
    pokemons?: {
        name: string;
        image: string;
    }[]
    link: string,
    price: number,
    country: string,
    favorite: boolean,
}

export interface Provider {
    name: string,
    searchPage?: string,
    options: Option[]
}

export interface Pokemon {
    name: string;
    image: string;
    position: Position;
    status: Status;
    isBootLeg: boolean;
    isOriginal: boolean;
    isVintage: boolean;
    withBox: boolean;
    providers: Provider[];
}
