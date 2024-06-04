import { Pokemon } from "../pokemon.interface";
export declare const getPokemon: (idOrName: string | number) => Promise<any>;
export declare const getSpecie: (idOrName: number) => Promise<any>;
export declare const getEvolutionChain: (idOrName: number) => Promise<any>;
export declare const getPokemonFamilyInfo: (id: number) => Promise<Pokemon[]>;
