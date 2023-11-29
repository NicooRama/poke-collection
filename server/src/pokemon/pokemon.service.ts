import {PokemonModel} from "./pokemon.model";
import {Pokemon} from "./pokemon.interface";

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

const groupByEvolutionBaseAggregation = (generation = 9, query) => {
    return [
        {
            $match: {
                generation: {$lte: generation},
            }
        },
        {
            $group: {
                _id: "$evolutionChainId",
                pokemons: {$push: "$$ROOT"}
            }
        },
        {
            $match: {
                pokemons: {
                     $elemMatch: query
                }
            }
        },
        {
            $sort: {
                _id: 1
            }
        },
    ]
}

const countGroupByEvolutionChain = async (generation = 9, options = {
    query: {},
}) => {
    const aggregation: any = [
        ...groupByEvolutionBaseAggregation(9, options.query),
        {
            $project: {
                _id: 1,
            }
        }
    ];

    const result = await PokemonModel.aggregate(aggregation).exec();
    return result.length;
}

const groupByEvolutionChain = async (generation = 9, options = {
    query: {},
    sort: {},
    skip: 0,
    limit: 100,
}): Promise<{ pokemons: Pokemon[] }[]> => {
    let {query, sort, skip, limit} = options;

    const aggregations: any = groupByEvolutionBaseAggregation(generation, query);

    skip = !isNaN(skip) ? skip : 0;
    aggregations.push({$skip: skip})

    if (!isNaN(limit)) {
        aggregations.push({$limit: limit})
    }

    aggregations.push(
        {
            $project: {
                _id: 0,
                pokemons: 1
            }
        })

    return await PokemonModel.aggregate(aggregations).exec();
}

export const PokemonService = {
    save,
    find,
    all,
    exists,
    groupByEvolutionChain,
    countGroupByEvolutionChain
}
