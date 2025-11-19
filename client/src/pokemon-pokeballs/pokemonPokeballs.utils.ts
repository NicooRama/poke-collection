import { PokemonPokeballs, PokemonVariant } from "./pokemonPokeballs.interface";

export const findPokemonPokeballs = (pokemonPokeballs: PokemonPokeballs[], pokemonId: number, variant: PokemonVariant) => {
    return pokemonPokeballs.find((pokemonPokeball) => pokemonPokeball.pokemonId == pokemonId && pokemonPokeball.variant == variant);
}