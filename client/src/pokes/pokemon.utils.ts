import {Pokemon} from "../collections/collection.interface";
import {PokemonFigure} from "../groups/group.interface";

export const getPokemonImage = (pokemon: PokemonFigure | Pokemon, variant = 'normal') => {
    if(pokemon.image && pokemon.image[variant]) {
        return pokemon.image[variant]
    }
    return pokemon.image
}
