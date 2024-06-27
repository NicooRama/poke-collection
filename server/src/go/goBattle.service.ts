import {Pokemon} from "../pokemon/pokemon.interface";
import {PokemonModel} from "../pokemon/pokemon.model";
import {
    groupBy_idAggregation,
    groupByEvolutionChainIdAggregation, matchPokemonsByQueryAggregation,
    onlyProjectPokemonsAggregation,
    projectBy_IdAggregation, sortBy_IdAggregation, sortBySpecieId, unwindPokemonsAggregation
} from "../pokemon/pokemon.aggregations";

const pvpInfoLookupAggregation = (prefix = '') => {
    return {
        $lookup: {
            from: "pokemonPvpInfos",
            let: {pokemonId: `$${prefix}id`},
            pipeline: [
                {
                    $match: {
                        $expr: {
                            $eq: ["$id", "$$pokemonId"],
                        },
                    },
                },
            ],
            as: `${prefix}pvpInfo`,
        },
    }
}

const excluedNotPvpPokemonsAggregation = () => {
    return {
        $match: {
            name: {
                $not: /-mega|-primal|-gmax|-totem|alola-cap|-belle|-phd|-cosplay|-original-cap|-hoenn-cap|-sinnoh-cap|-unova-cap|-kalos-cap|-partner-cap|-starter|-world-cap/i
            }
        }
    }
}

const groupByEvolutionBaseAggregation = (
    query
) => {
    const aggregation: any =
        [
            excluedNotPvpPokemonsAggregation(),
            sortBySpecieId(),
            groupByEvolutionChainIdAggregation(),
            matchPokemonsByQueryAggregation(query),
            sortBy_IdAggregation(),
            unwindPokemonsAggregation(),
            pvpInfoLookupAggregation('pokemons.'),
            /*
             */
            groupBy_idAggregation(),
            //
            sortBy_IdAggregation(),
        ].filter(s => !!s)

    return aggregation;
}

const groupByEvolutionChain = async (
    options = {
        query: {},
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<{ pokemons: Pokemon[] }[]> => {
    let {query, sort, skip, limit} = options;

    const aggregations: any = groupByEvolutionBaseAggregation(query)

    //quizas se puede mejorar esto agregando el skip y limit despues de sortBy_IdAggregation
    skip = !isNaN(skip) ? skip : 0;
    aggregations.push({$skip: skip})

    if (!isNaN(limit)) {
        aggregations.push({$limit: limit})
    }

    aggregations.push(onlyProjectPokemonsAggregation())

    return await PokemonModel.aggregate(aggregations).exec();
}

const countGroupByEvolutionChain = async (options = {
    query: {},
}) => {
    const aggregation: any = [
        ...groupByEvolutionBaseAggregation(options.query),
        projectBy_IdAggregation(),
    ];

    const result = await PokemonModel.aggregate(aggregation).exec();
    return result.length;
}

export const GoBattlePokemonService = {
    groupByEvolutionChain,
    countGroupByEvolutionChain
}
