import { PokemonModel } from "./pokemon.model";

const save = async (pokemon: any) => {
    return new PokemonModel(pokemon).save();
};

const find = async (name: string) => {
    return await PokemonModel.findOne({name});
};

const all = async (generation: number) => {
    return await PokemonModel.find({'generation.number': {$lte: generation}}).lean().exec();
}

export const PokemonService = {
    save,
    find,
    all,
}
