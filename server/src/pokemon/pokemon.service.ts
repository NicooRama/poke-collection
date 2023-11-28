import {PokemonModel} from "./pokemon.model";

const save = async (pokemon: any) => {
    return new PokemonModel(pokemon).save();
};

const exists = async (id: string | number) => {
    return await PokemonModel.exists({id});
}

const find = async (name: string) => {
    return await PokemonModel.findOne({name});
};

const all = async (generation = 9) => {
    return await PokemonModel.find({generation: {$lte: generation}}).lean().exec();
}

const agroupByEvolutionChain = async (generation = 9) => {
    return await PokemonModel.aggregate([
        {
            $match: {
                generation: {$lte: generation}
            }
        },
        {
            $group: {
                _id: "$evolutionChainId",
                pokemons: {$push: "$$ROOT"}
            }
        },
        {
            $sort: {
                _id: 1
            }
        },
        {
            $project: {
                _id: 0,
                pokemons: 1
            }
        }
    ]).exec();
}

export const PokemonService = {
    save,
    find,
    all,
    exists
}
