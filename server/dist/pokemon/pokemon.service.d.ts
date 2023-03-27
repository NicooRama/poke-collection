/// <reference types="mongoose" />
export declare const PokemonService: {
    save: (pokemon: any) => Promise<any>;
    find: (name: string) => Promise<any>;
    all: (generation: number) => Promise<any[] | import("mongoose").LeanDocument<any>[]>;
};
