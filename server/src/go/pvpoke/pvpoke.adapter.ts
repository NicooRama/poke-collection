import {ShadowPokemon} from "../shadow/shadowPokemon.interface";
import {PvpokeRegion} from "./pvpoke.interface";
import {RegionType} from "../../pokemon/pokemon.interface";

const getShadowPokemonName = (pvpokeShadowPokemon: string): string | undefined => {
    if(pvpokeShadowPokemon.includes('_mega')) {
        return undefined;
    }
    return getName(pvpokeShadowPokemon)
}

const getName = (pvpokeName: string) => {
    let name = pvpokeName;
    [...regionMap.entries()].forEach(([pvpokeRegion, region]) => {
        name = name.replace(pvpokeRegion, region);
    });
    name = name.replaceAll('_', '-');
    return name;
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

export const PvpokeAdapter = {
    getShadowPokemonName,
    getRegion,
    getName
}
