"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PokemonService = void 0;
const pokemon_model_1 = require("./pokemon.model");
const save = async (pokemon) => {
    return new pokemon_model_1.PokemonModel(pokemon).save();
};
const exists = async (id) => {
    return await pokemon_model_1.PokemonModel.exists({ id });
};
const find = async (name) => {
    return await pokemon_model_1.PokemonModel.findOne({ name });
};
const all = async (generation = 9) => {
    return await pokemon_model_1.PokemonModel.find({ generation: { $lte: generation } }).lean().exec();
};
const groupByEvolutionBaseAggregation = (generation = 9, query) => {
    return [
        {
            $match: {
                generation: { $lte: generation },
            }
        },
        {
            $group: {
                _id: "$evolutionChainId",
                pokemons: { $push: "$$ROOT" }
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
    ];
};
const countGroupByEvolutionChain = async (generation = 9, options = {
    query: {},
}) => {
    const aggregation = [
        ...groupByEvolutionBaseAggregation(9, options.query),
        {
            $project: {
                _id: 1,
            }
        }
    ];
    const result = await pokemon_model_1.PokemonModel.aggregate(aggregation).exec();
    return result.length;
};
const groupByEvolutionChain = async (generation = 9, options = {
    query: {},
    sort: {},
    skip: 0,
    limit: 100,
}) => {
    let { query, sort, skip, limit } = options;
    const aggregations = groupByEvolutionBaseAggregation(generation, query);
    skip = !isNaN(skip) ? skip : 0;
    aggregations.push({ $skip: skip });
    if (!isNaN(limit)) {
        aggregations.push({ $limit: limit });
    }
    aggregations.push({
        $project: {
            _id: 0,
            pokemons: 1
        }
    });
    return await pokemon_model_1.PokemonModel.aggregate(aggregations).exec();
};
exports.PokemonService = {
    save,
    find,
    all,
    exists,
    groupByEvolutionChain,
    countGroupByEvolutionChain
};
//# sourceMappingURL=pokemon.service.js.map