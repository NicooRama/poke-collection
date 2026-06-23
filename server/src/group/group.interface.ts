import { Provider } from "../provider/provider.interface";

export enum Status {
    owned = 'owned',
    shipped = 'shipped',
    pending = 'pending',
    perfect = 'perfect',
}
export interface Variant {
    name: string;
    images: string[];
    code?: string;
    status: Status;
}

export interface Group {
    order: number,
    userId: string,
    pokemons: {
        name: string;
        image: string;
        isBootLeg: boolean;
        isOriginal: boolean;
        isVintage: boolean;
        withBox: boolean;
        status: Status
        providers: Provider[];
        variants: Variant[];
    }[];
    providers: Provider[]
}
