import {Pokemon} from "../../collections/collection.interface";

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
    region: string;
    shadow: boolean;
    leagues: {
        small: PokemonPvpLeagueRanking,
        great: PokemonPvpLeagueRanking,
        ultra: PokemonPvpLeagueRanking,
        master: PokemonPvpLeagueRanking,
    }
}

export interface PokemonWithPvpInfo extends Pokemon{
    pvpInfo: PokemonPvpInfo[];
}

export interface PokemonPvpInfoGroup {
    pokemons: PokemonWithPvpInfo[];
}
