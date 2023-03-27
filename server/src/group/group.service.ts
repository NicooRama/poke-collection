import {GroupModel} from "./group.model"

const all = async () => {
    return await GroupModel.find({userId: {$exists: false}}).lean().exec();
}

const findUntilGeneration = async (generationNumber: number) => {
    return await GroupModel.aggregate([
        {$match: {userId: {$exists: false}}},
        {$match: {'pokemons.generation.number': {$lte: generationNumber}}},
        {$unwind: '$pokemons'},
        {$match: {'pokemons.generation.number': {$lte: generationNumber}}},
        {
            $group: {
                _id: '$_id',
                order: {$first: '$order'},
                userId: {$first: '$userId'},
                pokemons: {$push: '$pokemons'},
                providers: {$first: '$providers'},
            },
        },
        {$sort: {order: 1}},
    ])
}

export const GroupService = {
    all,
    findUntilGeneration
}
