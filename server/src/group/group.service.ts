import {GroupModel} from "./group.model"

const all = async () => {
    return await GroupModel.find({userId: {$exists: false}}).lean().exec();
}

const findUntilGeneration = async (generationNumber: number) => {
    return await GroupModel.find({
        userId: {$exists: false},
        pokemons : { $elemMatch: {  'generation.number' : { $lte: generationNumber } } }
    }).lean().exec();
}

export const GroupService = {
    all,
    findUntilGeneration
}
