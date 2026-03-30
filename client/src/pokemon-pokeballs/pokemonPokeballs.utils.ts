import { PokemonPokeballs, PokemonVariant } from "./pokemonPokeballs.interface";

export const findPokemonPokeballs = (pokemonPokeballs: PokemonPokeballs[], pokemonId: number, variant: PokemonVariant, formName?: string | null) => {
    if (formName) {
        return pokemonPokeballs.find((pokemonPokeball) =>
            pokemonPokeball.pokemonId == pokemonId
            && pokemonPokeball.variant == variant
            && pokemonPokeball.formName == formName
        );
    }
    return pokemonPokeballs.find((pokemonPokeball) =>
        pokemonPokeball.pokemonId == pokemonId
        && pokemonPokeball.variant == variant
    );
}