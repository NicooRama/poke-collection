import { PokemonModel } from "./pokemon.model";
import { EvolutionCondition, EvolutionConditionItem, EvolutionConditionItemWithImage, EvolutionConditionType, Pokemon } from "./pokemon.interface";
import {
    groupBy_idAggregation,
    groupByEvolutionChainIdAggregation,
    groupByIdsBySpecieId, groupBySpecieIdAggregation, matchPokemonsByQueryAggregation,
    onlyProjectPokemonsAggregation,
    projectBy_IdAggregation, sortBy_IdAggregation, sortBySpecieId,
    unwindPokemonsAggregation
} from "./pokemon.aggregations";
import { EvolutionChainModel } from "../evolutionChain/evolutionChain.model";
import { Evolution, EvolutionChain, EvolutionDetails, EvolutionDetailsItem } from "../evolutionChain/evolutionChain.interface";
import { getPokemon, getPokemonFamilyInfo, getSpecie } from './api/pokemonApi.service';
import {
    fetchLocationDetails,
    fetchTypeDetails,
    fetchMoveDetails,
    fetchItemDetails
} from './api/pokemonApi.service';
import { CollectionModel } from "../collection/collection.model";
import { DynamaxPokemonModel } from "../go/dynamax/dynamaxPokemon.model";

const save = async (pokemon: any) => {
    return new PokemonModel(pokemon).save();
};

const exists = async (id: string | number) => {
    return await PokemonModel.exists({ id });
}

const find = async (name: string) => {
    return await PokemonModel.findOne({ name });
};

const all = async (generation = 9) => {
    return await PokemonModel.find({ generation: { $lte: generation } }).lean().exec();
}

// Reutilizar statements, antes hacer tests unitarios

const pokeCollectedLookupAggregation = (variant: string,
    userId: string,
    collectionId: string,
    prefix = '') => {
    return {
        $lookup: {
            from: "pokesCollected",
            let: {
                pokemonId: { "$toDouble": `$${prefix}id` }
            },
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
    if (!status) return undefined;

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

const dynamaxPokemonLookupAggregation = (prefix = '') => {
    return {
        $lookup: {
            from: "dynamaxPokes",
            let: {
                pokemonId: { "$toString": `$${prefix}id` }
            },
            pipeline: [
                {
                    $match: {
                        $expr: {
                            $eq: ["$id", "$$pokemonId"]
                        }
                    }
                }
            ],
            as: `${prefix}dynamaxInfo`
        }
    }
}

const matchExistsInDynamaxAggregation = (prefix = '') => {
    return {
        $match: {
            [`${prefix}dynamaxInfo`]: { $ne: [] }
        }
    }
}

const shadowPokemonLookupAggregation = (prefix = '') => {
    return {
        $lookup: {
            from: "shadowPokes",
            let: {
                pokemonId: { "$toString": `$${prefix}id` }
            },
            pipeline: [
                {
                    $match: {
                        $expr: {
                            $eq: ["$id", "$$pokemonId"]
                        }
                    }
                }
            ],
            as: `${prefix}shadowInfo`
        }
    }
}

const matchExistsInShadowAggregation = (prefix = '') => {
    return {
        $match: {
            [`${prefix}shadowInfo`]: { $ne: [] }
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
                    { [`${prefix}collected.${key}`]: status },
                    { [`${prefix}collected.${key}`]: { $exists: false } },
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
            generation: { $lte: generation },
            ...query
        }
    }
}

const matchPokedexAggregation = async (pokedexId?: number, query = {}) => {
    if (!pokedexId) {
        return {
            $match: query
        }
    }

    // Import PokedexService to get Pokemon names from pokedex
    const { PokedexService } = await import('../pokedex/pokedex.service');
    const pokedex = await PokedexService.getPokedexById(pokedexId);
    const pokemonNames = pokedex.entries.map(entry => entry.name.toLowerCase());

    return {
        $match: {
            name: { $in: pokemonNames },
            ...query
        }
    }
}

const addPokedexEntryNumberAggregation = async (pokedexId: number) => {
    // Import PokedexService to get Pokemon entry numbers
    const { PokedexService } = await import('../pokedex/pokedex.service');
    const pokedex = await PokedexService.getPokedexById(pokedexId);

    // Create a map of Pokemon name to entry number
    const entryNumberMap = new Map();
    pokedex.entries.forEach(entry => {
        if (entry.entryNumber) {
            entryNumberMap.set(entry.name.toLowerCase(), entry.entryNumber);
        }
    });



    return {
        $addFields: {
            entryNumber: {
                $let: {
                    vars: {
                        pokemonName: { $toLower: "$name" }
                    },
                    in: {
                        $switch: {
                            branches: Array.from(entryNumberMap.entries()).map(([name, entryNumber]) => ({
                                case: { $eq: ["$$pokemonName", name] },
                                then: entryNumber
                            })),
                            default: 9999 // Put Pokemon without entry numbers at the end
                        }
                    }
                }
            }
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

const removeCollectedProjectionAggregation = () => {
    return {
        $project: {
            collected: 0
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
    const normalizedQuery = { ...query };
    const keysToDelete = ['status', 'variant', 'observations', 'variants'];

    Object.keys(query).forEach(key => {
        keysToDelete.forEach(keyToDelete => {
            if (key === keyToDelete || key.startsWith(keyToDelete)) {
                delete normalizedQuery[key];
            }
        })
    });

    if (normalizedQuery.hasFemaleVariant) {
        normalizedQuery.hasFemaleVariant = true;
    }

    if (normalizedQuery.isMega) {
        normalizedQuery.isMega = true;
    }

    if (normalizedQuery.isGigantamax) {
        normalizedQuery.isGigantamax = true;
    }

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
    isDynamaxCollection: boolean,
    isShadowCollection: boolean,
    query,
) => {
    const normalizedQuery = getNormalizedQuery(query);
    const pokeCollectedQuery = getPokeCollectedQuery(query);

    const aggregation: any =
        [
            matchGenerationAggregation(generation),
            sortBySpecieId(),
            groupByEvolutionChainIdAggregation(),
            matchPokemonsByQueryAggregation(normalizedQuery),
            sortBy_IdAggregation(),
            unwindPokemonsAggregation(),
            isDynamaxCollection ? dynamaxPokemonLookupAggregation('pokemons.') : null,
            isDynamaxCollection ? matchExistsInDynamaxAggregation('pokemons.') : null,
            isShadowCollection ? shadowPokemonLookupAggregation('pokemons.') : null,
            isShadowCollection ? matchExistsInShadowAggregation('pokemons.') : null,
            pokeCollectedLookupAggregation(query.variant, userId, collectionId, 'pokemons.'),
            getFirstPokeCollectedElementAggregation('pokemons.'),
            addDefaultStatusAggregation(query.status, 'pokemons.'),
            ...addDefaultVariantsStatusAggregation(pokeCollectedQuery, 'pokemons.'),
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
    const collection = await CollectionModel.findById(collectionId).lean();
    const isDynamaxCollection = collection?.type === 'dynamax';
    const isShadowCollection = collection?.type === 'shadow';
    const aggregation: any = [
        ...groupByEvolutionBaseAggregation(userId, collectionId, generation, !!isDynamaxCollection, !!isShadowCollection, options.query),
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
    let { query, sort, skip, limit } = options;

    const aggregations: any = allWithStatusBaseAggregation(userId, collectionId, generation, query)

    skip = !isNaN(skip) ? skip : 0;
    aggregations.push({ $skip: skip })

    if (!isNaN(limit)) {
        aggregations.push({ $limit: limit })
    }

    aggregations.push(
        groupBySpecieIdAggregation(),
        sortBy_IdAggregation(),
        // onlyProjectPokemonsAggregation(),
    )

    return await PokemonModel.aggregate(aggregations).exec();
};

const allByPokedexCollection = async (
    userId: string,
    collectionId: string,
    pokedexId: number,
    options = {
        query: {} as any,
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<{ pokemons: Pokemon[] }[]> => {
    let { query, sort, skip, limit } = options;

    const normalizedQuery = getNormalizedQuery(query);
    const pokeCollectedQuery = getPokeCollectedQuery(query);

    const matchAggregation = await matchPokedexAggregation(pokedexId, normalizedQuery);
    const addEntryNumberAggregation = await addPokedexEntryNumberAggregation(pokedexId);

    const aggregations: any = [
        matchAggregation,
        // Add entry number field for sorting
        addEntryNumberAggregation,
        // Sort by entry number first
        {
            $sort: {
                entryNumber: 1
            }
        },
        pokeCollectedLookupAggregation(query.variant || 'normal', userId, collectionId),
        getFirstPokeCollectedElementAggregation(),
        addDefaultStatusAggregation(query.status),
        matchObservationsAggregation(query.observations),
        matchVariantsAggregation(pokeCollectedQuery),
        matchStatusAggregation(query.status),
        removeCollectedProjectionAggregation(),
    ].filter(s => !!s);

    skip = !isNaN(skip) ? skip : 0;
    aggregations.push({ $skip: skip })

    if (!isNaN(limit)) {
        aggregations.push({ $limit: limit })
    }

    aggregations.push(
        groupBySpecieIdAggregation(),
        // Sort groups by the first Pokemon's entry number (since they're already sorted)
        {
            $addFields: {
                firstEntryNumber: {
                    $arrayElemAt: ["$pokemons.entryNumber", 0]
                }
            }
        },
        {
            $sort: {
                firstEntryNumber: 1
            }
        },
        // Clean up the helper fields
        {
            $project: {
                firstEntryNumber: 0,
                "pokemons.entryNumber": 0
            }
        }
    )

    return await PokemonModel.aggregate(aggregations).exec();
};

const countAllByPokedexCollection = async (userId: string, collectionId: string, pokedexId: number, options = {
    query: {} as any,
}) => {
    const normalizedQuery = getNormalizedQuery(options.query);
    const pokeCollectedQuery = getPokeCollectedQuery(options.query);

    const matchAggregation = await matchPokedexAggregation(pokedexId, normalizedQuery);

    const aggregation: any = [
        matchAggregation,
        pokeCollectedLookupAggregation(options.query.variant || 'normal', userId, collectionId),
        getFirstPokeCollectedElementAggregation(),
        addDefaultStatusAggregation(options.query.status),
        matchObservationsAggregation(options.query.observations),
        matchVariantsAggregation(pokeCollectedQuery),
        matchStatusAggregation(options.query.status),
        removeCollectedProjectionAggregation(),
        projectBy_IdAggregation(),
    ].filter(s => !!s);

    const result = await PokemonModel.aggregate(aggregation).exec();
    return result.length;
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
    let { query, sort, skip, limit } = options;

    const collection = await CollectionModel.findById(collectionId).lean();
    const isDynamaxCollection = collection?.type === 'dynamax';
    const isShadowCollection = collection?.type === 'shadow';
    const aggregations: any = groupByEvolutionBaseAggregation(userId, collectionId, generation, !!isDynamaxCollection, !!isShadowCollection, query)


    skip = !isNaN(skip) ? skip : 0;
    aggregations.push({ $skip: skip })

    if (!isNaN(limit)) {
        aggregations.push({ $limit: limit })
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
    const collection = await CollectionModel.findById(collectionId).lean();
    const isDynamaxCollection = collection?.type === 'dynamax';
    const isShadowCollection = collection?.type === 'shadow';
    const aggregations: any = groupByEvolutionBaseAggregation(userId, collectionId, generation, !!isDynamaxCollection, !!isShadowCollection, options.query)
    aggregations.push(
        { $limit: 5000 },
        unwindPokemonsAggregation(),
        groupByIdsBySpecieId(),
        onlyProjectIdsAggregation(),
    )
    const result = await PokemonModel.aggregate(aggregations).exec();
    return result[0]?.ids?.filter(id => !!id) || [];
};

const getPokemons = async (
    options = {
        query: {},
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<Pokemon[]> => {
    let { query, sort, skip, limit } = options;
    const pokemons: Pokemon[] = await PokemonModel.find(query, null, { skip, limit, sort }).lean();
    return pokemons;
}

const getPokemonIdFromUrl = (speciesUrl) => speciesUrl ? Number(speciesUrl.split('/').slice(-2, -1)[0]) : null;

const findEvolvesTo = (evolutionChain: Evolution, specieId: number): Evolution | undefined => {
    if (!evolutionChain) {
        return undefined;
    }

    // Check if current Pokemon is the one we're looking for
    if (getPokemonIdFromUrl(evolutionChain.species.url) === specieId) {
        return evolutionChain;
    }

    // If no more evolutions, return undefined
    if (!evolutionChain.evolves_to?.length) {
        return undefined;
    }

    for (let i = 0; i < evolutionChain.evolves_to.length; i++) {
        const evolution = evolutionChain.evolves_to[i];
        if (getPokemonIdFromUrl(evolution.species.url) === specieId) {
            return evolution;
        }

        const result = findEvolvesTo(evolution, specieId);
        if (result) {
            return result;
        }
    }

    return undefined;
}

const findAncestorPokemon = (evolutionChain: Evolution, specieId: number): Evolution | undefined => {
    if (!evolutionChain) {
        return undefined;
    }

    // Check if any direct evolution matches our target species
    if (evolutionChain.evolves_to?.length) {
        for (const evolution of evolutionChain.evolves_to) {
            if (getPokemonIdFromUrl(evolution.species.url) === specieId) {
                return evolutionChain; // Return the parent/ancestor
            }
            
            // Recursively check deeper evolutions
            const ancestorResult = findAncestorPokemon(evolution, specieId);
            if (ancestorResult) {
                return ancestorResult;
            }
        }
    }

    return undefined;
}

const getPokemonsByIds = async (ids: string[]) => {
    const pokemons = await PokemonModel.find({ id: { $in: ids } }).lean();
    return pokemons;
}

const getEvolutionConditions = async (pokemonIds: string[]) => {
    const pokemons = await getPokemonsByIds(pokemonIds);
    const evolutionConditionsInformation = await EvolutionChainModel.find().lean();

    const evolutionConditions: EvolutionCondition[] = [];

    for (const pokemon of pokemons) {
        const evolutionChain = evolutionConditionsInformation.find(evolutionChain => evolutionChain.id === pokemon?.evolutionChainId);
        const evolution = findEvolvesTo(evolutionChain?.chain, pokemon?.specieId);
        const evolutionDetails: EvolutionDetails = evolution?.evolution_details[0];

        if (!evolutionDetails || !pokemon) {
            continue;
        }

        const ancestorPokemon = findAncestorPokemon(evolutionChain?.chain, pokemon?.specieId);
        const ancestorPokemonName = ancestorPokemon?.species?.name || '';

        const evolutionCondition: EvolutionCondition = {
            pokemonId: pokemon?.id,
            ancestorPokemonName,
            type: evolutionDetails.trigger.name as EvolutionConditionType,
            item: await getItemDetails(evolutionDetails.item),
            heldItem: await getItemDetails(evolutionDetails.held_item),
            gender: evolutionDetails.gender,
            level: evolutionDetails.min_level,
            happiness: evolutionDetails.min_happiness,
            needsRain: evolutionDetails.needs_overworld_rain,
            beauty: evolutionDetails.min_beauty,
            turnUpsideDown: evolutionDetails.turn_upside_down,
            timeOfDay: evolutionDetails.time_of_day,
            location: await getLocationDetails(evolutionDetails.location),
            partySpecies: await getPokemonDetailsToEvolutionCondition(evolutionDetails.party_species),
            partyType: await getTypeDetails(evolutionDetails.party_type),
            tradeSpecies: await getPokemonDetailsToEvolutionCondition(evolutionDetails.trade_species),
            relativePhysicalStats: evolutionDetails.relative_physical_stats,
            knowMove: await getMoveDetails(evolutionDetails.known_move),
            knowMoveType: await getMoveDetails(evolutionDetails.known_move_type),
        }

        evolutionConditions.push(evolutionCondition);
    }

    return evolutionConditions;
}

const getEvolutionCondition = async (id: string): Promise<EvolutionCondition | undefined> => {
    const pokemon: Pokemon | null = await PokemonModel.findOne({ id }).lean();
    const evolutionChain = await EvolutionChainModel.findOne({ id: pokemon?.evolutionChainId }).lean();
    const evolution = findEvolvesTo(evolutionChain?.chain, pokemon?.specieId);
    const evolutionDetails: EvolutionDetails = evolution?.evolution_details[0];

    if (!evolutionDetails || !pokemon) {
        return undefined;
    }

    const ancestorPokemon = findAncestorPokemon(evolutionChain?.chain, pokemon?.specieId);
    const ancestorPokemonName = ancestorPokemon?.species?.name || '';

    const evolutionCondition: EvolutionCondition = {
        pokemonId: pokemon?.id,
        ancestorPokemonName,
        type: evolutionDetails.trigger.name as EvolutionConditionType,
        item: await getItemDetails(evolutionDetails.item),
        heldItem: await getItemDetails(evolutionDetails.held_item),
        gender: evolutionDetails.gender,
        level: evolutionDetails.min_level,
        happiness: evolutionDetails.min_happiness,
        needsRain: evolutionDetails.needs_overworld_rain,
        beauty: evolutionDetails.min_beauty,
        turnUpsideDown: evolutionDetails.turn_upside_down,
        timeOfDay: evolutionDetails.time_of_day,
        location: await getLocationDetails(evolutionDetails.location),
        partySpecies: await getPokemonDetailsToEvolutionCondition(evolutionDetails.party_species),
        partyType: await getTypeDetails(evolutionDetails.party_type),
        tradeSpecies: await getPokemonDetailsToEvolutionCondition(evolutionDetails.trade_species),
        relativePhysicalStats: evolutionDetails.relative_physical_stats,
        knowMove: await getMoveDetails(evolutionDetails.known_move),
        knowMoveType: await getMoveDetails(evolutionDetails.known_move_type),
    }

    return evolutionCondition;
}

export const getLocationDetails = async (location: EvolutionDetailsItem): Promise<EvolutionConditionItem> => {
    if (!location) {
        return null;
    }
    try {
        const locationData = await fetchLocationDetails(location.url);
        return {
            name: location.name,
            displayName: getDisplayName(locationData),
            url: location.url,
        }
    } catch (error) {
        console.error('Failed to fetch location details', {
            action: 'FETCH_LOCATION_DETAILS',
            params: { locationId: location.name },
            error
        });
        return {
            name: location.name,
            displayName: location.name,
            url: location.url,
        }
    }

}

export const getTypeDetails = async (type: EvolutionDetailsItem): Promise<EvolutionConditionItem> => {
    if (!type) {
        return null;
    }
    try {
        const typeData = await fetchTypeDetails(type.url);
        return {
            name: type.name,
            displayName: getDisplayName(typeData),
            url: type.url,
        }
    } catch (error) {
        console.error('Failed to fetch type details', {
            action: 'FETCH_TYPE_DETAILS',
            params: { typeId: type.name },
            error
        });
        return {
            name: type.name,
            displayName: type.name,
            url: type.url,
        };
    }

}

export const getMoveDetails = async (move: EvolutionDetailsItem): Promise<EvolutionConditionItemWithImage> => {
    if (!move) {
        return null;
    }
    try {
        const moveData = await fetchMoveDetails(move.url);
        return {
            name: move.name,
            displayName: getDisplayName(moveData),
            url: move.url,
            image: moveData.sprites?.default || ''
        }
    } catch (error) {
        console.error('Failed to fetch move details', {
            action: 'FETCH_MOVE_DETAILS',
            params: { moveId: move.name },
            error
        });
        return {
            name: move.name,
            displayName: move.name,
            url: move.url,
            image: ''
        };
    }
}

export const getPokemonDetailsToEvolutionCondition = async (item: EvolutionDetailsItem, pokemons?: Pokemon[]): Promise<EvolutionConditionItemWithImage> => {
    if (!item) {
        return null;
    }
    let pokemonDetails;
    if (pokemons?.length > 0) {
        pokemonDetails = pokemons.find(pokemon => pokemon.specieId === getPokemonIdFromUrl(item.url));
    } else {
        pokemonDetails = await PokemonModel.findOne({ specieId: getPokemonIdFromUrl(item.url) }).lean();
    }
    if (!pokemonDetails) {
        return null;
    }
    return {
        name: pokemonDetails.name,
        displayName: pokemonDetails.name,
        url: item.url,
        image: pokemonDetails.image.normal,
    }
}

const getDisplayName = (element: { name: string, names: { language: { name: string }, name: string }[] }): string => {
    return element.names?.find(name => name.language.name === 'en')?.name || element.name;
}

export const getItemDetails = async (item: EvolutionDetailsItem): Promise<EvolutionConditionItemWithImage> => {
    if (!item) {
        return null;
    }

    try {
        const itemData = await fetchItemDetails(item.url);
        return {
            name: item.name,
            displayName: getDisplayName(itemData),
            url: item.url,
            image: itemData.sprites?.default || ''
        };
    } catch (error) {
        console.error('Failed to fetch item details', {
            action: 'FETCH_ITEM_DETAILS',
            params: { itemId: item.name },
            error
        });
        return {
            name: item.name,
            displayName: item.name,
            url: item.url,
            image: ''
        };
    }
}

export const PokemonService = {
    save,
    find,
    all,
    exists,
    allByPokedex,
    countAllByPokedex,
    allByPokedexCollection,
    countAllByPokedexCollection,
    groupByEvolutionChain,
    countGroupByEvolutionChain,
    getEvolutionChainIds,
    getPokemons,
    getEvolutionCondition,
    getEvolutionConditions,
}
