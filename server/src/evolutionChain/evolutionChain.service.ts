import {EvolutionChain} from "./evolutionChain.interface";
import {EvolutionChainModel} from "./evolutionChain.model";

const save = async (evolution: EvolutionChain) => {
    return new EvolutionChainModel(evolution).save();
};

const all = async (lastId: number): Promise<EvolutionChain[]> => {
    return EvolutionChainModel.find({id: {$lte: lastId}});
};

export const EvolutionChainService = {
    save,
    all,
}
