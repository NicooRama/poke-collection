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
//Buscar la version solo con pokes por las dudas y dejarla aca, mover esta a servicio de coleccion
const groupByEvolutionBaseAggregation = (userId, collectionId, generation = 9, query) => {
    const normalizedQuery = { ...query };
    delete normalizedQuery.status;
    delete normalizedQuery.variant;
    const aggregation = [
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
                    $elemMatch: normalizedQuery
                }
            }
        },
        {
            $sort: {
                _id: 1
            }
        },
    ];
    if (!query.status) {
        return aggregation;
    }
    aggregation.push({
        $unwind: "$pokemons", // Deshacer el array para que podamos usar $lookup en cada Pokémon
    }, {
        $lookup: {
            from: "pokesCollected",
            let: { pokemonId: "$pokemons.id" },
            pipeline: [
                {
                    $match: {
                        $expr: {
                            $eq: ["$id", "$$pokemonId"],
                        },
                        variant: query.variant,
                        userId: userId,
                        collectionId: collectionId,
                        // Puedes agregar más condiciones de filtro aquí según tus necesidades
                    },
                },
            ],
            as: "pokemons.collected", // Crear un nuevo campo 'collected' dentro de cada Pokémon
        },
    }, {
        $addFields: {
            'collected': {
                $arrayElemAt: ['$pokemons.collected', 0]
            }
        }
    }, {
        $addFields: {
            "pokemons.status": {
                $ifNull: ["$collected.status", 'pending']
            },
        }
    }, {
        $group: {
            _id: "$_id",
            pokemons: {
                $push: "$pokemons",
            }, // Volver a agrupar los Pokémon en un array
        },
    }, {
        $sort: {
            _id: 1
        }
    }, {
        $match: {
            'pokemons.status': query.status
        }
    });
    return aggregation;
};
const countGroupByEvolutionChain = async (userId, collectionId, generation = 9, options = {
    query: {},
}) => {
    const aggregation = [
        ...groupByEvolutionBaseAggregation(userId, collectionId, generation, options.query),
        {
            $project: {
                _id: 1,
            }
        }
    ];
    const result = await pokemon_model_1.PokemonModel.aggregate(aggregation).exec();
    return result.length;
};
const groupByEvolutionChain = async (userId, collectionId, generation = 9, options = {
    query: {},
    sort: {},
    skip: 0,
    limit: 100,
}) => {
    let { query, sort, skip, limit } = options;
    const aggregations = groupByEvolutionBaseAggregation(userId, collectionId, generation, query);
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
const getEvolutionChainIds = async (userId, collectionId, generation = 9, options = {
    query: {},
}) => {
    const aggregations = groupByEvolutionBaseAggregation(userId, collectionId, generation, options.query);
    aggregations.push({ $limit: 5000 }, {
        $unwind: "$pokemons", // Deshacer el array para que podamos usar $lookup en cada Pokémon
    }, {
        $addFields: {
            'id': '$$ROOT.pokemons.id'
        }
    }, { "$group": { "_id": null, ids: { $push: "$$ROOT.pokemons.id" } } }, {
        $project: {
            _id: 0,
            ids: 1,
        }
    });
    const result = await pokemon_model_1.PokemonModel.aggregate(aggregations).exec();
    return result[0]?.ids;
};
exports.PokemonService = {
    save,
    find,
    all,
    exists,
    groupByEvolutionChain,
    countGroupByEvolutionChain,
    getEvolutionChainIds
};
//# sourceMappingURL=pokemon.service.js.map