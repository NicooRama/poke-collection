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

const pokeCollectedLookupAggregation = (variant: string,
                                        userId: string,
                                        collectionId: string,
                                        prefix = '') => {
    return {
        $lookup: {
            from: "pokesCollected",
            let: {pokemonId: `$${prefix}id`},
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
    }
}

const getFirstPokeCollectedElementAggregation = (prefix = '') => {
    return {
        $addFields: {
            'collected': {
                $arrayElemAt: [`$${prefix}collected`, 0],
            },
        },
    }
}

const addDefaultStatusAggregation = (status?: string, prefix = '') => {
    // if (!status) return undefined;

    return {
        $addFields: {
            [`${prefix}status`]: {
                $ifNull: [`$collected.status`, 'pending']
            },
        },
    }
}

const addDefaultVariantsStatusAggregation = (pokeCollectedQuery: any, prefix = '') => {
    // if (!status) return undefined;

    console.log(pokeCollectedQuery)

    return [
        {
            $addFields: {
                [`${prefix}collected.variants`]: {
                    $mergeObjects: [
                        { home: "pending" }, // Nuevo campo con valor por defecto
                        {
                            $arrayElemAt: [`$${prefix}collected.variants`, 0],
                        }
                    ]
                }
            }
        }
        // {
        //     $addFields: {
        //         [`${prefix}collected.variants.ssss`]: 'foo',
        //     },
        // }
        ]
}

const addSortBySpecieIdAggregation = (prefix = '') => {
    return {
        $sort: {
            [`${prefix}specieId`]: 1
        }
    }
}

const sortBy_IdAggregation = () => {
    return {
        $sort: {
            _id: 1
        }
    }
}

const matchStatusAggregation = (status?: string, prefix = '') => {
    if (!status) return undefined;

    return {
        $match: {
            [`${prefix}status`]: status
        }
    }
}

const matchVariantsAggregation = (query: any, prefix = '') => {
    if (!query) return undefined;

    const variantQueryKeys = Object.keys(query).filter(k => k.startsWith('variants'));
    if (variantQueryKeys.length === 0) return undefined;


    const variants = variantQueryKeys.map(key => {
        const status = query[key];
        if (status === 'pending') {
            const clause = {
                '$or': [
                    {[`${prefix}collected.${key}`]: status},
                    {[`${prefix}collected.${key}`]: {$exists: false}},
                ]
            }
            return clause;
        }
        return {
            [`${prefix}collected.${key}`]: query[key]
        }
    });

    return {
        $match: {
            // [`${prefix}collected.variants.home`] : 'pending',
            $or: variants
        }
    }
}

const matchGenerationAggregation = (generation?: number, query = {}) => {
    return {
        $match: {
            generation: {$lte: generation},
            ...query
        }
    }
}

const matchObservationsAggregation = (observations?: string, prefix = '') => {
    if (!observations) return undefined;

    return {
        $match: {
            [`${prefix}collected.observations`]: observations
        }
    }
}

const matchPokemonsByQueryAggregation = (query) => {
    return {
        $match: {
            pokemons: {
                $elemMatch: query
            }
        }
    }
}

const groupByEvolutionChainIdAggregation = () => {
    return {
        $group: {
            _id: "$evolutionChainId",
            pokemons: {$push: "$$ROOT"}
        }
    }
}

const unwindPokemonsAggregation = () => {
    return {
        $unwind: "$pokemons"
    }
}

const groupBy_idAggregation = () => {
    return {
        $group: {
            _id: "$_id",
            pokemons: {
                $push: "$pokemons",
            }, // Volver a agrupar los Pokémon en un array
        },
    }
}

const removeCollectedProjectionAggregation = () => {
    return {
        $project: {
            collected: 0
        }
    }
}

const projectBy_IdAggregation = () => {
    return {
        $project: {
            _id: 1
        }
    }
}

const groupBySpecieIdAggregation = () => {
    return {
        $group: {
            _id: "$specieId",
            pokemons: {$push: "$$ROOT"}
        }
    }
}

const groupByIdsBySpecieId = () => {
    return {"$group": {"_id": null, ids: {$push: "$$ROOT.pokemons.specieId"}}}
}

const onlyProjectPokemonsAggregation = () => {
    return {
        $project: {
            _id: 0,
            pokemons: 1
        }
    }
}

const onlyProjectIdsAggregation = () => {
    return {
        $project: {
            _id: 0,
            ids: 1
        }
    }
}

const allWithStatusBaseAggregation = (
    userId: string,
    collectionId: string,
    generation = 9,
    query
) => {
    const normalizedQuery = getNormalizedQuery(query);
    const pokeCollectedQuery = getPokeCollectedQuery(query);

    const aggregation: any =
        [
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
        ].filter(s => !!s)

    return aggregation;
}

const getNormalizedQuery = (query) => {
    const normalizedQuery = {...query};
    const keysToDelete = ['status', 'variant', 'observations', 'variants'];

    Object.keys(query).forEach(key => {
        keysToDelete.forEach(keyToDelete => {
            if (key === keyToDelete || key.startsWith(keyToDelete)) {
                delete normalizedQuery[key];
            }
        })
    });

    return normalizedQuery;
}

const getPokeCollectedQuery = (query) => {
    const pokeCollectedQuery: any = {};
    Object.keys(query).forEach(key => {
        if (key.startsWith('variants')) {
            pokeCollectedQuery[key] = query[key];
        }
    });
    return pokeCollectedQuery;
}

//Buscar la version solo con pokes por las dudas y dejarla aca, mover esta a servicio de coleccion
const groupByEvolutionBaseAggregation = (
    userId: string,
    collectionId: string,
    generation = 9,
    query
) => {
    const normalizedQuery = getNormalizedQuery(query);
    const pokeCollectedQuery = getPokeCollectedQuery(query);

    const aggregation: any =
        [
            matchGenerationAggregation(generation),
            groupByEvolutionChainIdAggregation(),
            matchPokemonsByQueryAggregation(normalizedQuery),
            sortBy_IdAggregation(),
            unwindPokemonsAggregation(),
            pokeCollectedLookupAggregation(query.variant, userId, collectionId, 'pokemons.'),
            getFirstPokeCollectedElementAggregation('pokemons.'),
            addDefaultStatusAggregation(query.status, 'pokemons.'),
            // ...addDefaultVariantsStatusAggregation(pokeCollectedQuery, 'pokemons.'),
            groupBy_idAggregation(),
            matchObservationsAggregation(query.observations, 'pokemons.'),
            sortBy_IdAggregation(),
            matchVariantsAggregation(pokeCollectedQuery, 'pokemons.'),
            matchStatusAggregation(query.status, 'pokemons.'),
        ].filter(s => !!s)

    return aggregation;
}

const countAllByPokedex = async (userId: string, collectionId: string, generation = 9, options = {
    query: {},
}) => {
    const aggregation: any = [
        ...allWithStatusBaseAggregation(userId, collectionId, generation, options.query),
        projectBy_IdAggregation(),
    ];

    const result = await PokemonModel.aggregate(aggregation).exec();
    return result.length;
}

const countGroupByEvolutionChain = async (userId: string, collectionId: string, generation = 9, options = {
    query: {},
}) => {
    const aggregation: any = [
        ...groupByEvolutionBaseAggregation(userId, collectionId, generation, options.query),
        projectBy_IdAggregation(),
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
        groupBySpecieIdAggregation(),
        sortBy_IdAggregation(),
        // onlyProjectPokemonsAggregation(),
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

    aggregations.push(onlyProjectPokemonsAggregation())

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
        unwindPokemonsAggregation(),
        groupByIdsBySpecieId(),
        onlyProjectIdsAggregation(),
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
