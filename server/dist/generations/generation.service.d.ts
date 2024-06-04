import { Generation } from "./generation.interface";
export declare const GenerationService: {
    all: () => Promise<Generation[]>;
    findByNumber: (number: number) => Promise<Generation>;
};
