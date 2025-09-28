import {ShadowPokemon} from "./shadowPokemon.interface";
import {ShadowPokemonModel} from "./shadowPokemon.model";

const save = async (shadowPokemon: ShadowPokemon): Promise<ShadowPokemon> => {
    return ShadowPokemonModel.findOneAndUpdate({
        id: shadowPokemon.id,
        region: shadowPokemon.region,
    }, {$set: {...shadowPokemon}}, {
        new: true,
        upsert: true,
    }).lean();
}


const findAll = async (): Promise<ShadowPokemon[]> => {
    return ShadowPokemonModel.find({}).sort({number: 1}).lean();
}

export const ShadowPokemonService = {
    save,
    findAll,
}
