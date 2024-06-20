import {PokemonPvpLeagueRanking} from "./pvpInfo.interface";
import {PokemonPvpInfoModel} from "./pvpInfo.model";
import {PokemonModel} from "../../pokemon/pokemon.model";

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
    pvpInfoSaved.leagues[leagueRanking.league] = leagueRanking;
    await pvpInfoSaved.save();
    return pvpInfoSaved;
}

export const PvpInfoService = {
    save,
}
