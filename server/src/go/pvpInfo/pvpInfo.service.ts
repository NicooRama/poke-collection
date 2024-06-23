import {League, PokemonPvpLeagueRanking} from "./pvpInfo.interface";
import {PokemonPvpInfoModel} from "./pvpInfo.model";
import {PokemonModel} from "../../pokemon/pokemon.model";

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

export const PvpInfoService = {
    save,
    updateLeagueIVs,
}
