import {ShadowPokemon} from "./shadowPokemon.interface";
import {ShadowPokemonModel} from "./shadowPokemon.model";

const save = async (shadowPokemon: ShadowPokemon): Promise<ShadowPokemon> => {
    return ShadowPokemonModel.findOneAndUpdate({
        number: shadowPokemon.id,
        region: shadowPokemon.region,
    }, {$set: {...shadowPokemon}}, {
        new: true,
        upsert: true,
    }).lean();
}

export const ShadowPokemonService = {
    save
}
