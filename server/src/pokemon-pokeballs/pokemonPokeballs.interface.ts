export type PokemonGender = 'male' | 'female' | null;
export type PokemonVariant = 'normal' | 'shiny';

export interface PokemonPokeballs {
    pokemonId: number;
    gender?: PokemonGender;
    variant: PokemonVariant;
    formName?: string | null;
    pokeballKeys: string[]; // array of pokeball.key
}
