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

// Reutilizar statements, antes hacer tests unitarios

const allWithStatusBaseAggregation = (
    userId: string,
    collectionId: string,
    generation = 9,
    query
) => {
    const normalizedQuery = {...query};
    delete normalizedQuery.status;
    delete normalizedQuery.variant;

    const aggregation: any =
        [
            {
                $match: {
                    generation: {$lte: generation},
                    ...normalizedQuery
                }
            },
            {
                $sort: {
                    specieId: 1
                }
            },
        ]

    if (!query.status) {
        return aggregation;
    }

    aggregation.push(
        {
            $lookup: {
                from: "pokesCollected",
                let: {pokemonId: "$id"},
                pipeline: [
                    {
                        $match: {
                            $expr: {
                                $eq: ["$id", "$$pokemonId"],
                            },
                            variant: query.variant,
                            userId: userId,
                            collectionId: collectionId,
                        },
                    },
                ],
                as: "collected", // Crear un nuevo campo 'collected' dentro de cada Pokémon
            },
        },
        {
            $addFields: {
                'collected': {
                    $arrayElemAt: ['$collected', 0]
                }
            }
        },
        {
            $addFields: {
                "status": {
                    $ifNull: ["$collected.status", 'pending']
                },
            }
        },
        {
            $sort: {
                specieId: 1
            }
        },
        {
            $match: {
                'status': query.status
            }
        },
        {
            $project: {
                collected: 0
            }
        }
    )

    return aggregation;
}

//Buscar la version solo con pokes por las dudas y dejarla aca, mover esta a servicio de coleccion
const groupByEvolutionBaseAggregation = (
    userId: string,
    collectionId: string,
    generation = 9,
    query
) => {
    const normalizedQuery = {...query};
    delete normalizedQuery.status;
    delete normalizedQuery.variant;
    delete normalizedQuery.observations;

    const aggregation: any =
        [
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
                        $elemMatch: normalizedQuery
                    }
                }
            },
            {
                $sort: {
                    _id: 1
                }
            },
            {
                $unwind: "$pokemons", // Deshacer el array para que podamos usar $lookup en cada Pokémon
            },
            {
                $lookup: {
                    from: "pokesCollected",
                    let: {pokemonId: "$pokemons.id"},
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $eq: ["$id", "$$pokemonId"],
                                },
                                observations: query.observations,
                                variant: query.variant,
                                userId: userId,
                                collectionId: collectionId,
                                // Puedes agregar más condiciones de filtro aquí según tus necesidades
                            },
                        },
                    ],
                    as: "pokemons.collected", // Crear un nuevo campo 'collected' dentro de cada Pokémon
                },
            },
            {
                $addFields: {
                    'collected': {
                        $arrayElemAt: ['$pokemons.collected', 0]
                    }
                }
            },
            query.status ? {
                $addFields: {
                    "pokemons.status": {
                        $ifNull: ["$collected.status", 'pending']
                    },
                }
            } : undefined,
            {
                $group: {
                    _id: "$_id",
                    pokemons: {
                        $push: "$pokemons",
                    }, // Volver a agrupar los Pokémon en un array
                },
            },
            query.observations ? {
                $match: {
                    'pokemons.collected.observations': query.observations
                }
            }: undefined,
            {
                $sort: {
                    _id: 1
                }
            },
            query.status ? {
                $match: {
                    'pokemons.status': query.status
                }
            } : undefined
        ].filter(s => !!s)

    return aggregation;
}

const countAllByPokedex = async (userId: string, collectionId: string, generation = 9, options = {
    query: {},
}) => {
    const aggregation: any = [
        ...allWithStatusBaseAggregation(userId, collectionId, generation, options.query),
        {
            $project: {
                _id: 1,
            }
        }
    ];

    const result = await PokemonModel.aggregate(aggregation).exec();
    return result.length;
}

const countGroupByEvolutionChain = async (userId: string, collectionId: string, generation = 9, options = {
    query: {},
}) => {
    const aggregation: any = [
        ...groupByEvolutionBaseAggregation(userId, collectionId, generation, options.query),
        {
            $project: {
                _id: 1,
            }
        }
    ];

    const result = await PokemonModel.aggregate(aggregation).exec();
    return result.length;
}

const allByPokedex = async (
    userId: string,
    collectionId: string,
    generation = 9,
    options = {
        query: {},
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<{ pokemons: Pokemon[] }[]> => {
    let {query, sort, skip, limit} = options;

    const aggregations: any = allWithStatusBaseAggregation(userId, collectionId, generation, query)

    skip = !isNaN(skip) ? skip : 0;
    aggregations.push({$skip: skip})

    if (!isNaN(limit)) {
        aggregations.push({$limit: limit})
    }

    aggregations.push(
        {"$group": {"_id": "$specieId", pokemons: {$push: "$$ROOT"}}},
        {
            $sort: {
                _id: 1
            }
        },
    )

    return await PokemonModel.aggregate(aggregations).exec();
};

const groupByEvolutionChain = async (
    userId: string,
    collectionId: string,
    generation = 9,
    options = {
        query: {},
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<{ pokemons: Pokemon[] }[]> => {
    let {query, sort, skip, limit} = options;

    const aggregations: any = groupByEvolutionBaseAggregation(userId, collectionId, generation, query)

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

const getEvolutionChainIds = async (
    userId: string,
    collectionId: string,
    generation = 9,
    options = {
        query: {},
    }): Promise<string[]> => {
    const aggregations: any = groupByEvolutionBaseAggregation(userId, collectionId, generation, options.query)
    aggregations.push(
        {$limit: 5000},
        {
            $unwind: "$pokemons", // Deshacer el array para que podamos usar $lookup en cada Pokémon
        },
        {"$group": {"_id": null, ids: {$push: "$$ROOT.pokemons.specieId"}}},
        {
            $project: {
                _id: 0,
                ids: 1,
            }
        }
    )
    const result = await PokemonModel.aggregate(aggregations).exec();
    return result[0]?.ids?.filter(id => !!id) || [];
};

export const PokemonService = {
    save,
    find,
    all,
    exists,
    allByPokedex,
    countAllByPokedex,
    groupByEvolutionChain,
    countGroupByEvolutionChain,
    getEvolutionChainIds
}
