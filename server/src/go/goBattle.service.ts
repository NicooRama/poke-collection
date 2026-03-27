import {Pokemon} from "../pokemon/pokemon.interface";
import {getAllPokemonData} from "../pokemon/api/pokemonApi.service";
import {PokemonPvpInfoModel} from "./pvpInfo/pvpInfo.model";

const PVP_EXCLUDE_REGEX = /-mega|-primal|-gmax|-totem|alola-cap|-belle|-phd|-cosplay|-original-cap|-hoenn-cap|-sinnoh-cap|-unova-cap|-kalos-cap|-partner-cap|-starter|-world-cap/i;

const groupByField = (items: any[], field: string): { _id: any, pokemons: any[] }[] => {
    const map = new Map<any, any[]>();
    for (const item of items) {
        const key = item[field];
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push(item);
    }
    return Array.from(map.entries())
        .sort(([a], [b]) => (a ?? 0) - (b ?? 0))
        .map(([_id, pokemons]) => ({ _id, pokemons }));
};

const groupByEvolutionChain = async (
    options = {
        query: {},
        sort: {},
        skip: 0,
        limit: 100,
    }): Promise<{ pokemons: Pokemon[] }[]> => {
    let {query, sort, skip, limit} = options;

    let pokemons: any[] = await getAllPokemonData();
    pokemons = pokemons.filter(p => !PVP_EXCLUDE_REGEX.test(p.name));
    pokemons.sort((a, b) => a.specieId - b.specieId);

    let groups = groupByField(pokemons, 'evolutionChainId');

    if (query && Object.keys(query).length > 0) {
        groups = groups.filter(g => g.pokemons.some(p => {
            for (const [key, value] of Object.entries(query as any)) {
                if (p[key] !== value) return false;
            }
            return true;
        }));
    }

    groups.sort((a, b) => (a._id ?? 0) - (b._id ?? 0));

    // Add PVP info from MongoDB
    const pvpInfos = await PokemonPvpInfoModel.find({}).lean();
    const pvpInfoMap = new Map<string, any[]>();
    for (const info of pvpInfos as any[]) {
        const key = String(info.id);
        if (!pvpInfoMap.has(key)) pvpInfoMap.set(key, []);
        pvpInfoMap.get(key)!.push(info);
    }

    groups = groups.map(g => ({
        ...g,
        pokemons: g.pokemons.map(p => ({
            ...p,
            pvpInfo: pvpInfoMap.get(String(p.id)) || []
        }))
    }));

    // Re-group after adding pvpInfo
    groups.sort((a, b) => (a._id ?? 0) - (b._id ?? 0));

    skip = !isNaN(skip) ? skip : 0;
    if (!isNaN(limit)) {
        groups = groups.slice(skip, skip + limit);
    } else {
        groups = groups.slice(skip);
    }

    return groups.map(g => ({ pokemons: g.pokemons }));
}

const countGroupByEvolutionChain = async (options = {
    query: {},
}) => {
    let pokemons: any[] = await getAllPokemonData();
    pokemons = pokemons.filter(p => !PVP_EXCLUDE_REGEX.test(p.name));

    let groups = groupByField(pokemons, 'evolutionChainId');

    if (options.query && Object.keys(options.query).length > 0) {
        groups = groups.filter(g => g.pokemons.some(p => {
            for (const [key, value] of Object.entries(options.query as any)) {
                if (p[key] !== value) return false;
            }
            return true;
        }));
    }

    return groups.length;
}

export const GoBattlePokemonService = {
    groupByEvolutionChain,
    countGroupByEvolutionChain
}
