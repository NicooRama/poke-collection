import {Provider} from "../providers/provider.interface";

export type Position = 'unique' | 'first' | 'last' | 'middle';
export type Status = 'owned' | 'shipped' | 'pending';
export const statusList = ['owned', 'shipped', 'pending'];
export const typeList = ['isBootLeg', 'isOriginal', 'isVintage', 'withBox'];

export interface PokemonFigure {
    name: string;
    id: number;
    image: string;
    position: Position;
    isBootLeg: boolean;
    isOriginal: boolean;
    isVintage: boolean;
    withBox: boolean;
    status: 'owned' | 'shipped' | 'pending'
    providers: Provider[];
}

export interface Summary {
    total: number;
    owned: number;
    shipped: number;
    pending: number;
    isBootLeg: number;
    isOriginal: number;
    isVintage: number;
    withBox: number;
}

export interface Group {
    _id?: string;
    pokemons: PokemonFigure[];
    providers: Provider[]
}
