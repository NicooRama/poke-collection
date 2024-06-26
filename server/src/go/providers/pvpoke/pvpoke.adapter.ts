import {PvpokeRegion} from "./pvpoke.interface";
import {RegionType} from "../../../pokemon/pokemon.interface";
import {League} from "../../pvpInfo/pvpInfo.interface";

const getCpFromLeague = (league: League): number => {
    switch(league) {
        case League.small:
            return 500;
        case League.great:
            return 1500;
        case League.ultra:
            return 2500;
        case League.master:
            return 10000;
        default:
            return 1500;
    }
}

const getShadowPokemonName = (pvpokeShadowPokemon: string): string | undefined => {
    if(pvpokeShadowPokemon.includes('_mega')) {
        return undefined;
    }
    return fromName(pvpokeShadowPokemon)
}

const fromName = (pvpokeName: string) => {
    let name = pvpokeName;
    [...regionMap.entries()].forEach(([pvpokeRegion, region]) => {
        name = name.replace(pvpokeRegion, region);
    });
    name = name.replace('_shadow', '')
    name = name.replace('nidoran_female', 'nidoran_f')
    name = name.replace('nidoran_male', 'nidoran_m')
    name = name.replaceAll('_', '-');
    return name.toLowerCase();
}

const toName = (pokemonName: string, shadow: boolean): string => {
    let name = pokemonName;
    [...regionMap.entries()].forEach(([pvpokeRegion, region]) => {
        name = name.replace(region, pvpokeRegion);
    });
    name = name.replace('nidoran-f', 'nidoran-female')
    name = name.replace('nidoran-m', 'nidoran-male')
    name = name.replaceAll('-', '_');
    if(shadow){
        name += '_shadow';
    }

    return name
}

const regionMap = new Map<string, string>([
    [
        PvpokeRegion.alola,
        RegionType.alola,
    ],
    [
        PvpokeRegion.galar,
        RegionType.galar,
    ],
    [
        PvpokeRegion.hisui,
        RegionType.hisui,
    ],
    [
        PvpokeRegion.paldea,
        RegionType.paldea,
    ]
])

const getRegion = (pvpokeRegion: string): string => {
    return regionMap.get(pvpokeRegion);
}

const isShadow = (pvpokeName: string): boolean => {
    return pvpokeName.includes('shadow');
}

export const PvpokeAdapter = {
    getShadowPokemonName,
    getRegion,
    fromName,
    toName,
    getCpFromLeague,
    isShadow
}
