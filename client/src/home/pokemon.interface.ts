import {Provider} from "../providers/provider.interface";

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
