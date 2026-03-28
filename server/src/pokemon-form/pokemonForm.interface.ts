export interface PokemonForm {
    id: number;
    name: string;
    pokemonId: number;
    pokemonName: string;
    order: number;
    image: {
        normal: string;
        shiny: string;
    };
}
