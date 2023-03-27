/// <reference types="mongoose" />
import { EvolutionChain } from "./evolutionChain.interface";
export declare const EvolutionChainService: {
    save: (evolution: EvolutionChain) => Promise<EvolutionChain & import("mongoose").Document<any, any, any>>;
    all: (lastId: number) => Promise<EvolutionChain[]>;
};
