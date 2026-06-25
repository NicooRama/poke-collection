import {Provider} from "../providers/provider.interface";

export type Position = 'unique' | 'first' | 'last' | 'middle';
export type Status = 'owned' | 'shipped' | 'pending' | 'perfect';
export const statusList = ['owned', 'shipped', 'pending', 'perfect'];
export const typeList = ['isBootLeg', 'isOriginal', 'isVintage', 'withBox'];

/**
 * A figure variant as delivered by the API: catalog data (name, images, code)
 * comes from the `tomyVariants` collection and is read-only on the client; only
 * `status` is editable and persisted per figure (keyed by `variantId`).
 */
export interface Variant {
    variantId: string;
    name: string;
    images: string[];
    code?: string;
    status: Status;
}

export interface PokemonFigure {
    name: string;
    id: number;
    image: string;
    position: Position;
    isBootLeg: boolean;
    isOriginal: boolean;
    isVintage: boolean;
    withBox: boolean;
    status: 'owned' | 'shipped' | 'pending' | 'perfect'
    providers: Provider[];
    variants: Variant[];
}

export interface Summary {
    total: number;
    owned: number;
    shipped: number;
    pending: number;
    perfect: number;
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
