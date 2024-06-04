export declare class PokemonCollectionApiError extends Error {
    status: number;
    friendlyMessage: string;
    constructor(status: number, message: string, friendlyMessage: string);
}
