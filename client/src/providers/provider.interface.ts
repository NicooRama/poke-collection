export interface Provider {
    _id?: string,
    name: string,
    searchPage?: string,
    options: {
        pokemons?: {
            name: string;
            image: string;
        }[]
        link: string,
        price: number,
        country: string,
        favorite: boolean,
    }[]
}
