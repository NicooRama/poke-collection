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
// Reutilizar statements, antes hacer tests unitarios
const pokeCollectedLookupAggregation = (variant, userId, collectionId, prefix = '') => {
    return {
        $lookup: {
            from: "pokesCollected",
            let: { pokemonId: `$${prefix}id` },
            pipeline: [
                {
                    $match: {
                        $expr: {
                            $eq: ["$id", "$$pokemonId"],
                        },
                        userId: userId,
                        collectionId: collectionId,
                        variant: variant,
                    },
                },
            ],
            as: `${prefix}collected`,
        },
    };
};
const getFirstPokeCollectedElementAggregation = (prefix = '') => {
    return {
        $addFields: {
            'collected': {
                $arrayElemAt: [`$${prefix}collected`, 0],
            },
        },
    };
};
const addDefaultStatusAggregation = (status, prefix = '') => {
    if (!status)
        return undefined;
    return {
        $addFields: {
            [`${prefix}status`]: {
                $ifNull: [`$collected.status`, 'pending']
            },
        },
    };
};
const addSortBySpecieIdAggregation = (prefix = '') => {
    return {
        $sort: {
            [`${prefix}specieId`]: 1
        }
    };
};
const sortBy_IdAggregation = () => {
    return {
        $sort: {
            _id: 1
        }
    };
};
const matchStatusAggregation = (status, prefix = '') => {
    if (!status)
        return undefined;
    return {
        $match: {
            [`${prefix}status`]: status
        }
    };
};
const matchVariantsAggregation = (query, prefix = '') => {
    if (!query)
        return undefined;
    const variantQueryKeys = Object.keys(query).filter(k => k.startsWith('variants'));
    if (variantQueryKeys.length === 0)
        return undefined;
    const variants = variantQueryKeys.map(key => {
        const status = query[key];
        if (status === 'pending') {
            return {
                '$or': [
                    { [`${prefix}collected.${key}`]: status },
                    { [`${prefix}collected.${key}`]: { $exists: false } }
                ]
            };
        }
        return {
            [`${prefix}collected.${key}`]: query[key]
        };
    });
    return {
        $match: {
            $or: variants
        }
    };
};
const matchObservationsAggregation = (observations, prefix = '') => {
    if (!observations)
        return undefined;
    return {
        $match: {
            [`${prefix}collected.observations`]: observations
        }
    };
};
const matchGenerationAggregation = (generation, query = {}) => {
    return {
        $match: {
            generation: { $lte: generation },
            ...query
        }
    };
};
const matchPokemonsByQueryAggregation = (query) => {
    return {
        $match: {
            pokemons: {
                $elemMatch: query
            }
        }
    };
};
const groupByEvolutionChainIdAggregation = () => {
    return {
        $group: {
            _id: "$evolutionChainId",
            pokemons: { $push: "$$ROOT" }
        }
    };
};
const unwindPokemonsAggregation = () => {
    return {
        $unwind: "$pokemons"
    };
};
const groupBy_idAggregation = () => {
    return {
        $group: {
            _id: "$_id",
            pokemons: {
                $push: "$pokemons",
            }, // Volver a agrupar los Pokémon en un array
        },
    };
};
const removeCollectedProjectionAggregation = () => {
    return {
        $project: {
            collected: 0
        }
    };
};
const projectBy_IdAggregation = () => {
    return {
        $project: {
            _id: 1
        }
    };
};
const groupBySpecieIdAggregation = () => {
    return {
        $group: {
            _id: "$specieId",
            pokemons: { $push: "$$ROOT" }
        }
    };
};
const groupByIdsBySpecieId = () => {
    return { "$group": { "_id": null, ids: { $push: "$$ROOT.pokemons.specieId" } } };
};
const onlyProjectPokemonsAggregation = () => {
    return {
        $project: {
            _id: 0,
            pokemons: 1
        }
    };
};
const onlyProjectIdsAggregation = () => {
    return {
        $project: {
            _id: 0,
            ids: 1
        }
    };
};
const allWithStatusBaseAggregation = (userId, collectionId, generation = 9, query) => {
    const normalizedQuery = getNormalizedQuery(query);
    const pokeCollectedQuery = getPokeCollectedQuery(query);
    const aggregation = [
        matchGenerationAggregation(generation, normalizedQuery),
        addSortBySpecieIdAggregation(),
        pokeCollectedLookupAggregation(query.variant, userId, collectionId),
        getFirstPokeCollectedElementAggregation(),
        addDefaultStatusAggregation(query.status),
        matchObservationsAggregation(query.observations),
        matchVariantsAggregation(pokeCollectedQuery),
        addSortBySpecieIdAggregation(),
        matchStatusAggregation(query.status),
        removeCollectedProjectionAggregation(),
    ].filter(s => !!s);
    return aggregation;
};
const getNormalizedQuery = (query) => {
    const normalizedQuery = { ...query };
    const keysToDelete = ['status', 'variant', 'observations', 'variants'];
    Object.keys(query).forEach(key => {
        keysToDelete.forEach(keyToDelete => {
            if (key === keyToDelete || key.startsWith(keyToDelete)) {
                delete normalizedQuery[key];
            }
        });
    });
    return normalizedQuery;
};
const getPokeCollectedQuery = (query) => {
    const pokeCollectedQuery = {};
    Object.keys(query).forEach(key => {
        if (key.startsWith('variants')) {
            pokeCollectedQuery[key] = query[key];
        }
    });
    return pokeCollectedQuery;
};
//Buscar la version solo con pokes por las dudas y dejarla aca, mover esta a servicio de coleccion
const groupByEvolutionBaseAggregation = (userId, collectionId, generation = 9, query) => {
    const normalizedQuery = getNormalizedQuery(query);
    const pokeCollectedQuery = getPokeCollectedQuery(query);
    const aggregation = [
        matchGenerationAggregation(generation),
        groupByEvolutionChainIdAggregation(),
        matchPokemonsByQueryAggregation(normalizedQuery),
        sortBy_IdAggregation(),
        unwindPokemonsAggregation(),
        pokeCollectedLookupAggregation(query.variant, userId, collectionId, 'pokemons.'),
        getFirstPokeCollectedElementAggregation('pokemons.'),
        addDefaultStatusAggregation(query.status, 'pokemons.'),
        groupBy_idAggregation(),
        matchObservationsAggregation(query.observations, 'pokemons.'),
        matchVariantsAggregation(pokeCollectedQuery, 'pokemons.'),
        sortBy_IdAggregation(),
        matchStatusAggregation(query.status, 'pokemons.'),
    ].filter(s => !!s);
    return aggregation;
};
const countAllByPokedex = async (userId, collectionId, generation = 9, options = {
    query: {},
}) => {
    const aggregation = [
        ...allWithStatusBaseAggregation(userId, collectionId, generation, options.query),
        projectBy_IdAggregation(),
    ];
    const result = await pokemon_model_1.PokemonModel.aggregate(aggregation).exec();
    return result.length;
};
const countGroupByEvolutionChain = async (userId, collectionId, generation = 9, options = {
    query: {},
}) => {
    const aggregation = [
        ...groupByEvolutionBaseAggregation(userId, collectionId, generation, options.query),
        projectBy_IdAggregation(),
    ];
    const result = await pokemon_model_1.PokemonModel.aggregate(aggregation).exec();
    return result.length;
};
const allByPokedex = async (userId, collectionId, generation = 9, options = {
    query: {},
    sort: {},
    skip: 0,
    limit: 100,
}) => {
    let { query, sort, skip, limit } = options;
    const aggregations = allWithStatusBaseAggregation(userId, collectionId, generation, query);
    skip = !isNaN(skip) ? skip : 0;
    aggregations.push({ $skip: skip });
    if (!isNaN(limit)) {
        aggregations.push({ $limit: limit });
    }
    aggregations.push(groupBySpecieIdAggregation(), sortBy_IdAggregation());
    return await pokemon_model_1.PokemonModel.aggregate(aggregations).exec();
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
    aggregations.push(onlyProjectPokemonsAggregation());
    return await pokemon_model_1.PokemonModel.aggregate(aggregations).exec();
};
const getEvolutionChainIds = async (userId, collectionId, generation = 9, options = {
    query: {},
}) => {
    const aggregations = groupByEvolutionBaseAggregation(userId, collectionId, generation, options.query);
    aggregations.push({ $limit: 5000 }, unwindPokemonsAggregation(), groupByIdsBySpecieId(), onlyProjectIdsAggregation());
    const result = await pokemon_model_1.PokemonModel.aggregate(aggregations).exec();
    return result[0]?.ids?.filter(id => !!id) || [];
};
exports.PokemonService = {
    save,
    find,
    all,
    exists,
    allByPokedex,
    countAllByPokedex,
    groupByEvolutionChain,
    countGroupByEvolutionChain,
    getEvolutionChainIds
};
//# sourceMappingURL=pokemon.service.js.map