/// <reference types="mongoose" />
import { Pokemon } from "./pokemon.interface";
export declare const PokemonService: {
    save: (pokemon: any) => Promise<any>;
    find: (name: string) => Promise<any>;
    all: (generation?: number) => Promise<any[] | import("mongoose").LeanDocument<any>[]>;
    exists: (id: string | number) => Promise<boolean>;
    groupByEvolutionChain: (generation?: number, options?: {
        query: {};
        sort: {};
        skip: number;
        limit: number;
    }) => Promise<{
        pokemons: Pokemon[];
    }[]>;
    countGroupByEvolutionChain: (generation?: number, options?: {
        query: {};
    }) => Promise<any>;
};
