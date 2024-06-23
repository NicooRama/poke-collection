import {League, PokemonPvpInfo} from "../../pvpInfo/pvpInfo.interface";
import {PvpokeAdapter} from "../../providers/pvpoke/pvpoke.adapter";
import axios from "axios";
import * as fs from "fs";

export const pvpInfoToPokemonName = (pvpInfo: PokemonPvpInfo) => {
    return PvpokeAdapter.toName(pvpInfo.name, pvpInfo.shadow);
}

export const hasIVsSetted = (pvpInfo: PokemonPvpInfo, league: League) => {
    return pvpInfo.leagues[league].perfectIVs.atk !== undefined || pvpInfo.leagues[league].perfectIVs.def !== undefined || pvpInfo.leagues[league].perfectIVs.hp !== undefined;
}

export const pvpokeNameToLink = (name: string, cp: number | string) => {
    return `https://pvpoke.com/rankings/all/${cp}/overall/${name}/`;
}

//${PvpokeAdapter.getCpFromLeague(league)}

const main = async () => {
    const response = await axios.get('https://pvpoke.com/rankings/all/500/overall/marill/');
    fs.writeFileSync('marill.html', response.data);
}

main();
