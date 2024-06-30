import {League, PokemonPvpInfo, PokemonWithPvpInfo} from "./pvpInfo.interface";

export enum RegionType {
    alola = 'alola',
    galar = 'galar',
    hisui = 'hisui',
    paldea = 'paldea',
    original = 'original'
}

export const regionTypes = [
    'alola',
    'galar',
    'hisui',
    'paldea',
];

export enum PvpokeRegion {
    alola = 'alolan',
    galar = 'galarian',
    paldea = 'paldean',
    hisui = 'hisuian',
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
export const generateMoreDetailsLink = (pokemon: PokemonPvpInfo, league: League) => {
    const name = toName(pokemon.name, pokemon.shadow);
    const cp = getCpFromLeague(league);
    return `https://pvpoke.com/rankings/all/${cp}/overall/${name}/`;
}
