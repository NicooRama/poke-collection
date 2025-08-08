import {DynamaxPokemon} from "./dynamaxPokemon.interface";
import {DynamaxPokemonModel} from "./dynamaxPokemon.model";

const save = async (dynamaxPokemon: DynamaxPokemon): Promise<DynamaxPokemon> => {
    return DynamaxPokemonModel.findOneAndUpdate({
        id: dynamaxPokemon.id,
        region: dynamaxPokemon.region,
        type: dynamaxPokemon.type,
    }, {$set: {...dynamaxPokemon}}, {
        new: true,
        upsert: true,
    }).lean();
}

const findByType = async (type: 'dynamax' | 'gigantamax'): Promise<DynamaxPokemon[]> => {
    return DynamaxPokemonModel.find({ type }).lean();
}

const findAll = async (): Promise<DynamaxPokemon[]> => {
    return DynamaxPokemonModel.find({}).sort({number: 1}).lean();
}

export const DynamaxPokemonService = {
    save,
    findByType,
    findAll,
} 