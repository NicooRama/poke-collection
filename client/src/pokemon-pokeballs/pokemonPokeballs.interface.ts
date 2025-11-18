export type PokemonGender = 'male' | 'female' | null;
export type PokemonVariant = 'normal' | 'shiny';

export interface PokemonPokeballs {
  _id?: string;
  pokemonId: number;
  gender?: PokemonGender;
  variant: PokemonVariant;
  formName?: string | null;
  pokeballKeys: string[];
}
