import {RegionType} from "../../pokemon/pokemon.interface";

export enum League {
    small = 'small',
    great = 'great',
    ultra = 'ultra',
    master = 'master',
}

export interface PokemonPvpLeagueRanking {
    league: League;
    ranking: number;
    rating: number;
    score: number;
    perfectIVs: {
        atk: number;
        def: number;
        hp: number;
    }
}

export interface PokemonPvpInfo {
    id: number;
    number: number;
    name: string;
    region: RegionType;
    shadow: boolean;
    leagues: {
        small: PokemonPvpLeagueRanking,
        great: PokemonPvpLeagueRanking,
        ultra: PokemonPvpLeagueRanking,
        master: PokemonPvpLeagueRanking,
    }
}
