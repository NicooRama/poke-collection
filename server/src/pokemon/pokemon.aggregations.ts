export const onlyProjectPokemonsAggregation = () => {
    return {
        $project: {
            _id: 0,
            pokemons: 1
        }
    }
}

export const projectBy_IdAggregation = () => {
    return {
        $project: {
            _id: 1
        }
    }
}

export const sortBy_IdAggregation = () => {
    return {
        $sort: {
            _id: 1
        }
    }
}

export const groupByEvolutionChainIdAggregation = () => {
    return {
        $group: {
            _id: "$evolutionChainId",
            pokemons: {$push: "$$ROOT"}
        }
    }
}

export const unwindPokemonsAggregation = () => {
    return {
        $unwind: "$pokemons"
    }
}

export const groupBy_idAggregation = () => {
    return {
        $group: {
            _id: "$_id",
            pokemons: {
                $push: "$pokemons",
            }, // Volver a agrupar los Pokémon en un array
        },
    }
}

export const groupBySpecieIdAggregation = () => {
    return {
        $group: {
            _id: "$specieId",
            pokemons: {$push: "$$ROOT"}
        }
    }
}

export const groupByIdsBySpecieId = () => {
    return {"$group": {"_id": null, ids: {$push: "$$ROOT.pokemons.specieId"}}}
}

export const matchPokemonsByQueryAggregation = (query) => {
    return {
        $match: {
            pokemons: {
                $elemMatch: query
            }
        }
    }
}

export const sortBySpecieId = () => {
    return {
        $sort: {
            'specieId': 1
        }
    }
}
