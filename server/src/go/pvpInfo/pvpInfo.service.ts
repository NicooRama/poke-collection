import {League, PokemonPvpLeagueRanking} from "./pvpInfo.interface";
import {PokemonPvpInfoModel} from "./pvpInfo.model";
import {PokemonModel} from "../../pokemon/pokemon.model";
import {leagues} from "./pvpInfo.constants";

/**
 * This function doesn't modifies perfect pvp ivs if they are already setted
 * @param pokemonId
 * @param shadow
 * @param leagueRanking
 */
const save = async (pokemonId: number, shadow: boolean, leagueRanking: PokemonPvpLeagueRanking) => {
    const filter = {id: pokemonId};
    let pvpInfoSaved = await PokemonPvpInfoModel.findOne({...filter, shadow});
    if(!pvpInfoSaved) {
        const pokemon = await PokemonModel.findOne(filter);
        pvpInfoSaved = await new PokemonPvpInfoModel({id: pokemonId,
            number: pokemon.number,
            name: pokemon.name,
            region: pokemon.region,
            shadow: shadow,
            leagues: {
                [leagueRanking.league]: leagueRanking,
            }}).save();
        return pvpInfoSaved;
    }
    pvpInfoSaved.leagues[leagueRanking.league] = {
        ...leagueRanking,
        perfectIVs: {
            ...pvpInfoSaved.leagues[leagueRanking.league].perfectIVs,
        }
    };
    await pvpInfoSaved.save();
    return pvpInfoSaved;
}

const updateLeaguesIVs = async (pvpInfo, leagueIvs) => {
    Object.entries(leagueIvs).forEach(([league, ivs]) => {
        pvpInfo.leagues[league].perfectIVs = ivs;
    });
    await pvpInfo.save();
    return pvpInfo;
}

const updateLeagueIVs = async (pokemonId: number, shadow: boolean, league: League, perfectIVs: {atk: number, def: number, hp: number}) => {
    const filter = {id: pokemonId};
    let pvpInfoSaved = await PokemonPvpInfoModel.findOne({...filter, shadow});
    if(!pvpInfoSaved) {
        throw new Error(`Pokemon ${pokemonId} not found`);
    }
    pvpInfoSaved.leagues[league].perfectIVs = perfectIVs;
    await pvpInfoSaved.save();
    return pvpInfoSaved;
}

const findWithoutIVsOrsClause = leagues.map((league) =>
    ({
        $and: [
            {[`leagues.${league}`]: {$exists: true}},
            {$or: [
                    {[`leagues.${league}.perfectIVs.atk`]: {$exists: false}},
                    {[`leagues.${league}.perfectIVs.def`]: {$exists: false}},
                    {[`leagues.${league}.perfectIVs.hp`]: {$exists: false}},
                ]}
        ]})
)

const findWithLeagueClause =  leagues.map((league) =>
    ({
        $and: [
            {[`leagues.${league}`]: {$exists: true}},
            {$or: [
                    {[`leagues.${league}.perfectIVs.atk`]: {$exists: true}},
                    {[`leagues.${league}.perfectIVs.def`]: {$exists: true}},
                    {[`leagues.${league}.perfectIVs.hp`]: {$exists: true}},
                ]}
        ]})
)

const findWithoutIVs = async () => {
    return PokemonPvpInfoModel.find({
        $or: findWithoutIVsOrsClause
    })
}

const findToUpdateIVs = async () => {
    return PokemonPvpInfoModel.find({
        $or: findWithLeagueClause
    })
}

export const PvpInfoService = {
    save,
    updateLeagueIVs,
    updateLeaguesIVs,
    findWithoutIVs,
    findToUpdateIVs,
}
